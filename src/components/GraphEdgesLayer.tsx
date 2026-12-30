import { memo, useMemo } from 'react';
import { CASE_STUDY_MAP, PHASE_MAP, ROLE_TRACK_MAP } from '../data';
import type { PacketTrace } from '../data/packetTraces';
import type { GraphLayout } from '../lib/layout';
import type { CaseStudyId, EdgeType, PhaseId, RoleTrackId } from '../types/production';

interface GraphEdgesLayerProps {
  layout: GraphLayout;
  animateFlow: boolean;
  selectedNodeId: string | null;
  focusMode: boolean;
  fresherOnly: boolean;
  lineage: { nodeIds: Set<string>; edgeIds: Set<string> } | null;
  roleTrack: RoleTrackId;
  caseStudy: CaseStudyId;
  focusedSector: PhaseId | null;
  activePacket: PacketTrace | null;
  packetTrailPath: string;
}

const EDGE_COLOR: Record<EdgeType, string> = {
  flow: 'var(--edge-flow)',
  gate: 'var(--edge-gate)',
  review: 'var(--edge-muted)',
  feedback: 'var(--edge-flow)',
  escalation: '#ef4444',
  data: 'var(--edge-muted)',
};

/**
 * Isolated memoized SVG layer so pan/zoom camera ticks NEVER reconcile
 * 159 edges or 138 radial branches. Hub-to-node fan branches are compounded
 * into one single <path> per state, and SMIL <animateMotion> loops are capped
 * strictly to core spokes (12) or active selected lineage (<= 16) for locked 60fps.
 */
