// src/features/ui/ui-types.ts
export type ToastLevel = "success" | "error" | "info" | "warning";

export type NotifyOptions = {
  id?: string;
  title?: string;
  message?: string;
  level?: ToastLevel;
  durationMs?: number; 
};

export type UIContextType = {
  // Loader
  showLoader: (label?: string) => void;
  hideLoader: () => void;
  withLoader: <T>(fn: () => Promise<T>, label?: string) => Promise<T>;

  // Toasts
  notify: (opts: NotifyOptions) => void;
  dismiss: (id: string) => void;
};
