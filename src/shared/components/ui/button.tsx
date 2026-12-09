import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

type Variant = "primary" | "ghost";
type Size = "md" | "sm";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

/** 主操作は画面に1つだけ。副操作は ghost。最小タップ領域 44px（sm は 36px で密な列向け）。 */
export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        variant === "primary" ? "btn-primary" : "btn-ghost",
        size === "sm" && "btn-sm",
        className
      )}
      {...rest}
    />
  );
}
