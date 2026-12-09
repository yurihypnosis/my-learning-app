import { type ProgressMap } from "@/features/quiz/lib/selection";
import { calcMasteryStats } from "@/features/quiz/lib/stats";
import { type QuizQuestion } from "@/features/quiz/lib/types";
import { type Screen } from "@/features/quiz/hooks/use-screen";
import { useQuizSession } from "@/features/quiz/hooks/use-quiz-session";
import { WEAK_SESSION_MAX } from "@/features/quiz/lib/constants";

interface DoneScreenProps {
  session: ReturnType<typeof useQuizSession>;
  questions: QuizQuestion[];
  progressMap: ProgressMap;
  examWeakPool: QuizQuestion[];
  setScreen: (s: Screen) => void;
}

export function DoneScreen({
  session,
  questions,
  progressMap,
  examWeakPool,
  setScreen,
}: DoneScreenProps) {
  const { deck, sessionResults, sessionStartPassProb, startReview } = session;
  const wrap = "flex flex-col items-center pb-16";
  const container = "w-full max-w-[560px]";

  const ok = sessionResults.filter((r) => r.correct).length;
  const pct = sessionResults.length
    ? Math.round((ok / sessionResults.length) * 100)
    : 0;
  const breakdown: Record<string, { ok: number; ng: number; color: string }> = {};
  sessionResults.forEach((r) => {
    if (!breakdown[r.category]) breakdown[r.category] = { ok: 0, ng: 0, color: r.color };
    r.correct ? breakdown[r.category].ok++ : breakdown[r.category].ng++;
  });
  const currentPassProb = calcMasteryStats(questions, progressMap).passProb;
  const probDelta = sessionStartPassProb !== null ? currentPassProb - sessionStartPassProb : null;

  return (
    <div className={wrap}>
      <div className={container}>
        {/* Score */}
        <div className="mb-6 rounded-xl border border-border bg-card p-6 text-center">
          <p className="mb-1 text-4xl font-bold tabular-nums text-fg">
            {ok}
            <span className="text-xl text-muted2"> / {sessionResults.length}</span>
          </p>
          <p className="text-sm text-muted">正答率 {pct}%</p>

          {probDelta !== null && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm tabular-nums">
              <span className="text-muted2">{sessionStartPassProb}%</span>
              <span className="text-border2">→</span>
              <span
                className="font-semibold"
                style={{
                  color:
                    currentPassProb >= 70 ? "var(--green)" : currentPassProb >= 50 ? "var(--amber)" : "var(--red)",
                }}
              >
                {currentPassProb}%
              </span>
              {probDelta !== 0 && (
                <span
                  className="text-xs"
                  style={{ color: probDelta > 0 ? "var(--green)" : "var(--red)" }}
                >
                  ({probDelta > 0 ? "+" : ""}{probDelta}%)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        {Object.keys(breakdown).length > 0 && (
          <div className="mb-6 rounded-xl border border-border overflow-hidden">
            {Object.entries(breakdown).map(([cat, v], i) => (
              <div
                key={cat}
                className="flex items-center justify-between px-4 py-3"
                style={{
                  borderTop: i > 0 ? "1px solid var(--border)" : "none",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: v.color }}
                  />
                  <span className="text-xs text-muted">{cat}</span>
                </div>
                <div className="flex gap-3 text-xs">
                  <span className="text-green">{v.ok}</span>
                  <span className="text-red">{v.ng}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 周回導線: このセッションの「間違い＋勘」をすぐ再挑戦 → 続けて苦手を回す */}
        {(() => {
          const againIds = new Set(
            sessionResults.filter((r) => !r.correct || r.confidence === 3).map((r) => r.id)
          );
          const again = deck.filter((qq) => againIds.has(qq.id));
          const nextWeak = examWeakPool.slice(0, WEAK_SESSION_MAX);
          return (
            <div className="space-y-2">
              {again.length > 0 && (
                <button
                  onClick={() => startReview(again)}
                  className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-accent-ink transition hover:bg-primary2"
                >
                  間違い・勘の {again.length}問 をもう一周
                </button>
              )}
              {nextWeak.length > 0 && (
                <button
                  onClick={() => startReview(nextWeak)}
                  className="w-full rounded-xl border border-border py-3 text-sm text-fg transition hover:border-border2"
                >
                  {again.length > 0 ? "続けて苦手を" : "苦手をもう一周 "}
                  {Math.min(WEAK_SESSION_MAX, examWeakPool.length)}問
                </button>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setScreen("analysis")}
                  className="flex-1 rounded-xl border border-border py-2.5 text-xs text-muted transition hover:border-border2 hover:text-fg"
                >
                  分析
                </button>
                <button
                  onClick={() => setScreen("menu")}
                  className={
                    again.length === 0 && nextWeak.length === 0
                      ? "flex-1 rounded-xl bg-primary py-2.5 text-xs font-medium text-accent-ink transition hover:bg-primary2"
                      : "flex-1 rounded-xl border border-border py-2.5 text-xs text-muted transition hover:border-border2 hover:text-fg"
                  }
                >
                  メニュー
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
