import type { EraId, TechNode } from "../types/tech";

type Entry = [
  id: string, title: string, category: string, minutes: number, prerequisites: string[],
  description: string, why: string, how: string, what: string, question: string, task: string,
];

export function defineEra(era: EraId, entries: Entry[]): TechNode[] {
  return entries.map(([
    id, title, category, estimatedMinutes, prerequisites, description,
    why, how, what, question, task,
  ]) => ({
    id, title, era, category, estimatedMinutes, prerequisites, description,
    why, how, what, interviewQuestions: [question], practiceTasks: [task],
  }));
}
