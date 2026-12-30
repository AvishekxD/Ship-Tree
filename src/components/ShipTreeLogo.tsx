import type { LucideIcon } from 'lucide-react';

export interface ShipTreeLogoProps {
  className?: string;
}

/**
 * Original ShipTree geometric branching-tree emblem.
 * Distinct node-and-branch mark representing A to Z software production flow.
 */
export function ShipTreeLogo({ className = 'h-4 w-4' }: ShipTreeLogoProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M12 19.5V12M12 12L6.5 6.5M12 12L17.5 6.5M12 12V5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="19.5" r="2.2" fill="currentColor" />
      <circle cx="6.5" cy="6.5" r="2.1" fill="currentColor" />
      <circle cx="12" cy="4.5" r="2.1" fill="currentColor" />
      <circle cx="17.5" cy="6.5" r="2.1" fill="currentColor" />
    </svg>
  );
}

export type PlaceholderIconType = LucideIcon;
