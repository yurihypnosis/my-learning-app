import { cn } from "@/shared/lib/utils";

type Tone = "ok" | "warn" | "bad" | "neutral";

const TONE: Record<Tone, { cls: string; mark: string }> = {
  ok: { cls: "text-green", mark: "✓" },
  warn: { cls: "text-amber", mark: "!" },
  bad: { cls: "text-red", mark: "✗" },
  neutral: { cls: "text-muted", mark: "・" },
};

/** 状態は色だけでなく、記号と文字でも示す。 */
export function StatusMark({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  const t = TONE[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs", t.cls, className)}>
      <span aria-hidden>{t.mark}</span>
      {children}
    </span>
  );
}