export const GraphEdgesLayer = memo(function GraphEdgesLayer({
  layout,
  animateFlow,
  selectedNodeId,
  focusMode,
  fresherOnly,
  lineage,
  roleTrack,
  caseStudy,
  focusedSector,
  activePacket,
  packetTrailPath,
}: GraphEdgesLayerProps) {
  const isRadial = layout.style === 'radial';
  const activeRoleTrack = ROLE_TRACK_MAP[roleTrack];
  const activeCaseStudy = CASE_STUDY_MAP[caseStudy];

  const { coreSpokes, activeFanPath, dimFanPath } = useMemo(() => {
    if (!isRadial) return { coreSpokes: [], activeFanPath: '', dimFanPath: '' };
    const spokes = layout.branches.filter((b) => b.isCoreSpoke);
    const activeParts: string[] = [];
    const dimParts: string[] = [];
    for (const br of layout.branches) {
      if (br.isCoreSpoke) continue;
      if (focusedSector && br.phaseId !== focusedSector) dimParts.push(br.d);
      else activeParts.push(br.d);
    }
    return {
      coreSpokes: spokes,
      activeFanPath: activeParts.join(' '),
      dimFanPath: dimParts.join(' '),
    };
  }, [isRadial, layout.branches, focusedSector]);

  let activePulseCount = 0;

  return (
    <svg
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
      style={{ contain: 'layout style' }}
      className="pointer-events-none absolute inset-0"
    >
      <defs>
        <marker
          id="arrow-muted"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 7 4 L 0 6.5 z" fill="var(--arrow-muted)" />
        </marker>
        <marker
          id="arrow-active"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 7 4 L 0 6.5 z" fill="var(--edge-active)" />
        </marker>
      </defs>

      {isRadial && layout.centerX !== undefined && layout.centerY !== undefined && (
        <g>
          {(layout.guideRadii ?? [620, 1020]).map((radius, rIdx) => (
            <circle
              key={radius}
              cx={layout.centerX}
              cy={layout.centerY}
              r={radius}
              fill="none"
              stroke="var(--border-grid)"
              strokeWidth={rIdx === 0 ? 1.8 : 1}
              strokeDasharray={rIdx === 0 ? '8 6' : '4 10'}
              opacity={rIdx === 0 ? 0.65 : 0.25}
            />
          ))}

          {/* Single compounded path for all 126 hub-to-node fan branches (huge DOM/GPU win) */}
          {dimFanPath && (
            <path d={dimFanPath} fill="none" stroke="var(--border-strong)" strokeWidth={1} opacity={0.07} />
          )}
          {activeFanPath && (
            <path d={activeFanPath} fill="none" stroke="var(--border-strong)" strokeWidth={1.1} opacity={0.22} />
          )}

          {/* 12 Core-to-Hub spokes with lightweight ambient flow pulses */}
          {coreSpokes.map((br, bIdx) => {
            const dimBranch = Boolean(focusedSector && br.phaseId !== focusedSector);
            return (
              <g key={br.id} opacity={dimBranch ? 0.14 : 0.72}>
                <path
                  d={br.d}
                  fill="none"
                  stroke={br.accent}
                  strokeWidth={focusedSector === br.phaseId ? 3 : 2.2}
                  className="semantic-stroke"
                />
                {animateFlow && !selectedNodeId && !activePacket && !dimBranch && (
                  <circle r={4} fill={br.accent} className="semantic-dot">
                    <animateMotion
                      dur={`${2.8 + (bIdx % 4) * 0.45}s`}
                      repeatCount="indefinite"
                      begin={`${(bIdx * 0.22) % 2}s`}
                      path={br.d}
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </g>
      )}

      {layout.edges.map((edge, eIdx) => {
        const srcNode = layout.nodeLookup[edge.from]?.node;
        const dstNode = layout.nodeLookup[edge.to]?.node;
        const isActiveEdge = lineage ? lineage.edgeIds.has(edge.id) : false;
        const fresherMuted =
          fresherOnly &&
          srcNode &&
          dstNode &&
          (!srcNode.fresherEssential || !dstNode.fresherEssential);
        const focusMuted = Boolean((focusMode || selectedNodeId) && lineage && !isActiveEdge);
        const roleMuted =
          roleTrack !== 'all' &&
          (!srcNode ||
            !dstNode ||
            !activeRoleTrack.nodeIds.has(srcNode.id) ||
            !activeRoleTrack.nodeIds.has(dstNode.id));
        const caseMuted =
          caseStudy !== 'none' &&
          (!srcNode ||
            !dstNode ||
            !activeCaseStudy.nodeIds.has(srcNode.id) ||
            !activeCaseStudy.nodeIds.has(dstNode.id));
        const packetMuted = Boolean(activePacket);
        const sectorMuted = Boolean(
          focusedSector &&
            isRadial &&
            srcNode?.phaseId !== focusedSector &&
            dstNode?.phaseId !== focusedSector
        );

        const opacity = isActiveEdge
          ? 1
          : packetMuted
            ? 0.08
            : focusMuted || sectorMuted
              ? 0.09
              : fresherMuted || roleMuted || caseMuted
                ? 0.14
                : edge.isFeedbackLoop
                  ? 0.54
                  : isRadial
                    ? 0.46
                    : 0.72;

        const stroke = isActiveEdge ? 'var(--edge-active)' : EDGE_COLOR[edge.type];
        const strokeWidth = isActiveEdge ? 2.1 : edge.type === 'flow' ? 1.3 : 1.05;
        const dashArray =
          edge.type === 'gate'
            ? '4 3'
            : edge.type === 'review' || edge.type === 'feedback'
              ? '6 4'
              : edge.type === 'escalation'
                ? '3 3'
                : undefined;

        // Cap SMIL pulses to selected lineage edges (<= 16) or a handful of labeled non-radial edges
        const canPulse =
          animateFlow &&
          !packetMuted &&
          !focusMuted &&
          !fresherMuted &&
          !roleMuted &&
          !caseMuted &&
          !sectorMuted &&
          activePulseCount < 16 &&
          (isActiveEdge || (!isRadial && Boolean(edge.label)));
        if (canPulse) activePulseCount += 1;

        return (
          <g key={edge.id} style={{ opacity }}>
            <path
              d={edge.d}
              fill="none"
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              markerEnd={isActiveEdge ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
              className={animateFlow && isActiveEdge && dashArray ? 'edge-dash-animate' : undefined}
            />

            {canPulse && (
              <circle
                r={isActiveEdge ? 3.5 : 2.3}
                fill={isActiveEdge ? 'var(--edge-active)' : PHASE_MAP[srcNode?.phaseId ?? 'strategy'].accent}
                className="semantic-dot"
              >
                <animateMotion
                  dur={isActiveEdge ? '1.8s' : '3.6s'}
                  begin={`${(eIdx * 0.27) % 2.4}s`}
                  repeatCount="indefinite"
                  path={edge.d}
                />
              </circle>
            )}

            {edge.label && (!focusMuted || isActiveEdge) && !packetMuted && !sectorMuted && (
              <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                <rect
                  x={-edge.label.length * 3.1 - 5}
                  y={-8}
                  width={edge.label.length * 6.2 + 10}
                  height={14}
                  rx={3}
                  fill="var(--bg-void)"
                  stroke={isActiveEdge ? 'var(--edge-active)' : 'var(--border-subtle)'}
                  strokeWidth={0.8}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fontFamily="Geist Mono, monospace"
                  fill={isActiveEdge ? 'var(--edge-active)' : 'var(--text-secondary)'}
                >
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {activePacket && packetTrailPath && (
        <path
          d={packetTrailPath}
          fill="none"
          stroke={activePacket.accent}
          strokeWidth={3.5}
          strokeDasharray="10 6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animateFlow ? 'semantic-stroke edge-dash-animate' : 'semantic-stroke'}
        />
      )}
    </svg>
  );
});
