import {
  FLASHCARD_DECKS,
  categoryColor,
  type FlashCard,
  type FlashDeck,
} from "@/features/flashcards/lib/flashcards";
import { wrap, container, lbl, MASTERED, WEAK } from "@/features/flashcards/lib/constants";
import { FilterChip } from "@/features/flashcards/components/filter-chip";
import type { useDeckFilter } from "@/features/flashcards/hooks/use-deck-filter";

interface SetupScreenProps {
  filter: ReturnType<typeof useDeckFilter>;
  onStart: (cards: FlashCard[], count: number, masteredNow: number) => void;
}

export function SetupScreen({ filter, onStart }: SetupScreenProps) {
  const {
    deck,
    switchDeck,
    selCat,
    setSelCat,
    scope,
    setScope,
    count,
    setCount,
    cats,
    catCount,
    counts,
    pool,
    scopeLabel,
  } = filter;

  const startN = count <= 0 ? pool.length : Math.min(count, pool.length);
  const studied = counts.mastered + counts.weak;
  const pct = (v: number) => (counts.total ? (v / counts.total) * 100 : 0);

  return (
    <div className={wrap}>
      <div className={container}>
        {/* デッキ（試験区分）切替 */}
        {FLASHCARD_DECKS.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-1.5">
            {FLASHCARD_DECKS.map((d: FlashDeck) => {
              const on = d.key === deck.key;
              return (
                <button
                  key={d.key}
                  onClick={() => switchDeck(d)}
                  className="rounded-full border px-3 py-1.5 text-xs transition"
                  style={{
                    borderColor: on ? "var(--primary)" : "var(--border)",
                    color: on ? "var(--primary2)" : "var(--muted2)",
                    background: on ? "var(--primary-soft)" : "transparent",
                  }}
                >
                  {d.name}
                </button>
              );
            })}
          </div>
        )}

        {/* 学習の定着（進捗の主役） */}
        <div className="mb-8">
          <p className={`mb-3 ${lbl}`}>
            学習の定着{selCat ? `（${selCat}）` : ""}
          </p>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-[40px] font-extralight leading-none tracking-[-0.03em] tabular-nums text-fg">
                {counts.mastered}
              </span>
              <span className="text-sm text-muted2">
                / {counts.total} 定着
              </span>
            </div>
            <div className="text-right text-xs tabular-nums">
              <span style={{ color: WEAK }}>あやしい {counts.weak}</span>
              <span className="text-border2"> · </span>
              <span className="text-muted2">未学習 {counts.new}</span>
            </div>
          </div>
          {/* 細い3分割バー */}
          <div className="mt-3 flex h-1 overflow-hidden rounded-full bg-card2">
            <div
              style={{ width: `${pct(counts.mastered)}%`, background: MASTERED }}
              className="h-full transition-[width] duration-500 motion-reduce:transition-none"
            />
            <div
              style={{ width: `${pct(counts.weak)}%`, background: WEAK }}
              className="h-full transition-[width] duration-500 motion-reduce:transition-none"
            />
          </div>
          {studied === 0 && (
            <p className="mt-2 text-xs text-muted2">
              カードをめくって「覚えていた / あやしい」で答えると、ここに定着が積み上がります
            </p>
          )}
        </div>

        {/* 出す範囲 */}
        <div className="mb-6">
          <p className={`mb-3 ${lbl}`}>出す範囲</p>
          <div className="flex overflow-hidden rounded-xl border border-border">
            {(
              [
                ["all", "全部", counts.total],
                ["weak", "苦手", counts.weak],
                ["new", "未学習", counts.new],
              ] as const
            ).map(([key, label, n], i) => {
              const on = scope === key;
              const disabled = n === 0 && key !== "all";
              const accent =
                key === "weak" ? WEAK : key === "new" ? "var(--muted)" : "var(--primary2)";
              return (
                <button
                  key={key}
                  onClick={() => !disabled && setScope(key)}
                  disabled={disabled}
                  className="flex-1 py-2.5 text-sm transition disabled:opacity-40"
                  style={{
                    borderRight: i < 2 ? "1px solid var(--border)" : "none",
                    background: on ? "var(--primary-soft)" : "transparent",
                    color: on ? accent : "var(--muted)",
                  }}
                >
                  {label}
                  <span className="ml-1 text-xs opacity-60 tabular-nums">
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 分野 */}
        <div className="mb-6">
          <p className={`mb-3 ${lbl}`}>分野</p>
          <div className="flex flex-wrap gap-1.5">
            <FilterChip
              label="すべて"
              color="var(--muted)"
              count={deck.cards.length}
              active={selCat === null}
              onClick={() => setSelCat(null)}
            />
            {cats.map((cat) => (
              <FilterChip
                key={cat}
                label={cat}
                color={categoryColor(cat)}
                count={catCount(cat)}
                active={selCat === cat}
                onClick={() => setSelCat(cat)}
              />
            ))}
          </div>
        </div>

        {/* 枚数 */}
        <div className="mb-8">
          <p className={`mb-3 ${lbl}`}>枚数</p>
          <div className="flex overflow-hidden rounded-xl border border-border">
            {[10, 20, 40, 0].map((n, i) => {
              const on = count === n;
              return (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className="flex-1 py-2.5 text-sm transition"
                  style={{
                    borderRight: i < 3 ? "1px solid var(--border)" : "none",
                    background: on ? "var(--primary-soft)" : "transparent",
                    color: on ? "var(--primary2)" : "var(--muted)",
                  }}
                >
                  {n === 0 ? "全部" : n}
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => onStart(pool, count, counts.mastered)}
          disabled={pool.length === 0}
          className="w-full rounded-xl bg-primary py-4 text-sm font-semibold text-accent-ink transition hover:bg-primary2 disabled:bg-card2 disabled:text-muted2"
        >
          {pool.length === 0
            ? scope === "weak"
              ? "苦手な語はありません"
              : "出せる語がありません"
            : `はじめる — ${scopeLabel} ${startN} 枚`}
        </button>
        <p className="mt-2.5 text-center text-xs text-muted2">
          用語を見て意味を思い出す → タップで答え合わせ
        </p>
      </div>
    </div>
  );
}
