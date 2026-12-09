import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/** 罫線1本で区切る一覧。カードで囲わずに並べる用。 */
export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col", className)}>{children}</div>;
}

type RowProps = {
  title: ReactNode;
  value?: ReactNode;
  status?: ReactNode;
  className?: string;
};

export function ListRow({ title, value, status, className }: RowProps) {
  return (
    <div
      className={cn(
        "flex min-h-12 items-center justify-between gap-3 border-t border-border py-3 text-sm last:border-b",
        className
      )}
    >
      <span className="min-w-0 flex-1">{title}</span>
      {value != null && <span className="tabular-nums text-muted">{value}</span>}
      {status != null && <span className="text-xs">{status}</span>}
    </div>
  );
}
