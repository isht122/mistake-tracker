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

export interface StarterSetOption {
  key: StarterSetKey;
  title: string;
  description: string;
  subjects: Subject[];
}

export const STARTER_SETS: StarterSetOption[] = [
  {
    key: "school",
    title: "School",
    description: "Physics, Chemistry, Maths, Biology, English",
    subjects: [
      { id: "school-physics", name: "Physics", color: "#3B82F6" },
      { id: "school-chemistry", name: "Chemistry", color: "#10B981" },
      { id: "school-maths", name: "Maths", color: "#F59E0B" },
      { id: "school-biology", name: "Biology", color: "#EC4899" },
      { id: "school-english", name: "English", color: "#8B5CF6" },
    ],
  },
  {
    key: "college",
    title: "College",
    description: "Mathematics, Computer Science, Physics, Economics, English",
    subjects: [
      {
        id: "college-mathematics",
        name: "Mathematics",
        color: SUBJECT_COLORS[0],
      },
      {
        id: "college-computer-science",
        name: "Computer Science",
        color: SUBJECT_COLORS[1],
      },
      { id: "college-physics", name: "Physics", color: SUBJECT_COLORS[2] },
      { id: "college-economics", name: "Economics", color: SUBJECT_COLORS[3] },
      { id: "college-english", name: "English", color: SUBJECT_COLORS[4] },
    ],
  },
  {
    key: "job",
    title: "Job / Competition",
    description:
      "Quantitative Aptitude, Reasoning, English, General Knowledge, Current Affairs",
    subjects: [
      {
        id: "job-quantitative-aptitude",
        name: "Quantitative Aptitude",
        color: SUBJECT_COLORS[0],
      },
      { id: "job-reasoning", name: "Reasoning", color: SUBJECT_COLORS[1] },
      { id: "job-english", name: "English", color: SUBJECT_COLORS[2] },
      {
        id: "job-general-knowledge",
        name: "General Knowledge",
        color: SUBJECT_COLORS[3],
      },
      {
        id: "job-current-affairs",
        name: "Current Affairs",
        color: SUBJECT_COLORS[4],
      },
    ],
  },
  {
    key: "empty",
    title: "Start empty",
    description: "Add your own subjects",
    subjects: [],
  },
];

export function getNextSubjectColor(existingSubjects: Subject[]): string {
  const used = new Set(existingSubjects.map((s) => s.color.toUpperCase()));
  const unused = SUBJECT_COLORS.find((c) => !used.has(c.toUpperCase()));
  if (unused) return unused;
  return SUBJECT_COLORS[existingSubjects.length % SUBJECT_COLORS.length];
}
