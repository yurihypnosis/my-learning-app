"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePageHeader } from "@/shared/components/app-shell";
import { createClient } from "@/shared/lib/supabase/client";
import type { Json } from "@/types/database";
import {
  newId,
  type RItem,
  type RPhase,
  type RStatus,
  type RoadmapDoc,
} from "@/features/roadmap/lib/roadmap";

interface ExamGoal {
  examKey: string;
  examDate: string; // YYYY-MM-DD
  targetName: string;
}

interface Props {
  acePassProb: number | null;
  userId: string;
  initialDoc: RoadmapDoc;
  examGoals: ExamGoal[];
}

// 試験日までの残り日数（ローカル日付基準）。now が未確定なら null。
function daysUntil(dateStr: string, nowMs: number | null): number | null {
  if (nowMs === null) return null;
  const target = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date(nowMs);
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function fmtExamDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

const daysColor = (days: number | null): string =>
  days === null ? "var(--muted)" : days <= 14 ? "var(--red)" : days <= 45 ? "var(--amber)" : "var(--primary)";

const STATUS_META: Record<RStatus, { label: string; color: string }> = {
  done: { label: "完了", color: "var(--green)" },
  current: { label: "現在", color: "var(--primary)" },
  future: { label: "予定", color: "var(--muted2)" },
};

const passColor = (p: number) => (p >= 70 ? "var(--green)" : p >= 50 ? "var(--amber)" : "var(--red)");

export function RoadmapClient({ acePassProb, userId, initialDoc, examGoals }: Props) {
  const wrap = "flex flex-col items-center pb-16";
  const container = "w-full max-w-[560px]";

  usePageHeader("学習ロードマップ", "DevOpsならユウ — 設計・自動化・組織浸透");

  const supabase = useMemo(() => createClient(), []);
  const [doc, setDoc] = useState<RoadmapDoc>(initialDoc);
  const [screen, setScreen] = useState<"view" | "edit">("view");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 残り日数はローカル日付で計算する（SSR と食い違わないよう mount 後に確定）。
  const [nowMs, setNowMs] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR と初回描画を一致させるため mount 後に実時刻を確定する
  useEffect(() => setNowMs(Date.now()), []);

  const sortedGoals = useMemo(
    () => [...examGoals].sort((a, b) => a.examDate.localeCompare(b.examDate)),
    [examGoals]
  );

  // doc 全体を（デバウンスして）DB に保存する。編集・完了トグルすべてで使う。
  const commit = (next: RoadmapDoc) => {
    setDoc(next);
    if (!userId) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const { error } = await supabase
        .from("user_roadmap")
        .upsert(
          { user_id: userId, doc: next as unknown as Json },
          { onConflict: "user_id" }
        );
      if (error) console.error("[user_roadmap] save failed:", error.code, error.message);
    }, 600);
  };

  // ── mutators ──
  const patchPhase = (pi: number, patch: Partial<RPhase>) =>
    commit({ phases: doc.phases.map((p, i) => (i === pi ? { ...p, ...patch } : p)) });

  const addPhase = () =>
    commit({
      phases: [
        ...doc.phases,
        {
          id: newId("p"),
          label: `Phase ${doc.phases.length + 1}`,
          title: "新しいフェーズ",
          period: "",
          status: "future",
          items: [],
        },
      ],
    });

  const deletePhase = (pi: number) =>
    commit({ phases: doc.phases.filter((_, i) => i !== pi) });

  const movePhase = (pi: number, dir: -1 | 1) => {
    const j = pi + dir;
    if (j < 0 || j >= doc.phases.length) return;
    const phases = [...doc.phases];
    [phases[pi], phases[j]] = [phases[j], phases[pi]];
    commit({ phases });
  };

  const patchItem = (pi: number, ii: number, patch: Partial<RItem>) =>
    commit({
      phases: doc.phases.map((p, i) =>
        i === pi
          ? { ...p, items: p.items.map((it, k) => (k === ii ? { ...it, ...patch } : it)) }
          : p
      ),
    });

  const addItem = (pi: number) =>
    commit({
      phases: doc.phases.map((p, i) =>
        i === pi
          ? {
              ...p,
              items: [
                ...p.items,
                { id: newId("i"), kind: "milestone", text: "", detail: "", done: false },
              ],
            }
          : p
      ),
    });

  const deleteItem = (pi: number, ii: number) =>
    commit({
      phases: doc.phases.map((p, i) =>
        i === pi ? { ...p, items: p.items.filter((_, k) => k !== ii) } : p
      ),
    });

  const moveItem = (pi: number, ii: number, dir: -1 | 1) => {
    const phase = doc.phases[pi];
    const j = ii + dir;
    if (j < 0 || j >= phase.items.length) return;
    const items = [...phase.items];
    [items[ii], items[j]] = [items[j], items[ii]];
    commit({ phases: doc.phases.map((p, i) => (i === pi ? { ...p, items } : p)) });
  };

  // ── 編集画面 ──
  if (screen === "edit") {
    const iconBtn =
      "flex h-6 w-6 items-center justify-center rounded-md border border-border text-xs text-muted transition hover:border-border2 hover:text-fg disabled:opacity-30";
    const field =
      "w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-fg outline-none focus:border-primary transition-colors";

    return (
      <div className={wrap}>
        <div className={container}>
          <div className="mb-1 flex items-center justify-between">
            <h1 className="text-base font-semibold text-fg">ロードマップ編集</h1>
            <button
              onClick={() => setScreen("view")}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-accent-ink transition hover:bg-primary2"
            >
              完了
            </button>
          </div>
          <p className="mb-5 text-xs text-muted2">変更は自動保存されます</p>

          <div className="space-y-4">
            {doc.phases.map((ph, pi) => (
              <div key={ph.id} className="rounded-xl border border-border bg-card2 p-3.5">
                <div className="mb-2 flex items-center gap-2">
                  <input
                    className={field + " flex-1"}
                    value={ph.label}
                    placeholder="ラベル（Phase X）"
                    onChange={(e) => patchPhase(pi, { label: e.target.value })}
                  />
                  <div className="flex items-center gap-1">
                    <button className={iconBtn} disabled={pi === 0} onClick={() => movePhase(pi, -1)}>↑</button>
                    <button className={iconBtn} disabled={pi === doc.phases.length - 1} onClick={() => movePhase(pi, 1)}>↓</button>
                    <button
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-red text-[12px] text-red transition hover:bg-red-soft"
                      onClick={() => deletePhase(pi)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <input
                  className={field + " mb-2"}
                  value={ph.title}
                  placeholder="タイトル"
                  onChange={(e) => patchPhase(pi, { title: e.target.value })}
                />
                <div className="mb-2 flex gap-2">
                  <input
                    className={field + " flex-1"}
                    value={ph.period}
                    placeholder="時期（例: 2026）"
                    onChange={(e) => patchPhase(pi, { period: e.target.value })}
                  />
                  <div className="flex shrink-0 gap-1">
                    {(Object.keys(STATUS_META) as RStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => patchPhase(pi, { status: st })}
                        className="rounded-lg border px-2 py-1.5 text-xs font-medium transition"
                        style={{
                          borderColor: ph.status === st ? STATUS_META[st].color : "var(--border)",
                          color: ph.status === st ? STATUS_META[st].color : "var(--muted)",
                          background: ph.status === st ? STATUS_META[st].color + "1a" : "transparent",
                        }}
                      >
                        {STATUS_META[st].label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  className={field + " mb-3"}
                  value={ph.subtitle ?? ""}
                  placeholder="サブタイトル（任意）"
                  onChange={(e) => patchPhase(pi, { subtitle: e.target.value || undefined })}
                />

                <div className="space-y-2">
                  {ph.items.map((it, ii) => (
                    <div key={it.id} className="rounded-lg border border-border bg-bg p-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => patchItem(pi, ii, { done: !it.done })}
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border text-xs font-bold"
                          style={{
                            background: it.done ? "var(--green)" : "transparent",
                            borderColor: it.done ? "var(--green)" : "var(--border2)",
                            color: "var(--bg)",
                          }}
                          aria-label="完了"
                        >
                          {it.done ? "✓" : ""}
                        </button>
                        <input
                          className={field + " flex-1"}
                          value={it.text}
                          placeholder="項目名"
                          onChange={(e) => patchItem(pi, ii, { text: e.target.value })}
                        />
                        <div className="flex items-center gap-1">
                          <button className={iconBtn} disabled={ii === 0} onClick={() => moveItem(pi, ii, -1)}>↑</button>
                          <button className={iconBtn} disabled={ii === ph.items.length - 1} onClick={() => moveItem(pi, ii, 1)}>↓</button>
                          <button
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-red text-[12px] text-red transition hover:bg-red-soft"
                            onClick={() => deleteItem(pi, ii)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <input
                        className={field + " mt-2"}
                        value={it.detail ?? ""}
                        placeholder="詳細（任意）"
                        onChange={(e) => patchItem(pi, ii, { detail: e.target.value || undefined })}
                      />
                    </div>
                  ))}
                  <button
                    onClick={() => addItem(pi)}
                    className="w-full rounded-lg border border-dashed border-border py-2 text-xs text-muted transition hover:border-border2 hover:text-fg"
                  >
                    + 項目を追加
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={addPhase}
              className="w-full rounded-xl border border-dashed border-border py-3 text-xs text-muted transition hover:border-border2 hover:text-fg"
            >
              + フェーズを追加
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── 表示（本体） ──
  return (
    <div className={wrap}>
      <div className={container}>
        <div className="mb-6 flex items-center justify-end">
          <button onClick={() => setScreen("edit")} className="btn-ghost btn-sm">
            ⚙ 編集
          </button>
        </div>

        {/* 試験日サマリ（user_exam_goals） */}
        {sortedGoals.length > 0 && (
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted2">
              試験日
            </p>
            <div className="space-y-2">
              {sortedGoals.map((g) => {
                const days = daysUntil(g.examDate, nowMs);
                const col = daysColor(days);
                return (
                  <div
                    key={g.examKey}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card2 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-fg">{g.targetName}</p>
                      <p className="text-xs text-muted2">{fmtExamDate(g.examDate)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums" style={{ color: col }}>
                        {days === null
                          ? "—"
                          : days > 0
                            ? `残り${days}日`
                            : days === 0
                              ? "本日"
                              : "終了"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {doc.phases.length === 0 && (
          <p className="mb-6 rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted2">
            まだフェーズがありません。「⚙ 編集」から追加してください。
          </p>
        )}

        <div className="relative pl-8">
          {doc.phases.map((ph, i) => {
            const isLast = i === doc.phases.length - 1;
            const isDonePhase = ph.status === "done";
            const isCurrent = ph.status === "current";
            const isFuture = ph.status === "future";
            const dotColor = STATUS_META[ph.status].color;
            const dotBorder = isCurrent ? "2px solid var(--primary)" : isDonePhase ? "none" : "1px solid var(--border)";

            return (
              <div key={ph.id} className="relative">
                {!isLast && (
                  <div
                    className="absolute left-[-19px] top-7 w-px"
                    style={{
                      height: "calc(100% - 12px)",
                      background: isDonePhase ? "var(--green)" : isCurrent ? "var(--primary)" : "var(--border)",
                    }}
                  />
                )}

                <div
                  className="absolute flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    left: "-31px",
                    top: "2px",
                    background: isFuture ? "var(--border)" : dotColor,
                    border: dotBorder,
                                        color: isFuture ? "var(--muted2)" : "var(--accent-ink)",
                  }}
                >
                  {isDonePhase ? "✓" : String(ph.id).slice(0, 1).toUpperCase()}
                </div>

                <div
                  className="mb-5 rounded-xl border p-4 transition-opacity"
                  style={{
                    borderColor: isCurrent ? "var(--primary)" : "var(--border)",
                    background: "var(--card2)",
                    opacity: isFuture ? 0.6 : 1,
                  }}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: dotColor }}
                      >
                        {ph.label}
                      </span>
                      {ph.period && <span className="text-xs text-muted2">{ph.period}</span>}
                    </div>
                    {isCurrent && (
                      <span className="rounded-full border border-primary px-2 py-0.5 text-[12px] text-primary">
                        現在地
                      </span>
                    )}
                  </div>

                  <p
                    className="mb-1 text-sm font-medium"
                    style={{ color: isFuture ? "var(--muted)" : "var(--fg)" }}
                  >
                    {ph.title}
                  </p>
                  {ph.subtitle && <p className="mb-3 text-xs text-muted">{ph.subtitle}</p>}

                  {ph.items.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {ph.items.map((it) => {
                        const isAce = it.slug === "gcp-ace";
                        return (
                          <div
                            key={it.id}
                            className="flex items-start gap-3 rounded-xl border border-border bg-bg px-3 py-2.5"
                          >
                            <span
                              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                              style={{
                                background: it.done ? "var(--green)" : "transparent",
                                border: it.done ? "none" : "1.5px solid var(--border2)",
                                color: "var(--bg)",
                              }}
                            >
                              {it.done ? "✓" : ""}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p
                                  className="text-xs font-medium text-fg"
                                  style={{ textDecoration: it.done ? "line-through" : "none" }}
                                >
                                  {it.text || "（無題）"}
                                </p>
                                {it.done && (
                                  <span className="shrink-0 text-xs font-semibold text-green">
                                    完了
                                  </span>
                                )}
                              </div>
                              {it.detail && <p className="text-xs text-muted2">{it.detail}</p>}
                              {isAce && !it.done && acePassProb !== null && (
                                <div className="mt-2 flex items-center gap-2">
                                  <div className="h-px flex-1 overflow-hidden rounded-full bg-border">
                                    <div
                                      className="h-full rounded-full transition-all"
                                      style={{ width: `${acePassProb}%`, background: passColor(acePassProb) }}
                                    />
                                  </div>
                                  <span
                                    className="shrink-0 text-xs font-semibold tabular-nums"
                                    style={{ color: passColor(acePassProb) }}
                                  >
                                    {acePassProb}%
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
