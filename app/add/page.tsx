"use client";

import AppShell from "@/components/AppShell";
import AddMistakeForm from "@/components/AddMistakeForm";
import RecentlyAddedCard from "@/components/RecentlyAddedCard";
import { useMistakes } from "@/lib/MistakesContext";

export default function AddMistakePage() {
  const { mistakes, addMistake } = useMistakes();

  return (
    <AppShell
      title="Add a mistake"
      subtitle="Write it down quickly. We will remind you to review it."
    >
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr] xl:items-start">
        <AddMistakeForm onSaveMistake={addMistake} />
        <div className="w-full min-w-0 xl:sticky xl:top-6">
          <RecentlyAddedCard mistakes={mistakes} />
        </div>
      </div>
    </AppShell>
  );
}
