// src/components/ui/Button.tsx
import React from "react";

type Variant = "primary" | "outline" | "danger";
type Size = "sm" | "md";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leftIcon?: React.ReactNode;
  isLoading?: boolean;
}

/* PRIMARY kutoka CSS var ili theme ya tenant ipite */
function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const PRIMARY = cssVar("--color-primary", "#4f46e5");

const base =
  "inline-flex items-center gap-1 rounded px-3 py-2 text-sm font-medium transition " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 " +
  "disabled:opacity-50 disabled:pointer-events-none";

const sizes: Record<Size, string> = {
  sm: "h-8",
  md: "h-10"
};

function styles(variant: Variant): { className: string; style?: React.CSSProperties } {
  if (variant === "primary") {
    return { className: "text-white", style: { background: PRIMARY, borderColor: PRIMARY } };
  }
  if (variant === "outline") {
    return {
      className:
        "border bg-transparent text-gray-900 dark:text-gray-100 " +
        "hover:bg-black/5 dark:hover:bg-white/10",
      style: { borderColor: PRIMARY, color: PRIMARY }
    };
  }
  // danger
  return { className: "text-white", style: { background: "#dc2626", borderColor: "#dc2626" } };
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  leftIcon,
  isLoading,
  className = "",
  style,
  children,
  type,
  ...rest
}) => {
  const s = styles(variant);
  return (
    <button
      type={type ?? "button"}
      className={`${base} ${sizes[size]} ${s.className} ${className}`}
      style={{ ...s.style, ...style }}
      {...rest}
    >
      {leftIcon}
      {isLoading ? <span>Loading…</span> : children}
    </button>
  );
};
