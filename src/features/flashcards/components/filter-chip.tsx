export function FilterChip({
  label,
  color,
  count,
  active,
  onClick,
}: {
  label: string;
  color: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
      style={{
        borderColor: active ? color : "var(--border)",
        color: active ? color : "var(--muted)",
        background: active ? color + "1a" : "transparent",
      }}
    >
      {label}
      <span className="ml-1.5 opacity-50 tabular-nums">{count}</span>
    </button>
  );
}
