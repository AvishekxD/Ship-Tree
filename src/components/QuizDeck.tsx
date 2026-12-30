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

function buildQuestions(): QuizQuestion[] {
  const glossaryQs: QuizQuestion[] = GLOSSARY.slice(0, 24).map((g, i) => {
    const distractors = [
      GLOSSARY[(i + 7) % GLOSSARY.length].simple,
      GLOSSARY[(i + 15) % GLOSSARY.length].simple,
      GLOSSARY[(i + 23) % GLOSSARY.length].simple,
    ];
    const options = [g.simple, ...distractors].sort((a, b) => a.length - b.length);
    return {
      id: `q-g-${g.id}`,
      prompt: `What best describes "${g.term}" in a production engineering team?`,
      correct: g.simple,
      options: Array.from(new Set(options)).slice(0, 4),
      hint: `Analogy: ${g.analogy}`,
    };
  });

  const nodeQs: QuizQuestion[] = ALL_NODES.filter((n) => n.fresherEssential).slice(0, 16).map((n, i) => {
    const all = ALL_NODES;
    const opts = [
      n.whyItMatters,
      all[(i * 7 + 5) % all.length].whyItMatters,
      all[(i * 11 + 13) % all.length].whyItMatters,
      all[(i * 5 + 29) % all.length].whyItMatters,
    ];
    return {
      id: `q-n-${n.id}`,
      prompt: `Why does "${n.title}" matter in production?`,
      correct: n.whyItMatters,
      options: Array.from(new Set(opts)).slice(0, 4),
      hint: `Phase: ${n.phaseId.toUpperCase()} · Tools: ${n.tools.slice(0, 2).join(', ')}`,
    };
  });

  return [...glossaryQs, ...nodeQs];
}

export function QuizDeck({ bestStreak, totalAnswered, onRecordAnswer }: QuizDeckProps) {
  const questions = useMemo(() => buildQuestions(), []);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [retryQueue, setRetryQueue] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);

  const q = questions[idx];
  const isCorrect = picked === q.correct;

  const choose = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    const ok = opt === q.correct;
    const nextStreak = ok ? streak + 1 : 0;
    setStreak(nextStreak);
    onRecordAnswer(ok, nextStreak);
    if (!ok) {
      setRetryQueue((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    }
  };

  const next = () => {
    setPicked(null);
    setShowHint(false);
    if (retryQueue.length > 0 && idx % 3 === 2) {
      const [first, ...rest] = retryQueue;
      setRetryQueue(rest);
      setIdx(first);
      return;
    }
    setIdx((i) => (i + 1) % questions.length);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Current Streak</div>
          <div className="font-mono-tabular mt-1 flex items-center gap-1.5 text-xl font-semibold text-[var(--text-primary)]">
            <Flame className="h-4 w-4 text-[#f59e0b] semantic-dot" aria-hidden="true" />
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
          <div className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--text-primary)]">{retryQueue.length}</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase text-[var(--text-muted)]">
              Card {idx + 1} / {questions.length}
            </span>
            <button
              type="button"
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

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                setStreak(0);
                setRetryQueue([]);
                setIdx(0);
              }}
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
