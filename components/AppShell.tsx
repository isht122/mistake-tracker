"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  FolderOpen,
  Home,
  PlusCircle,
  RotateCcw,
} from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "add-mistake", label: "Add Mistake", href: "/add", icon: PlusCircle },
  { id: "review", label: "Review", href: "/review", icon: RotateCcw },
  { id: "subjects", label: "Subjects", icon: FolderOpen, disabled: true },
  { id: "progress", label: "Progress", icon: BarChart3, disabled: true },
];

interface AppShellProps {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

export default function AppShell({
  title,
  subtitle,
  headerAction,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date()),
    );
  }, []);

  return (
    <div className="flex min-h-dvh w-full bg-[#F8F7FF]">
      {/* Tablet (72px icon-only) & Laptop (240px full) left sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden border-r border-[#E5E7EB] bg-[#FFFFFF] sm:fixed sm:inset-y-0 sm:left-0 sm:z-30 sm:flex sm:w-[72px] sm:flex-col sm:px-2.5 sm:py-5 lg:w-[240px] lg:px-4"
      >
        <div className="flex h-10 items-center justify-center gap-2.5 px-2 lg:justify-start">
          <BookOpen
            className="h-5 w-5 shrink-0 text-[#4338CA]"
            aria-hidden="true"
          />
          <span className="hidden text-lg font-bold tracking-tight text-[#1E1B4B] lg:inline">
            Mistake Tracker
          </span>
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = Boolean(item.href && pathname === item.href);
            const tooltip = item.disabled
              ? `${item.label} (Soon)`
              : item.label;

            if (item.href && !item.disabled) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={tooltip}
                  className={`flex min-h-[48px] w-full items-center justify-center rounded-[12px] px-2 text-sm font-medium transition-colors lg:justify-between lg:px-3 ${
                    isActive
                      ? "bg-[#EEF2FF] text-[#4338CA]"
                      : "text-[#1E1B4B] hover:bg-[#F8F7FF]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </span>
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled
                title={tooltip}
                className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center rounded-[12px] px-2 text-sm font-medium text-[#6B7280]/70 lg:justify-between lg:px-3"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">{item.label}</span>
                </span>

                <span className="hidden rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280] lg:inline">
                  Soon
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main working area */}
      <div className="min-h-dvh w-full min-w-0 flex-1 sm:pl-[72px] lg:pl-[240px]">
        <main className="w-full p-4 pb-[180px] sm:p-6 lg:p-8">
          <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1E1B4B]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#6B7280]">{subtitle}</p>
              )}
            </div>

            <div className="hidden sm:flex sm:shrink-0 sm:items-center sm:gap-4">
              {todayLabel && (
                <p className="text-sm font-medium text-[#6B7280]">
                  {todayLabel}
                </p>
              )}
              {headerAction}
            </div>
          </header>

          {children}
        </main>
      </div>

      {/* Phone (< 640px) fixed bottom bar */}
      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-[64px] w-full grid-cols-5 border-t border-[#E5E7EB] bg-[#FFFFFF] sm:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.href && pathname === item.href);

          if (item.href && !item.disabled) {
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-full w-full flex-col items-center justify-center gap-1 px-1 ${
                  isActive ? "text-[#4338CA]" : "text-[#1E1B4B]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate text-[10px] font-medium leading-none">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              disabled
              className="flex h-full w-full cursor-not-allowed flex-col items-center justify-center gap-1 px-1 text-[#6B7280]/60"
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate text-[10px] font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
