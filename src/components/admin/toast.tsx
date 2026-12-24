"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ToastTone = "success" | "error" | "info" | "warning";
export type Toast = { id: number; tone: ToastTone; title: string; body?: string; href?: string; hrefLabel?: string };

/**
 * A tiny toast store.
 *
 * Anything in the admin can announce a result without threading props through
 * the tree — call `toast.success("Saved")` from anywhere, including inside an
 * effect that watches a server action's result.
 */
type Listener = (toast: Toast) => void;
const listeners = new Set<Listener>();
let nextId = 1;

function push(tone: ToastTone, title: string, options?: { body?: string; href?: string; hrefLabel?: string }) {
  const item: Toast = { id: nextId++, tone, title, ...options };
  listeners.forEach((listener) => listener(item));
}

export const toast = {
  success: (title: string, options?: { body?: string; href?: string; hrefLabel?: string }) => push("success", title, options),
  error: (title: string, options?: { body?: string; href?: string; hrefLabel?: string }) => push("error", title, options),
  info: (title: string, options?: { body?: string; href?: string; hrefLabel?: string }) => push("info", title, options),
  warning: (title: string, options?: { body?: string; href?: string; hrefLabel?: string }) => push("warning", title, options),
};

const ICONS: Record<ToastTone, React.ReactNode> = {
  success: <path d="M5 13l4 4L19 7" />,
  error: <path d="M6 6l12 12M18 6L6 18" />,
  info: <path d="M12 16v-5m0-3h.01" />,
  warning: <path d="M12 9v4m0 3h.01M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />,
};

/** Renders the toast stack. Mounted once by the admin shell. */
export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  useEffect(() => {
    const listener: Listener = (item) => {
      setItems((prev) => [...prev.slice(-3), item]);
      const timeout = item.tone === "error" ? 9000 : 5000;
      timers.current.set(
        item.id,
        setTimeout(() => dismiss(item.id), timeout),
      );
    };
    listeners.add(listener);
    const map = timers.current;
    return () => {
      listeners.delete(listener);
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, [dismiss]);

  if (items.length === 0) return null;

  return (
    <div className="wp-toaster" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={`wp-toast wp-toast-${item.tone}`}>
          <span className="wp-toast-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              {ICONS[item.tone]}
            </svg>
          </span>
          <div className="wp-toast-body">
            <strong>{item.title}</strong>
            {item.body ? <p>{item.body}</p> : null}
            {item.href ? (
              <a href={item.href} className="wp-toast-link">
                {item.hrefLabel ?? "Open"}
              </a>
            ) : null}
          </div>
          <button type="button" className="wp-toast-close" aria-label="Dismiss" onClick={() => dismiss(item.id)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

/** Announces the result of a server action as a toast as well as inline. */
export function useToastOnState(state: { success?: string; error?: string }, title?: string) {
  const seen = useRef("");
  useEffect(() => {
    const key = `${state.success ?? ""}|${state.error ?? ""}`;
    if (key === "|" || key === seen.current) return;
    seen.current = key;
    if (state.error) toast.error(title ?? "Something went wrong", { body: state.error });
    else if (state.success) toast.success(title ?? "Saved", { body: state.success });
  }, [state, title]);
}
