"use client";
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  CheckCircleIcon,
  AlertIcon,
  InfoIcon,
  BoltIcon,
  CloseIcon,
} from "@/icons";

type ToastType = "success" | "error" | "info" | "warning" | "loading";

interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastCtx {
  toast: (t: Omit<Toast, "id">) => number;
  success: (title: string, message?: string) => number;
  error: (title: string, message?: string) => number;
  info: (title: string, message?: string) => number;
  warning: (title: string, message?: string) => number;
  loading: (title: string, message?: string) => number;
  dismiss: (id: number) => void;
  update: (id: number, patch: Partial<Omit<Toast, "id">>) => void;
}

const ToastContext = createContext<ToastCtx | undefined>(undefined);

const iconFor = (t: ToastType) => {
  const cls = "size-5 shrink-0";
  if (t === "success")
    return <CheckCircleIcon className={`${cls} text-success-500`} />;
  if (t === "error") return <AlertIcon className={`${cls} text-error-500`} />;
  if (t === "warning") return <BoltIcon className={`${cls} text-warning-500`} />;
  if (t === "loading")
    return (
      <svg
        className={`${cls} animate-spin text-brand-500`}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
          className="opacity-25"
        />
        <path
          d="M22 12a10 10 0 0 1-10 10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  return <InfoIcon className={`${cls} text-brand-500`} />;
};

const accentFor = (t: ToastType) =>
  t === "success"
    ? "border-l-success-500"
    : t === "error"
    ? "border-l-error-500"
    : t === "warning"
    ? "border-l-warning-500"
    : t === "loading"
    ? "border-l-brand-500"
    : "border-l-brand-500";

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((list) => [...list, { ...t, id }]);
      if (t.type !== "loading") {
        setTimeout(() => {
          setToasts((list) => list.filter((x) => x.id !== id));
        }, 3500);
      }
      return id;
    },
    []
  );

  const update = useCallback(
    (id: number, patch: Partial<Omit<Toast, "id">>) => {
      setToasts((list) =>
        list.map((x) => (x.id === id ? { ...x, ...patch } : x))
      );
      if (patch.type && patch.type !== "loading") {
        setTimeout(() => {
          setToasts((list) => list.filter((x) => x.id !== id));
        }, 3500);
      }
    },
    []
  );

  const api: ToastCtx = {
    toast,
    dismiss,
    update,
    success: (title, message) => toast({ type: "success", title, message }),
    error: (title, message) => toast({ type: "error", title, message }),
    info: (title, message) => toast({ type: "info", title, message }),
    warning: (title, message) => toast({ type: "warning", title, message }),
    loading: (title, message) => toast({ type: "loading", title, message }),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100000] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border border-gray-200 border-l-4 bg-white p-3.5 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900 ${accentFor(
              t.type
            )} animate-in slide-in-from-right`}
          >
            {iconFor(t.type)}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                {t.title}
              </p>
              {t.message && (
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {t.message}
                </p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const c = useContext(ToastContext);
  if (!c) throw new Error("useToast must be used inside ToastProvider");
  return c;
}
