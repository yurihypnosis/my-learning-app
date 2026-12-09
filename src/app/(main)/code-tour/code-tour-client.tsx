"use client";

import { useMemo, useState } from "react";
import { usePageHeader } from "@/shared/components/app-shell";
import {
  CODE_TOUR_DATA,
  CODE_TOUR_EXERCISES,
  SECTION_META,
  type CtExercise,
  type CtSection,
  type CtTopic,
} from "@/features/code-tour/lib/code-tour";
import {
  DiagramHierarchy,
  DiagramFolders,
  DiagramServerClient,
  DiagramDataFlow,
  DiagramFeatureAnatomy,
  DiagramSupabaseClients,
  DiagramTestAsSpec,
  DiagramUnknownCodeFlow,
} from "@/features/code-tour/components/diagrams";

const DIAGRAMS: Record<CtTopic["diagram"], () => React.JSX.Element> = {
  hierarchy: DiagramHierarchy,
  folders: DiagramFolders,
  "server-client": DiagramServerClient,
  "data-flow": DiagramDataFlow,
  "feature-anatomy": DiagramFeatureAnatomy,
  "supabase-clients": DiagramSupabaseClients,
  "test-spec": DiagramTestAsSpec,
  "unknown-flow": DiagramUnknownCodeFlow,
};

const SECTION_ORDER: CtSection[] = ["map", "trace", "habit", "practice"];
const TOTAL_COUNT = CODE_TOUR_DATA.length + CODE_TOUR_EXERCISES.length;

export function CodeTourClient() {
  const wrap = "flex flex-col items-center pb-16";
  const container = "w-full max-w-[560px]";

  usePageHeader("コードの読み方", "このリポジトリを教材に、未知のコードを読む型を身につける");

  const [filter, setFilter] = useState<CtSection | "all">("all");
  const [openId, setOpenId] = useState<string | null>(CODE_TOUR_DATA[0]?.id ?? null);

  const list = useMemo(
    () => (filter === "all" ? CODE_TOUR_DATA : CODE_TOUR_DATA.filter((t) => t.section === filter)),
    [filter]
  );
  const showExercises = filter === "all" || filter === "practice";

  return (
    <div className={wrap}>
      <div className={container}>
        {/* ── セクション絞り込み ── */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {(["all", ...SECTION_ORDER] as const).map((key) => {
            const active = filter === key;
            const color = key === "all" ? "var(--muted)" : SECTION_META[key].color;
            const label = key === "all" ? "すべて" : SECTION_META[key].label;
            const count =
              key === "all"
                ? TOTAL_COUNT
                : key === "practice"
                  ? CODE_TOUR_EXERCISES.length
                  : CODE_TOUR_DATA.filter((t) => t.section === key).length;
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
                style={{
                  borderColor: active ? color : "var(--border)",
                  color: active ? color : "var(--muted)",
                  background: active ? color + "1a" : "transparent",
                }}
              >
                {label}
                <span className="ml-1.5 opacity-50">{count}</span>
              </button>
            );
          })}
        </div>

        {/* ── トピック一覧 ── */}
        <div className="space-y-2">
          {list.map((t) => (
            <TopicCard
              key={t.id}
              t={t}
              open={openId === t.id}
              onToggle={() => setOpenId((cur) => (cur === t.id ? null : t.id))}
            />
          ))}
        </div>

        {/* ── 自分でやってみる ── */}
        {showExercises && (
          <div className="mt-2 space-y-2">
            {filter === "all" && (
              <p className="pb-1 pt-4 text-xs font-semibold uppercase tracking-widest" style={{ color: SECTION_META.practice.color }}>
                {SECTION_META.practice.label} — {SECTION_META.practice.caption}
              </p>
            )}
            {CODE_TOUR_EXERCISES.map((ex) => (
              <ExerciseCard
                key={ex.id}
                ex={ex}
                open={openId === ex.id}
                onToggle={() => setOpenId((cur) => (cur === ex.id ? null : ex.id))}
              />
            ))}
          </div>
        )}

        <p className="mt-8 border-t border-border pt-4 text-xs leading-relaxed text-muted2">
          ここで身につける手順（grep起点で探す・データの流れで追う・テストを仕様書として読む）は、
          このリポジトリに限らず次の現場のコードベースでもそのまま使える型として書いています。
        </p>
      </div>
    </div>
  );
}

