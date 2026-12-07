import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, variant = "success") => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const toast = {
    success: (msg) => push(msg, "success"),
    error: (msg) => push(msg, "error"),
    info: (msg) => push(msg, "info"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[min(92vw,22rem)]">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-xl2 border px-4 py-3 shadow-pop bg-surface animate-[fadein_.15s_ease-out] ${
              t.variant === "error"
                ? "border-danger-500/30"
                : t.variant === "info"
                ? "border-focus-400/30"
                : "border-success-500/30"
            }`}
          >
            {t.variant === "error" ? (
              <XCircle size={18} className="mt-0.5 shrink-0 text-danger-500" />
            ) : t.variant === "info" ? (
              <Info size={18} className="mt-0.5 shrink-0 text-focus-500" />
            ) : (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success-500" />
            )}
            <p className="text-sm text-ink leading-snug flex-1">{t.message}</p>
            <button
              onClick={() => remove(t.id)}
              aria-label="Dismiss notification"
              className="text-ink-faint hover:text-ink-muted"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
