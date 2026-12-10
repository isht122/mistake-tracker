"use client";

import type { ReactNode } from "react";
import { BookOpen, CalendarCheck, Smartphone, Zap } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function AuthSplitShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-app md:grid md:grid-cols-12">
      <div className="absolute top-3 right-3 z-20 md:top-5 md:right-6">
        <ThemeToggle className="border border-line bg-surface shadow-card md:border-transparent md:bg-transparent md:shadow-none" />
      </div>
      {/* Desktop/Tablet (768px+) Left Brand Panel */}
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand-panel to-brand-panel-end p-8 text-white md:col-span-5 md:flex lg:p-12">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span className="text-xl font-bold tracking-tight">
            Mistake Tracker
          </span>
        </div>

        <div className="my-auto py-8">
          <h1 className="text-3xl font-bold leading-tight tracking-tight lg:text-4xl">
            Learn from every mistake.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/90">
            Write it down in seconds. Review it at the right time. Watch your
            weak spots disappear.
          </p>

          <ul className="mt-8 space-y-4">
            <li className="flex items-center gap-3 text-sm font-medium text-white">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/15">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Quick to add</span>
            </li>
            <li className="flex items-center gap-3 text-sm font-medium text-white">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/15">
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>A review plan that fits you</span>
            </li>
            <li className="flex items-center gap-3 text-sm font-medium text-white">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/15">
                <Smartphone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Works on phone, tablet and laptop</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-white/80">
          Built for focused student revision.
        </p>
      </aside>

      {/* Phone (< 768px) Compact Brand Header */}
      <header className="flex min-h-[120px] flex-col justify-center bg-gradient-to-br from-brand-panel to-brand-panel-end px-4 pt-5 pb-10 text-white md:hidden">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">
            Mistake Tracker
          </span>
        </div>
        <p className="mt-1.5 text-sm text-white/90">
          Learn from every mistake.
        </p>
      </header>

      {/* Form Container */}
      <main className="-mt-5 flex flex-1 items-start justify-center px-4 pb-8 md:col-span-7 md:mt-0 md:items-center md:p-6 lg:p-10">
        <div className="w-full max-w-[440px] rounded-[16px] border border-line bg-surface p-6 shadow-card">
          {children}
        </div>
      </main>
    </div>
  );
}