function SectionTag({ section }: { section: CtSection }) {
  const meta = SECTION_META[section];
  return (
    <span
      className="text-xs font-semibold uppercase tracking-widest"
      style={{ color: meta.color }}
    >
      {meta.label}
    </span>
  );
}

function TopicCard({ t, open, onToggle }: { t: CtTopic; open: boolean; onToggle: () => void }) {
  const meta = SECTION_META[t.section];
  const Diagram = DIAGRAMS[t.diagram];
  return (
    <div
      className="overflow-hidden rounded-xl border bg-card2 transition-colors"
      style={{ borderColor: open ? meta.color + "59" : "var(--border)" }}
    >
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
      >
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: meta.color }} />
        <span className="min-w-0 flex-1">
          <SectionTag section={t.section} />
          <span className="mt-0.5 block text-sm font-medium text-fg">{t.title}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted2">{t.point}</span>
        </span>
        <span
          className="mt-0.5 shrink-0 text-xs text-muted2 transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="border-t border-border px-4 py-4">
          <p className="text-xs font-semibold tracking-wider text-muted2">ざっくり言うと</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg">{t.kid}</p>

          <p className="mt-4 text-xs font-semibold tracking-wider text-muted2">たとえると</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg">{t.eg}</p>

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold tracking-wider text-muted2">図で見る</p>
            <div className="overflow-x-auto rounded-xl bg-bg px-4 py-4 [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[420px]">
              <Diagram />
            </div>
          </div>

          <p className="mt-4 text-xs font-semibold tracking-wider text-muted2">もう少し詳しく</p>
          <p className="mt-1.5 text-xs leading-[1.9] text-muted">{t.detail}</p>

          {t.files.length > 0 && (
            <div className="mt-4 rounded-xl border border-border bg-bg/60 p-3">
              <p className="text-xs font-semibold tracking-wider text-muted2">実際に開いてみるファイル</p>
              <ul className="mt-1.5 space-y-1">
                {t.files.map((f) => (
                  <li key={f} className="font-mono text-xs leading-relaxed text-muted">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 練習は「予想してから答え合わせ」の2段階。開いた直後は課題だけを見せ、
// 答え(reveal)はユーザーが自分で予想し終えてからボタンで開く別の状態にする。
function ExerciseCard({ ex, open, onToggle }: { ex: CtExercise; open: boolean; onToggle: () => void }) {
  const color = SECTION_META.practice.color;
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      className="overflow-hidden rounded-xl border bg-card2 transition-colors"
      style={{ borderColor: open ? color + "59" : "var(--border)" }}
    >
      <button
        onClick={() => {
          onToggle();
          if (open) setRevealed(false); // 閉じるときは答えも畳んでおく
        }}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
      >
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
        <span className="min-w-0 flex-1">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color }}>
            自分でやってみる
          </span>
          <span className="mt-0.5 block text-sm font-medium text-fg">{ex.title}</span>
        </span>
        <span
          className="mt-0.5 shrink-0 text-xs text-muted2 transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="border-t border-border px-4 py-4">
          <p className="text-xs font-semibold tracking-wider text-muted2">課題</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg">{ex.task}</p>

          {!revealed ? (
            <button
              onClick={() => setRevealed(true)}
              className="mt-4 w-full rounded-lg border py-2.5 text-xs font-medium transition"
              style={{ borderColor: color + "59", color }}
            >
              予想したら答え合わせを見る
            </button>
          ) : (
            <div className="mt-4 rounded-xl border p-3" style={{ borderColor: color + "40", background: color + "0d" }}>
              <p className="text-xs font-semibold tracking-wider" style={{ color }}>
                答え合わせ
              </p>
              <p className="mt-1.5 text-xs leading-[1.9] text-fg">{ex.reveal}</p>
            </div>
          )}

          {ex.files.length > 0 && (
            <div className="mt-4 rounded-xl border border-border bg-bg/60 p-3">
              <p className="text-xs font-semibold tracking-wider text-muted2">関係するファイル</p>
              <ul className="mt-1.5 space-y-1">
                {ex.files.map((f) => (
                  <li key={f} className="font-mono text-xs leading-relaxed text-muted">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
