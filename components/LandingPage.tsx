"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  FolderOpen,
  GraduationCap,
  Library,
  ListChecks,
  PenLine,
  RotateCcw,
  SunMoon,
  Target,
  Zap,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Write a mistake in seconds.",
    description: "Pick the subject and note what went wrong.",
    icon: PenLine,
  },
  {
    step: "2",
    title: "Choose a review plan.",
    description: "Pick how often you want to see it again.",
    icon: CalendarCheck,
  },
  {
    step: "3",
    title: "See what is due today.",
    description: "Open the app and see what needs your attention.",
    icon: ListChecks,
  },
  {
    step: "4",
    title: 'Mark "Got it" or "Still confused".',
    description: "Easy ones move out. Tricky ones come back tomorrow.",
    icon: RotateCcw,
  },
];

const FEATURES = [
  {
    title: "Quick add form",
    description: "Save a mistake fast before you forget what happened.",
    icon: Zap,
  },
  {
    title: "Photo of the mistake",
    description: "Add a picture of the question instead of typing it all out.",
    icon: Camera,
  },
  {
    title: "Your own subjects",
    description: "Start with a preset or create your own subjects and colours.",
    icon: FolderOpen,
  },
  {
    title: "Review reminders",
    description: "Your Home screen lines up everything due today.",
    icon: CalendarCheck,
  },
  {
    title: "Progress page",
    description: "See which subjects need work and why mistakes happen.",
    icon: BarChart3,
  },
  {
    title: "Light and dark mode",
    description: "Comfortable to read in bright daylight or late at night.",
    icon: SunMoon,
  },
];

const AUDIENCES = [
  {
    title: "School students",
    description: "Fix silly errors and weak topics before class tests and finals.",
    icon: GraduationCap,
  },
  {
    title: "College students",
    description: "Keep tough problems from every course in one clean place.",
    icon: Library,
  },
  {
    title: "Job and competition aspirants",
    description: "Turn mock-test mistakes into points on exam day.",
    icon: Target,
  },
];

export default function LandingPage() {
  const shouldReduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const sectionFade = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.3, ease: "easeOut" as const },
      };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-app text-ink">
      {/* 1. Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-xs">
        <div className="mx-auto flex h-[64px] w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <BookOpen
              className="h-5 w-5 shrink-0 text-brand-text"
              aria-hidden="true"
            />
            <span className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">
              Mistake Tracker
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-20 lg:pb-20">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12"
          >
            <div className="min-w-0">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
                Write your mistakes. Review them on time. Never repeat them.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Takes a few seconds to add. Reminds you when to review.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/login?mode=signup"
                  className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-[12px] bg-brand px-7 text-base font-semibold text-white shadow-card transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:w-auto"
                >
                  <span>Sign up free</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Clean icon-based preview card */}
            <div
              aria-hidden="true"
              className="rounded-[16px] border border-line bg-surface p-5 shadow-card sm:p-6"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-[12px] border border-line bg-app p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-tint text-brand-text">
                    <PenLine className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      1. Save the mistake
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Add a note, photo, or reason in seconds.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-[12px] border border-line bg-app p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-warn-tint text-warn-ink">
                    <CalendarCheck className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      2. Come back on time
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Review every 1, 2, 3, or 7 days on your plan.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-[12px] border border-line bg-app p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-success-tint text-success-text">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      3. Master it for good
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Quiz yourself with flashcards until it sticks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 3. How it works */}
        <motion.section
          {...sectionFade}
          className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How it works
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col rounded-[16px] border border-line bg-surface p-5 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-tint text-brand-text">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-muted">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* 4. What you get */}
        <motion.section
          {...sectionFade}
          className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            What you get
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex flex-col rounded-[16px] border border-line bg-surface p-5 shadow-card"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-tint text-brand-text">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* 5. Who it is for */}
        <motion.section
          {...sectionFade}
          className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Who it is for
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-6">
            {AUDIENCES.map((audience) => {
              const Icon = audience.icon;
              return (
                <div
                  key={audience.title}
                  className="flex flex-col rounded-[16px] border border-line bg-surface p-5 shadow-card"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-tint text-brand-text">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">
                    {audience.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {audience.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* 6. Final CTA */}
        <motion.section
          {...sectionFade}
          className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="rounded-[16px] border border-line bg-surface p-6 text-center shadow-card sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Stop making the same mistakes twice.
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted sm:text-base">
              Set up your subjects in under a minute and start reviewing today.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/login?mode=signup"
                className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-[12px] bg-brand px-8 text-base font-semibold text-white shadow-card transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:w-auto"
              >
                <span>Sign up free</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.section>
      </main>

      {/* 7. Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-6 lg:px-8">
          <span className="font-semibold text-ink">Mistake Tracker</span>
          <span>&copy; {currentYear} Mistake Tracker</span>
        </div>
      </footer>
    </div>
  );
}
