"use client";

import { useSubjects } from "@/lib/SubjectsContext";
import type { Mistake } from "@/lib/types";

interface RecentlyAddedCardProps {
  mistakes: Mistake[];
}

export default function RecentlyAddedCard({
  mistakes,
}: RecentlyAddedCardProps) {
  const { subjects } = useSubjects();
  const recentMistakes = mistakes.slice(0, 5);

  return (
    <section className="w-full min-w-0 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)] lg:p-6">
      <h2 className="text-base font-semibold text-[#1E1B4B]">Recently added</h2>

      {recentMistakes.length === 0 ? (
        <p className="mt-3 text-sm text-[#6B7280]">
          Your saved mistakes will appear here.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[#E5E7EB]">
          {recentMistakes.map((mistake) => {
            const subjectInfo = subjects.find(
              (s) => s.id === mistake.subjectId,
            );
            const firstLine = mistake.text.split(/\r?\n/)[0]?.trim() ?? "";
            const hasMoreLines = mistake.text.includes("\n");
            const previewText = firstLine
              ? hasMoreLines
                ? `${firstLine}...`
                : firstLine
              : mistake.photoPreview
                ? "Photo added"
                : "";

            return (
              <li key={mistake.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: subjectInfo?.color ?? "#4338CA",
                    }}
                  />
                  <span className="text-xs font-medium text-[#1E1B4B]">
                    {subjectInfo?.name ?? mistake.subjectId}
                  </span>
                </div>

                {previewText && (
                  <p className="mt-1 truncate text-sm text-[#1E1B4B]">
                    {previewText}
                  </p>
                )}

                <p className="mt-1 text-xs text-[#6B7280]">
                  Review {mistake.planGap} for {mistake.planDuration}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
