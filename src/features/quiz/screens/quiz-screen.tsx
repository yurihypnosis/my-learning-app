"use client";

import { useEffect, useRef, useState } from "react";
import { getProgress, totalWrong, type ProgressMap } from "@/features/quiz/lib/selection";
import { type QuizQuestion } from "@/features/quiz/lib/types";
import { arraysEqual } from "@/features/quiz/lib/grading";
import { useQuizSession } from "@/features/quiz/hooks/use-quiz-session";
import type { PersistFn } from "@/features/quiz/hooks/use-progress";
import { RichExplanation } from "@/features/quiz/components/rich-explanation";
import { Dialog } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import {
  COMPREHENSION_LEVELS,
  CONFIDENCE_COLORS,
  CONFIDENCE_LABELS,
} from "@/features/quiz/lib/constants";

interface QuizScreenProps {
  session: ReturnType<typeof useQuizSession>;
  progressMap: ProgressMap;
  persist: PersistFn;
  isSpeakFirstQ: (q: QuizQuestion) => boolean;
  onQuit: () => void;
}

export function QuizScreen({ session, progressMap, persist, isSpeakFirstQ, onQuit }: QuizScreenProps) {
  const [quitOpen, setQuitOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const {
    deck,
    idx,
    picked,
    multiSelected,
    answered,
    confidence,
    choicesHidden,
    speakCue,
    memoText,
    pick,
    toggleMulti,
    setConfidence,
    revealChoices,
    setMemoText,
    goToIndex,
    saveMemoAndNext,
  } = session;

  const q = deck[idx];
  const p = getProgress(progressMap, q.id);
  const speakFirst = isSpeakFirstQ(q);

  const isCorrect =
    q.question_type === "multi"
      ? answered &&
        arraysEqual(
          Array.from(multiSelected).sort((a, b) => a - b),
          [...(q.correct_indices ?? [q.correct_index])].sort((a, b) => a - b)
        )
      : picked === q.correct_index;

  const correctSet = new Set(q.correct_indices ?? [q.correct_index]);

  // 選択肢の状態クラス。回答前は選択の有無、回答後は正誤で色分けする。
  const choiceClass = (i: number): string => {
    const selected = q.question_type === "multi" ? multiSelected.has(i) : i === picked;
    if (!answered) return selected ? "quiz-choice selected" : "quiz-choice";
    const isCorrectOption = correctSet.has(i);
    if (isCorrectOption && selected) return "quiz-choice locked correct";
    if (isCorrectOption && !selected) return "quiz-choice locked missed";
    if (!isCorrectOption && selected) return "quiz-choice locked wrong";
    return "quiz-choice locked dim";
  };

  const hasSelection = q.question_type === "multi" ? multiSelected.size > 0 : picked !== null;

  // 回答したら結果へフォーカスを移し、読み上げにも結果が伝わるようにする
  useEffect(() => {
    if (answered) resultRef.current?.focus({ preventScroll: false });
  }, [answered, idx]);

  const mark = (i: number): string | null => {
    if (!answered) return null;
    const selected = q.question_type === "multi" ? multiSelected.has(i) : i === picked;
    const right = correctSet.has(i);
    if (right && selected) return "✓ 正解・あなたの回答";
    if (right) return "✓ 正解";
    if (selected) return "✗ あなたの回答";
    return null;
  };

  return (
    <div className="quiz-shell">
      <div className="quiz-top">
        <button className="quiz-text-btn" onClick={() => setQuitOpen(true)}>
          やめる
        </button>
        <div className="track" aria-hidden>
          <div className="fill" style={{ width: `${((idx + 1) / deck.length) * 100}%` }} />
        </div>
        <button
          className="quiz-text-btn"
          onClick={() => goToIndex(idx - 1)}
          disabled={idx === 0}
          aria-label="前の問題へ戻る"
        >
          前へ
        </button>
        <span className="count" aria-label={`${deck.length} 問中 ${idx + 1} 問目`}>
          {idx + 1} / {deck.length}
        </span>
      </div>

      <div className="quiz-body">
        <div className="quiz-meta-row">
          <span
            className="h-[7px] w-[7px] shrink-0 rounded-full"
            style={{ background: q.category_color }}
            aria-hidden
          />
          <span>{q.category_name}</span>
          {q.question_type === "multi" && <span>・複数選択</span>}
          <span className="ml-auto">
            {p.correct_count + p.wrong_count === 0
              ? "初挑戦"
              : `誤 ${totalWrong(q, p)} 連 ${p.consecutive_correct}`}
          </span>
        </div>

        <p className="quiz-question">{q.question_text}</p>

        {q.code && (
          <pre className="quiz-code">
            <code>{q.code}</code>
          </pre>
        )}

        {choicesHidden ? (
          <div className="rounded-xl border border-dashed border-border2 px-4 py-8 text-center">
            <p className="mb-1 text-sm text-fg">
              {speakFirst ? "声に出して英文を言ってみよう" : "まず自分で考えてみよう"}
            </p>
            <p className="mb-4 text-[13px] tabular-nums text-muted">
              {speakFirst
                ? speakCue > 0
                  ? `${speakCue} 秒以内に言い切る`
                  : "言い終えたら選択肢を表示する"
                : "答えが浮かんだら選択肢を表示する"}
            </p>
            <Button onClick={revealChoices}>選択肢を表示</Button>
          </div>
        ) : (
          <div className="quiz-choices" role="group" aria-label="選択肢">
            {q.options.map((choice, i) => {
              const m = mark(i);
              const selected = q.question_type === "multi" ? multiSelected.has(i) : i === picked;
              return (
                <button
                  key={i}
                  onClick={() =>
                    answered ? undefined : q.question_type === "multi" ? toggleMulti(i) : pick(i)
                  }
                  disabled={answered}
                  aria-pressed={answered ? undefined : selected}
                  className={choiceClass(i)}
                >
                  <span className="lt">{"ABCD"[i]}</span>
                  <span>{choice}</span>
                  {m && <span className="mk">{m}</span>}
                </button>
              );
            })}
          </div>
        )}

        {answered && (
          <div className="mt-6 space-y-5">
            <div
              ref={resultRef}
              tabIndex={-1}
              role="status"
              className="flex items-center gap-2 rounded-xl border px-4 py-3 outline-none"
              style={{ borderColor: isCorrect ? "var(--green)" : "var(--red)" }}
            >
              <span className="text-[15px]" style={{ color: isCorrect ? "var(--green)" : "var(--red)" }}>
                {isCorrect ? "✓ 正解" : "✗ 不正解"}
              </span>
              {confidence !== null && (
                <span className="text-[13px] text-muted">・{CONFIDENCE_LABELS[confidence - 1]}</span>
              )}
              {confidence === 3 && isCorrect && (
                <span className="ml-auto text-[13px] text-amber">まぐれ当たり</span>
              )}
            </div>

            {/* 確信を持って正解した問題は、これ以上出す意味が薄いので任意で除外できる */}
            {isCorrect && confidence === 1 && (
              <div className="flex items-center gap-3">
                {p.excluded ? (
                  <>
                    <span className="rounded-lg border border-green px-3 py-2 text-[13px] text-green">
                      もう出題しません
                    </span>
                    <button
                      onClick={() => persist(q.id, { excluded: false })}
                      className="min-h-11 text-[13px] text-muted underline decoration-dotted hover:text-fg"
                    >
                      取り消す
                    </button>
                  </>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => persist(q.id, { excluded: true })}>
                    もう出題しない
                  </Button>
                )}
              </div>
            )}

            {/* Speak-First: 口頭産出の自己申告。false の問題は苦手だけ演習に流入する */}
            {speakFirst && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    persist(q.id, { last_spoken_ok: p.last_spoken_ok === false ? true : false })
                  }
                  aria-pressed={p.last_spoken_ok === false}
                  className="min-h-11 rounded-lg border px-3 text-[13px]"
                  style={{
                    borderColor: p.last_spoken_ok === false ? "var(--amber)" : "var(--border2)",
                    color: p.last_spoken_ok === false ? "var(--amber)" : "var(--muted)",
                  }}
                >
                  口では言えなかった
                </button>
                <span className="text-[13px] text-muted">
                  {p.last_spoken_ok === false ? "苦手だけ演習に入ります" : "3秒で言えなかったら押す"}
                </span>
              </div>
            )}

            {q.explanation_data ? (
              <RichExplanation data={q.explanation_data} />
            ) : (
              <p className="text-[15px] leading-8 text-muted">{q.explanation}</p>
            )}

            {/* 不正解時の理解度の自己申告。「理解度で見直す」の並び替えに使う */}
            {!isCorrect && (
              <div>
                <p className="mb-2 text-[13px] text-muted">解説を読んで、いまの理解度は</p>
                <div className="pill-row">
                  {COMPREHENSION_LEVELS.map(({ level, label, color }) => {
                    const on = p.understanding_level === level;
                    return (
                      <button
                        key={level}
                        onClick={() => persist(q.id, { understanding_level: on ? 0 : level })}
                        aria-pressed={on}
                        className={on ? "on" : ""}
                        style={{ ["--pill-color" as string]: color, minHeight: 48 }}
                      >
                        <span className="dot" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <textarea
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              placeholder="気づき・覚え方・自分の言葉でのメモ"
              aria-label="メモ"
              className="quiz-memo"
              rows={3}
            />
          </div>
        )}
      </div>

      {!choicesHidden && (
        <div className="quiz-dock">
          {answered ? (
            <Button className="w-full" onClick={saveMemoAndNext}>
              {idx + 1 >= deck.length ? "結果を見る" : "次へ"}
            </Button>
          ) : (
            <>
              <p className="hint">
                {!hasSelection
                  ? q.question_type === "multi"
                    ? "当てはまるものをすべて選んでください"
                    : "選択肢を選んでください"
                  : q.question_type === "multi"
                    ? `${multiSelected.size} 個選択中。自信度を押すと回答します`
                    : "自信度を押すと回答します"}
              </p>
              <div className="conf-row" role="group" aria-label="自信度。押すと回答します">
                {CONFIDENCE_LABELS.map((label, i) => (
                  <button
                    key={i}
                    disabled={!hasSelection}
                    onClick={() => session.submitAnswer(i + 1)}
                    style={{ ["--conf-color" as string]: CONFIDENCE_COLORS[i] }}
                  >
                    <span className="dot" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <Dialog open={quitOpen} onClose={() => setQuitOpen(false)} label="演習をやめる">
        <div className="space-y-4 pt-4">
          <p className="text-[15px] text-fg">演習をやめますか？</p>
          <p className="text-[13px] leading-6 text-muted">
            回答した問題の記録は保存されています。この回のスコア表示は出ません。
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setQuitOpen(false)}>
              続ける
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setQuitOpen(false);
                onQuit();
              }}
            >
              やめる
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
