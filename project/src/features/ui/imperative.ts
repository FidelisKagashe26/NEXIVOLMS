// src/features/ui/imperative.ts
import type { NotifyOptions } from "./ui-types";

type Delegates = {
  showLoader?: (label?: string) => void;
  hideLoader?: () => void;
  withLoader?: <T>(fn: () => Promise<T>, label?: string) => Promise<T>;
  notify?: (opts: NotifyOptions) => void;
};

let delegates: Delegates = {};

export function attachUIDelegates(d: Delegates) {
  delegates = d;
}

export function uiShowLoader(label?: string) {
  delegates.showLoader?.(label);
}
export function uiHideLoader() {
  delegates.hideLoader?.();
}
export async function uiWithLoader<T>(fn: () => Promise<T>, label?: string) {
  if (delegates.withLoader) return delegates.withLoader(fn, label);
  return await fn();
}
export function uiNotify(opts: NotifyOptions) {
  delegates.notify?.(opts);
}
