import React from "react";
import { GraduationCap } from "lucide-react";

export default function AuthShell({ eyebrow, title, blurb, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink px-12 py-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <GraduationCap size={22} className="text-amber-400" />
          <span className="font-display text-lg font-semibold">
            Study Tracker
          </span>
        </div>

        <div className="max-w-md">
          <p className="mb-3 text-sm font-medium text-amber-400">{eyebrow}</p>
          <h1 className="font-display text-4xl font-semibold leading-tight">
            {title}
          </h1>
          <p className="mt-4 text-white/70">{blurb}</p>
        </div>

        <p className="text-xs text-white/40">
          Subjects, goals, tasks, and sessions — all in one place.
        </p>

        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-focus-500/30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl"
        />
      </div>

      <div className="flex items-center justify-center bg-paper px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <GraduationCap size={22} className="text-focus-500" />
            <span className="font-display text-lg font-semibold text-ink">
              Study Tracker
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
