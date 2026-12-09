"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { ReviewDuration, ReviewGap, ReviewPlan } from "@/lib/types";

const DURATIONS: ReviewDuration[] = ["7 days", "14 days", "1 month", "3 months"];
const REPEAT_GAPS: ReviewGap[] = [
  "every 1 day",
  "every 2 days",
  "every 3 days",
  "every 7 days",
];

interface ReviewPlanPickerProps {
  plan: ReviewPlan;
  onChange: (plan: ReviewPlan) => void;
}

export default function ReviewPlanPicker({
  plan,
  onChange,
}: ReviewPlanPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="px-1">
      <div className="flex items-center justify-between gap-2 text-sm text-[#6B7280]">
        <p>
          Review{" "}
          <span className="font-medium text-[#1E1B4B]">{plan.gap}</span> for{" "}
          <span className="font-medium text-[#1E1B4B]">{plan.duration}</span>
        </p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.1 }}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center px-2 text-sm font-medium text-[#4338CA] hover:text-[#3730A3]"
        >
          {isOpen ? "Done" : "Change"}
        </motion.button>
      </div>

      {isOpen && (
        <div className="mt-2 space-y-4 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)]">
          <div>
            <p className="mb-2 text-xs font-medium text-[#6B7280]">Duration</p>
            <div className="grid grid-cols-2 gap-2">
              {DURATIONS.map((duration) => {
                const selected = plan.duration === duration;
                return (
                  <motion.button
                    key={duration}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.1 }}
                    onClick={() => onChange({ ...plan, duration })}
                    className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 text-sm font-medium transition-colors ${
                      selected
                        ? "border-[#4338CA] bg-[#4338CA] text-[#FFFFFF]"
                        : "border-[#E5E7EB] bg-[#FFFFFF] text-[#1E1B4B] hover:border-[#4338CA]/40"
                    }`}
                  >
                    {duration}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#6B7280]">
              Repeat gap
            </p>
            <div className="grid grid-cols-2 gap-2">
              {REPEAT_GAPS.map((gap) => {
                const selected = plan.gap === gap;
                return (
                  <motion.button
                    key={gap}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.1 }}
                    onClick={() => onChange({ ...plan, gap })}
                    className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 text-sm font-medium transition-colors ${
                      selected
                        ? "border-[#4338CA] bg-[#4338CA] text-[#FFFFFF]"
                        : "border-[#E5E7EB] bg-[#FFFFFF] text-[#1E1B4B] hover:border-[#4338CA]/40"
                    }`}
                  >
                    {gap}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
