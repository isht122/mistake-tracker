"use client";

import { motion } from "framer-motion";
import { GraduationCap, Library, Plus, Target } from "lucide-react";
import { STARTER_SETS, type StarterSetKey } from "@/data/starterSets";

const SET_ICONS: Record<
  StarterSetKey,
  React.ComponentType<{ className?: string }>
> = {
  school: GraduationCap,
  college: Library,
  job: Target,
  empty: Plus,
};

interface StarterSetCardsProps {
  onSelect: (key: StarterSetKey) => void;
  columns?: "welcome" | "panel";
  disabled?: boolean;
}

export default function StarterSetCards({
  onSelect,
  columns = "welcome",
  disabled = false,
}: StarterSetCardsProps) {
  const gridClass =
    columns === "panel"
      ? "grid w-full grid-cols-1 gap-3 sm:grid-cols-2"
      : "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4";

  const cardHeightClass =
    columns === "panel"
      ? "min-h-[120px] p-4"
      : "min-h-[128px] p-5 sm:p-6 lg:min-h-[168px]";

  return (
    <div className={gridClass}>
      {STARTER_SETS.map((set) => {
        const Icon = SET_ICONS[set.key];

        return (
          <motion.button
            key={set.key}
            type="button"
            disabled={disabled}
            whileTap={disabled ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.1 }}
            onClick={() => onSelect(set.key)}
            className={`flex w-full flex-col items-start justify-between rounded-[16px] border border-line bg-surface text-left shadow-card transition-all ${cardHeightClass} ${
              disabled
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer hover:border-brand-text/50"
            }`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-brand-tint text-brand-text">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="mt-4 w-full">
              <h2 className="text-lg font-semibold text-ink">{set.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {set.description}
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
