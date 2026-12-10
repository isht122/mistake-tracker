"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  FolderOpen,
  Home,
  LogOut,
  PlusCircle,
  RotateCcw,
  User,
} from "lucide-react";
import AccountDialog from "@/components/AccountDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/lib/AuthContext";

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
  { id: "subjects", label: "Subjects", href: "/subjects", icon: FolderOpen },
  { id: "progress", label: "Progress", href: "/progress", icon: BarChart3 },
];

interface AppShellProps {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  customHeader?: ReactNode;
  children: ReactNode;
}

export default function AppShell({
  title,
  subtitle,
  headerAction,
  customHeader,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [todayLabel, setTodayLabel] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileAvatarButtonRef = useRef<HTMLButtonElement>(null);

  const email = user?.email ?? "";
  const avatarLetter = (email.trim()[0] ?? "U").toUpperCase();

  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="flex min-h-dvh w-full bg-app">
      {/* Tablet (72px icon-only) & Laptop (240px full) left sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden border-r border-line bg-surface sm:fixed sm:inset-y-0 sm:left-0 sm:z-30 sm:flex sm:w-[72px] sm:flex-col sm:px-2.5 sm:py-5 lg:w-[240px] lg:px-4"
      >
        <div className="flex h-10 items-center justify-center gap-2.5 px-2 lg:justify-start">
          <BookOpen
            className="h-5 w-5 shrink-0 text-brand-text"
            aria-hidden="true"
          />
          <span className="hidden text-lg font-bold tracking-tight text-ink lg:inline">
            Mistake Tracker
          </span>
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = Boolean(
              item.href &&
                (item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`)),
            );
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
                      ? "bg-brand-tint text-brand-text"
                      : "text-ink hover:bg-app"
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
                className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center rounded-[12px] px-2 text-sm font-medium text-muted/70 lg:justify-between lg:px-3"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">{item.label}</span>
                </span>

                <span className="hidden rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted lg:inline">
                  Soon
                </span>
              </button>
            );
          })}
        </nav>

        {/* Account block at bottom of sidebar */}
        <div className="mt-auto flex flex-col items-center gap-3 border-t border-line pt-4 lg:items-stretch">
          <div className="flex flex-col-reverse items-center gap-3 lg:flex-row lg:items-center lg:gap-1.5">
            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              title="Account"
              aria-label="Account"
              className="flex min-h-[44px] w-[44px] cursor-pointer items-center justify-center gap-2.5 rounded-[12px] text-left transition-colors hover:bg-app focus-visible:outline-2 focus-visible:outline-brand-text lg:min-w-0 lg:flex-1 lg:justify-start lg:px-2"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand-text">
                {avatarLetter}
              </span>
              <span className="hidden min-w-0 truncate text-sm font-medium text-ink lg:inline">
                {email}
              </span>
            </button>

            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            title="Log out"
            aria-label="Log out"
            className="flex h-[44px] w-[44px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface text-sm font-medium text-ink transition-colors hover:border-brand-text/40 hover:bg-app lg:w-full lg:px-3"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main working area */}
      <div className="flex min-h-dvh w-full min-w-0 flex-1 flex-col sm:pl-[72px] lg:pl-[240px]">
        {/* Phone (< 640px) sticky 56px top bar */}
        <div
          ref={mobileMenuRef}
          className="sticky top-0 z-30 flex h-[56px] w-full items-center justify-between border-b border-line bg-surface px-4 sm:hidden"
        >
          <div className="flex min-w-0 items-center gap-2">
            <BookOpen
              className="h-5 w-5 shrink-0 text-brand-text"
              aria-hidden="true"
            />
            <span className="truncate text-base font-bold tracking-tight text-ink">
              Mistake Tracker
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <button
              ref={mobileAvatarButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Account menu"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand-text">
                {avatarLetter}
              </span>
            </button>
          </div>

          {isMobileMenuOpen && (
            <div className="absolute top-[60px] right-4 z-40 w-64 rounded-[16px] border border-line bg-surface p-4 shadow-card">
              <p className="truncate text-sm font-medium text-ink">{email}</p>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAccountOpen(true);
                }}
                className="mt-3 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface text-sm font-medium text-ink hover:border-brand-text/40"
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Account</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  void signOut();
                }}
                className="mt-2 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface text-sm font-medium text-ink hover:border-brand-text/40"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>

        <main className="w-full flex-1 p-4 pb-[180px] sm:p-6 lg:p-8">
          <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              {customHeader ?? (
                <>
                  <h1 className="text-2xl font-bold tracking-tight text-ink">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-1 text-sm text-muted">{subtitle}</p>
                  )}
                </>
              )}
            </div>

            <div className="hidden sm:flex sm:shrink-0 sm:items-center sm:gap-4">
              {todayLabel && (
                <p className="text-sm font-medium text-muted">{todayLabel}</p>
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
        className="fixed inset-x-0 bottom-0 z-30 grid h-[64px] w-full grid-cols-5 border-t border-line bg-surface sm:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(
            item.href &&
              (item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)),
          );

          if (item.href && !item.disabled) {
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-full w-full flex-col items-center justify-center gap-1 px-1 ${
                  isActive ? "text-brand-text" : "text-ink"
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
              className="flex h-full w-full cursor-not-allowed flex-col items-center justify-center gap-1 px-1 text-muted/60"
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate text-[10px] font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <AccountDialog
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        fallbackFocusRef={mobileAvatarButtonRef}
      />
    </div>
  );
}
