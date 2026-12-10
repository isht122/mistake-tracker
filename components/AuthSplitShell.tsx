"use client";

import type { ReactNode } from "react";
import {
  BookOpen,
  CalendarCheck,
  Smartphone,
  Zap,
} from "lucide-react";

export default function AuthSplitShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#F8F7FF] md:grid md:grid-cols-12">
      {/* Desktop/Tablet (768px+) Left Brand Panel */}
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-[#4338CA] to-[#4F46E5] p-8 text-[#FFFFFF] md:col-span-5 md:flex lg:p-12">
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
          <p className="mt-4 text-base leading-relaxed text-[#EEF2FF]">
            Write it down in seconds. Review it at the right time. Watch your
            weak spots disappear.
          </p>

          <ul className="mt-8 space-y-4">
            <li className="flex items-center gap-3 text-sm font-medium text-[#FFFFFF]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FFFFFF]/15">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Quick to add</span>
            </li>
            <li className="flex items-center gap-3 text-sm font-medium text-[#FFFFFF]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FFFFFF]/15">
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>A review plan that fits you</span>
            </li>
            <li className="flex items-center gap-3 text-sm font-medium text-[#FFFFFF]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FFFFFF]/15">
                <Smartphone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Works on phone, tablet and laptop</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#EEF2FF]/80">
          Built for focused student revision.
        </p>
      </aside>

      {/* Phone (< 768px) Compact Brand Header */}
      <header className="flex min-h-[120px] flex-col justify-center bg-gradient-to-br from-[#4338CA] to-[#4F46E5] px-4 pt-5 pb-10 text-[#FFFFFF] md:hidden">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">
            Mistake Tracker
          </span>
        </div>
        <p className="mt-1.5 text-sm text-[#EEF2FF]">
          Learn from every mistake.
        </p>
      </header>

      {/* Form Container */}
      <main className="-mt-5 flex flex-1 items-start justify-center px-4 pb-8 md:col-span-7 md:mt-0 md:items-center md:p-6 lg:p-10">
        <div className="w-full max-w-[440px] rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(30,27,75,0.05)]">
          {children}
        </div>
      </main>
    </div>
  );
}
