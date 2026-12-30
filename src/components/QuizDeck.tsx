import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Flame, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { ALL_NODES, GLOSSARY } from '../data';

interface QuizQuestion {
  id: string;
  prompt: string;
  correct: string;
  options: string[];
  hint: string;
}

interface QuizDeckProps {
  bestStreak: number;
  totalAnswered: number;
  onRecordAnswer: (correct: boolean, nextStreak: number) => void;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(items: string[], seedKey: string): string[] {
  const out = [...items];
  let seed = hashSeed(seedKey);
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickUniqueOptions(correct: string, pool: string[], startOffset: number, seedKey: string): string[] {
  const chosen = new Set<string>([correct]);
  let step = 0;
  while (chosen.size < 4 && step < pool.length * 2) {
    const candidate = pool[(startOffset + step * 7) % pool.length];
    if (candidate && candidate !== correct) chosen.add(candidate);
    step += 1;
  }
  return seededShuffle(Array.from(chosen), seedKey);
}

function buildQuestions(): QuizQuestion[] {
  const glossaryPool = GLOSSARY.map((g) => g.simple);
  const glossaryQs: QuizQuestion[] = GLOSSARY.slice(0, 24).map((g, i) => ({
    id: `q-g-${g.id}`,
    prompt: `What best describes "${g.term}" in a production engineering team?`,
    correct: g.simple,
    options: pickUniqueOptions(g.simple, glossaryPool, i + 5, `q-g-${g.id}`),
    hint: `Analogy: ${g.analogy}`,
  }));

  const nodePool = ALL_NODES.map((n) => n.whyItMatters);
  const nodeQs: QuizQuestion[] = ALL_NODES.filter((n) => n.fresherEssential).slice(0, 16).map((n, i) => ({
    id: `q-n-${n.id}`,
    prompt: `Why does "${n.title}" matter in production?`,
    correct: n.whyItMatters,
    options: pickUniqueOptions(n.whyItMatters, nodePool, i * 11 + 3, `q-n-${n.id}`),
    hint: `Phase: ${n.phaseId.toUpperCase()} · Tools: ${n.tools.slice(0, 2).join(', ')}`,
  }));

  return [...glossaryQs, ...nodeQs];
}

export function QuizDeck({ bestStreak, totalAnswered, onRecordAnswer }: QuizDeckProps) {
  const questions = useMemo(() => buildQuestions(), []);
  const [deck, setDeck] = useState<number[]>(() => questions.map((_, i) => i));
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const qIdx = deck[cursor % deck.length];
  const q = questions[qIdx];
  const isCorrect = picked === q.correct;

  const choose = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    const ok = opt === q.correct;
    const nextStreak = ok ? streak + 1 : 0;
    setStreak(nextStreak);
    onRecordAnswer(ok, nextStreak);
    if (!ok) {
      // Schedule missed card 4 slots ahead in the queue (never immediately trapping on same card!)
      setDeck((prev) => {
        const nextDeck = [...prev];
        const insertAt = Math.min(nextDeck.length, cursor + 4);
        nextDeck.splice(insertAt, 0, qIdx);
        return nextDeck;
      });
      setRetryCount((c) => c + 1);
    }
  };

  const next = () => {
    setPicked(null);
    setShowHint(false);
    const isRetrySlot = cursor >= questions.length;
    if (isRetrySlot && isCorrect) setRetryCount((c) => Math.max(0, c - 1));
    if (cursor + 1 >= deck.length) {
      setDeck(questions.map((_, i) => i));
      setCursor(0);
      setRetryCount(0);
    } else {
      setCursor((c) => c + 1);
    }
  };

  const restart = () => {
    setDeck(questions.map((_, i) => i));
    setCursor(0);
    setPicked(null);
    setStreak(0);
    setRetryCount(0);
    setShowHint(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Current Streak</div>
          <div className="font-mono-tabular mt-1 flex items-center gap-1.5 text-xl font-semibold text-[var(--text-primary)]">
            <Flame className="h-4 w-4 text-[var(--status-warn-text)] semantic-dot" aria-hidden="true" />
            {streak}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Best Streak</div>
          <div className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--text-primary)]">{bestStreak}</div>
        </div>
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Total Answered</div>
          <div className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--text-primary)]">{totalAnswered}</div>
        </div>
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Retry Queue</div>
          <div className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--text-primary)]">{retryCount}</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${q.id}-${cursor}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase text-[var(--text-muted)]">
              Card {Math.min(cursor + 1, deck.length)} / {deck.length}
            </span>
            <button
              type="button"
              aria-expanded={showHint}
              onClick={() => setShowHint((h) => !h)}
              className="rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
          </div>

          <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">{q.prompt}</h3>

          {showHint && (
            <p className="mt-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] italic text-[var(--text-secondary)]">
              {q.hint}
            </p>
          )}

          <div className="mt-4 space-y-2">
            {q.options.map((opt) => {
              const selected = picked === opt;
              const right = picked !== null && opt === q.correct;
              const wrong = selected && !right;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => choose(opt)}
                  className={`flex w-full items-start gap-2.5 rounded-md border px-3.5 py-3 text-left text-[12.5px] leading-relaxed transition-colors ${
                    right
                      ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--text-primary)] semantic-dot'
                      : wrong
                        ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
                        : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  {right && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />}
                  {wrong && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-err-text)] semantic-dot" aria-hidden="true" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="visually-hidden">
            {picked !== null ? (isCorrect ? 'Correct answer.' : 'Incorrect. Added to retry queue.') : ''}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restart Deck
            </button>

            {picked !== null && (
              <button
                type="button"
                onClick={next}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12px] font-semibold text-[var(--cta-text)]"
              >
                {isCorrect ? 'Next Card' : 'Review Later & Next'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
