import React from "react";
import { Loader2 } from "lucide-react";

export function Card({ className = "", children, accent }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl2 bg-surface border border-border shadow-card ${className}`}
    >
      {accent && (
        <span
          className="absolute left-0 top-0 h-full w-1"
          style={{ backgroundColor: accent }}
        />
      )}
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  loading,
  disabled,
  ...props
}) {
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };
  const variants = {
    primary:
      "bg-focus-500 text-white hover:bg-focus-600 shadow-sm disabled:opacity-60",
    secondary:
      "bg-white text-ink border border-border hover:bg-paper disabled:opacity-60",
    ghost: "text-ink-muted hover:text-ink hover:bg-paper",
    danger: "bg-danger-500 text-white hover:bg-danger-600 disabled:opacity-60",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, children, hint, error, required }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-ink">
          {label}
          {required && <span className="text-danger-500"> *</span>}
        </span>
      )}
      {children}
      {hint && !error && (
        <span className="mt-1 block text-xs text-ink-faint">{hint}</span>
      )}
      {error && (
        <span className="mt-1 block text-xs text-danger-500">{error}</span>
      )}
    </label>
  );
}

const inputBase =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-focus-400 outline-none transition-colors";

export function Input({ className = "", ...props }) {
  return <input className={`${inputBase} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={`${inputBase} min-h-[5.5rem] resize-y ${className}`}
      {...props}
    />
  );
}

export function Select({ children, className = "", ...props }) {
  return (
    <select className={`${inputBase} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Badge({ children, tone = "neutral", className = "" }) {
  const tones = {
    neutral: "bg-paper text-ink-muted border-border",
    success: "bg-success-50 text-success-600 border-success-500/30",
    danger: "bg-danger-50 text-danger-600 border-danger-500/30",
    amber: "bg-amber-50 text-amber-500 border-amber-400/40",
    focus: "bg-focus-50 text-focus-600 border-focus-400/30",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-border bg-white/60 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-focus-50 text-focus-500">
          <Icon size={22} />
        </div>
      )}
      <h3 className="font-display text-lg font-medium text-ink">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-ink-muted">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-ink-muted">
      <Loader2 size={18} className="animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ProgressBar({ value, tone = "focus" }) {
  const tones = {
    focus: "bg-focus-500",
    success: "bg-success-500",
    amber: "bg-amber-400",
  };
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
      <div
        className={`h-full rounded-full ${tones[tone]} transition-all`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
