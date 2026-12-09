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
            className={`flex w-full flex-col items-start justify-between rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] text-left shadow-[0_2px_12px_rgba(30,27,75,0.05)] transition-all ${cardHeightClass} ${
              disabled
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer hover:border-[#4338CA]/50 hover:shadow-[0_4px_16px_rgba(67,56,202,0.08)]"
            }`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#EEF2FF] text-[#4338CA]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="mt-4 w-full">
              <h2 className="text-lg font-semibold text-[#1E1B4B]">
                {set.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280] sm:text-sm">
                {set.description}
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
