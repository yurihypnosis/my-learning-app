"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
};

/**
 * 標準の dialog 要素を showModal で開く。フォーカストラップ・Esc・
 * 閉じたときのフォーカス復帰はブラウザが行う。
 */
export function Dialog({ open, onClose, label, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto max-h-[88vh] w-[min(760px,92vw)] overflow-auto rounded-xl border border-border2 bg-card p-6 text-fg backdrop:bg-black/80",
        className
      )}
    >
      {open && children}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:text-fg"
        aria-label="閉じる"
      >
        <span aria-hidden>✕</span>
      </button>
    </dialog>
  );
}
