import type { InputHTMLAttributes, Ref } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "name"> & {
  name: string;
  label: string;
  /** 常時表示する補足（入力条件など） */
  help?: string;
  invalid?: boolean;
  /** エラーメッセージ要素の id。invalid のとき aria-describedby に結ぶ */
  errorId?: string;
  inputRef?: Ref<HTMLInputElement>;
};

export function AuthField({ name, label, help, invalid, errorId, inputRef, className, ...rest }: Props) {
  const helpId = help ? `${name}-help` : undefined;
  const describedBy = [helpId, invalid ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-xs font-bold text-muted">
        {label}
      </label>
      <input
        {...rest}
        ref={inputRef}
        id={name}
        name={name}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-xl border border-border bg-card2 px-3 py-3 text-sm text-fg outline-none focus:border-primary2 ${className ?? ""}`}
      />
      {help && (
        <p id={helpId} className="mt-1 text-xs text-muted">
          {help}
        </p>
      )}
    </div>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white align-[-2px] motion-reduce:animate-none"
    />
  );
}
