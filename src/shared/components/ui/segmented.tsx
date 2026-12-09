"use client";

import { cn } from "@/shared/lib/utils";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
};

/** 排他の選択肢（旧 pill-row / pill-select / filter-chip の置き換え先）。 */
export function Segmented<T extends string>({ options, value, onChange, label, className }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex overflow-hidden rounded-lg border border-border", className)}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-11 flex-1 border-r border-border px-3 text-sm last:border-r-0",
            o.value === value ? "bg-card text-fg" : "text-muted hover:text-fg"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
