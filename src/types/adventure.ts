export const battleStatusLabels = {
  "not-started": "未开始",
  independent: "独立 AC",
  hinted: "提示后 AC",
  solution: "看题解 AC",
  failed: "未通过",
} as const;

export type BattleStatus = keyof typeof battleStatusLabels;
export type ProblemKind = "review" | "transfer" | "boss";
export const problemKindLabels: Record<ProblemKind, string> = {
  review: "Hot 100 复习", transfer: "迁移题", boss: "Boss 守关",
};

export interface AlgorithmProblem {
  id: number;
  title: string;
  url: string;
  difficulty: "简单" | "中等" | "困难";
  hot100: boolean;
}

export interface AdventureChapter {
  id: string;
  title: string;
  description: string;
  prerequisites: string[];
  problems: { problemId: number; kind: ProblemKind }[];
  position: { x: number; y: number };
}

export interface BattleEntry {
  status: BattleStatus;
  completedOn: string;
  minutes: number | null;
  note: string;
}

export interface BattleAttempt extends BattleEntry {
  id: string;
  recordedAt: string;
}

export interface AdventureData {
  attempts: Record<string, BattleAttempt[]>;
  // Review is valid only for this exact attempt, never for a chapter status.
  bossReviews: Record<string, string>;
}

export interface ChapterProgress {
  status: "locked" | "available" | "completed";
  completed: number;
  total: number;
  missing: string[];
}

export function initialAdventureData(): AdventureData {
  return { attempts: {}, bossReviews: {} };
}
