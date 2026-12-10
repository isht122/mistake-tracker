import type { Subject } from "@/lib/types";

export const SUBJECT_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#EF4444",
  "#14B8A6",
  "#F97316",
  "#6366F1",
  "#84CC16",
] as const;

export type StarterSetKey = "school" | "college" | "job" | "empty";

export interface StarterSubject {
  name: string;
  color: string;
}

export interface StarterSetOption {
  key: StarterSetKey;
  title: string;
  description: string;
  subjects: StarterSubject[];
}

export const STARTER_SETS: StarterSetOption[] = [
  {
    key: "school",
    title: "School",
    description: "Physics, Chemistry, Maths, Biology, English",
    subjects: [
      { name: "Physics", color: "#3B82F6" },
      { name: "Chemistry", color: "#10B981" },
      { name: "Maths", color: "#F59E0B" },
      { name: "Biology", color: "#EC4899" },
      { name: "English", color: "#8B5CF6" },
    ],
  },
  {
    key: "college",
    title: "College",
    description: "Mathematics, Computer Science, Physics, Economics, English",
    subjects: [
      { name: "Mathematics", color: SUBJECT_COLORS[0] },
      { name: "Computer Science", color: SUBJECT_COLORS[1] },
      { name: "Physics", color: SUBJECT_COLORS[2] },
      { name: "Economics", color: SUBJECT_COLORS[3] },
      { name: "English", color: SUBJECT_COLORS[4] },
    ],
  },
  {
    key: "job",
    title: "Job / Competition",
    description:
      "Quantitative Aptitude, Reasoning, English, General Knowledge, Current Affairs",
    subjects: [
      { name: "Quant Aptitude", color: SUBJECT_COLORS[0] },
      { name: "Reasoning", color: SUBJECT_COLORS[1] },
      { name: "English", color: SUBJECT_COLORS[2] },
      { name: "G.K.", color: SUBJECT_COLORS[3] },
      { name: "Current Affairs", color: SUBJECT_COLORS[4] },
    ],
  },
  {
    key: "empty",
    title: "Start empty",
    description: "Add your own subjects",
    subjects: [],
  },
];

export const LIGHT_SUBJECT_COLORS = new Set<string>(["#F59E0B", "#84CC16"]);

export function getNextSubjectColor(existingSubjects: Pick<Subject, "color">[]): string {
  const used = new Set(existingSubjects.map((s) => s.color.toUpperCase()));
  const unused = SUBJECT_COLORS.find((c) => !used.has(c.toUpperCase()));
  if (unused) return unused;
  return SUBJECT_COLORS[existingSubjects.length % SUBJECT_COLORS.length];
}
