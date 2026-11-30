import type { LearningData } from "../types/tech";

export function initialLearningData(): LearningData {
  return { progress: {}, notes: {}, completedTasks: {} };
}