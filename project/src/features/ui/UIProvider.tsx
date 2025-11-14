import React from "react";
import { createPortal } from "react-dom";
import { UIContext } from "./ui-context";
import type { NotifyOptions, ToastLevel, UIContextType } from "./ui-types";

// ===== Helper: color from CSS variable =====
function cssVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

// ===== Spinner (segmented, uses primary color) =====
function SegmentedSpinner({ size = 64, color }: { size?: number; color?: string }) {
  const c = color || cssVar("--color-primary", "#4f46e5");
  const style: React.CSSProperties = {
    width: size,
    height: size,
    background: `repeating-conic-gradient(from 0deg, ${c} 0 12deg, ${c}AA 12deg 18deg, #0000 18deg 30deg)`,
    WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 8px))",
    mask: "radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 8px))",
  };
  return <div className="animate-spin rounded-full" style={style} aria-label="Loading" />;
}

// ===== Toast card =====
function ToastCard({
  id, title, message, level, onClose,
}: {
  id: string;
  title?: string;
  message?: string;
  level: ToastLevel;
  onClose: (id: string) => void;
}) {
  const palette: Record<ToastLevel, string> = {
    success: "bg-green-600",
    error: "bg-red-600",
    info: "bg-[var(--color-primary)]",
    warning: "bg-amber-500",
  };
  const accent = palette[level] || palette.info;

  return (
    <div
      role="status"
      className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-[#0f1115]/90 shadow-lg backdrop-blur"
    >
      <div className={`${accent} absolute inset-y-0 left-0 w-1`} />
      <div className="p-3 pl-4 pr-10">
        {title && <div className="text-sm font-semibold mb-0.5">{title}</div>}
        {message && <div className="text-xs text-gray-600 dark:text-gray-300">{message}</div>}
      </div>
      <button
        onClick={() => onClose(id)}
        className="absolute right-2 top-2 rounded p-1 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

// ===== Provider (manual-only overlay; re-entrant + failsafe) =====
export default function UIProvider({ children }: { children: React.ReactNode }) {
  // Re-entrant counter + label
  const counterRef = React.useRef(0);
  const [visible, setVisible] = React.useState(false);
  const [label, setLabel] = React.useState<string | undefined>(undefined);
  const failsafeRef = React.useRef<number | null>(null);

  // Toasts
  type Toast = Required<Pick<NotifyOptions, "id" | "level">> & Omit<NotifyOptions, "id" | "level">;
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const startFailsafe = React.useCallback((ms = 12000) => {
    if (failsafeRef.current) window.clearTimeout(failsafeRef.current);
    failsafeRef.current = window.setTimeout(() => {
      // Auto-close if something got stuck
      counterRef.current = 0;
      setVisible(false);
      setLabel(undefined);
    }, ms);
  }, []);

  const stopFailsafe = React.useCallback(() => {
    if (failsafeRef.current) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  }, []);

  const showLoader = React.useCallback((lbl?: string) => {
    counterRef.current += 1;
    if (lbl) setLabel(lbl);
    setVisible(true);
    startFailsafe(); // zuia “stuck forever”
  }, [startFailsafe]);

  const hideLoader = React.useCallback(() => {
    counterRef.current = Math.max(0, counterRef.current - 1);
    if (counterRef.current === 0) {
      setVisible(false);
      setLabel(undefined);
      stopFailsafe();
    }
  }, [stopFailsafe]);

  const withLoader = React.useCallback(
    async <T,>(fn: () => Promise<T>, lbl?: string) => {
      showLoader(lbl);
      try {
        return await fn();
      } finally {
        hideLoader();
      }
    },
    [showLoader, hideLoader]
  );

  const notify = React.useCallback((opts: NotifyOptions) => {
    const id = opts.id || crypto.randomUUID();
    const level: ToastLevel = opts.level || "info";
    const duration = opts.durationMs ?? (level === "error" ? 6000 : 3500);
    setToasts((t) => [...t, { id, level, title: opts.title, message: opts.message, durationMs: duration }]);
    if (duration > 0) {
      window.setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, duration);
    }
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const ctxValue = React.useMemo<UIContextType>(
    () => ({ showLoader, hideLoader, withLoader, notify, dismiss }),
    [showLoader, hideLoader, withLoader, notify, dismiss]
  );

  // Clean up failsafe on unmount
  React.useEffect(() => () => stopFailsafe(), [stopFailsafe]);

  return (
    <UIContext.Provider value={ctxValue}>
      {children}

      {/* Global overlay + spinner (manual-only) */}
      {createPortal(
        visible ? (
          <div
            role="alert"
            aria-busy="true"
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/30 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-3 text-white">
              <SegmentedSpinner size={72} />
              {label && <div className="text-xs sm:text-sm">{label}</div>}
            </div>
          </div>
        ) : null,
        document.body
      )}

      {/* Global toasts (top-right) */}
      {createPortal(
        <div className="fixed right-3 top-3 z-[1001] flex w-[min(92vw,380px)] flex-col gap-2">
          {toasts.map((t) => (
            <ToastCard
              key={t.id}
              id={t.id}
              title={t.title}
              message={t.message}
              level={t.level}
              onClose={dismiss}
            />
          ))}
        </div>,
        document.body
      )}
    </UIContext.Provider>
  );
}
