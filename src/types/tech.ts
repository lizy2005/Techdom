export const eras = [
  { id: "java", roman: "I", title: "Java 基础" },
  { id: "database", roman: "II", title: "数据库文明" },
  { id: "concurrency", roman: "III", title: "并发文明" },
  { id: "middleware", roman: "IV", title: "中间件文明" },
  { id: "microservices", roman: "V", title: "微服务文明" },
  { id: "engineering", roman: "VI", title: "工程文明" },
  { id: "ai", roman: "VII", title: "AI 文明" },
] as const;

export type EraId = (typeof eras)[number]["id"];

export const statusLabels = {
  locked: "未解锁",
  available: "可研究",
  researching: "研究中",
  understood: "已理解",
  mastered: "已掌握",
} as const;

export type TechStatus = keyof typeof statusLabels;
export type EditableStatus = Exclude<TechStatus, "locked">;
export type Progress = Partial<Record<string, Exclude<EditableStatus, "available">>>;

export interface TechNode {
  id: string;
  title: string;
  era: EraId;
  category: string;
  description: string;
  prerequisites: string[];
  why: string;
  how: string;
  what: string;
  interviewQuestions: string[];
  practiceTasks: string[];
  estimatedMinutes: number;
}

export interface LearningData {
  progress: Progress;
  notes: Record<string, string>;
  completedTasks: Record<string, number[]>;
}
