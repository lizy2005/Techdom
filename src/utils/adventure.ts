import { chapters, chapterById } from "../data/adventure/chapters";
import { problemById } from "../data/adventure/problems";
import type { AdventureData, BattleAttempt, BattleEntry, ChapterProgress } from "../types/adventure";

export function latestAttempt(data: AdventureData, problemId: number): BattleAttempt | undefined {
  return data.attempts[problemId]?.at(-1);
}

export function isAccepted(attempt: BattleAttempt | undefined) {
  return attempt?.status === "independent" || attempt?.status === "hinted" || attempt?.status === "solution";
}

// Resolve recursively so data-file order has no effect on unlocks.
export function resolveChapters(data: AdventureData): Map<string, ChapterProgress> {
  const result = new Map<string, ChapterProgress>();
  const visiting = new Set<string>();
  function visit(id: string): ChapterProgress {
    const cached = result.get(id);
    if (cached) return cached;
    const chapter = chapterById.get(id);
    if (!chapter || visiting.has(id)) throw new Error("章节依赖不存在或包含循环：" + id);
    visiting.add(id);
    const missing: string[] = [];
    const locked = chapter.prerequisites.filter((prerequisite) => visit(prerequisite).status !== "completed");
    for (const prerequisite of locked) missing.push("前置章节未通关：" + chapterById.get(prerequisite)!.title);
    for (const { problemId } of chapter.problems.filter(({ kind }) => kind === "review")) {
      if (!isAccepted(latestAttempt(data, problemId))) missing.push("复习题未完成：" + problemById.get(problemId)!.title);
    }
    if (!chapter.problems.some(({ problemId, kind }) => kind === "transfer" && latestAttempt(data, problemId)?.status === "independent")) {
      missing.push("至少一道迁移题需要独立 AC");
    }
    for (const { problemId } of chapter.problems.filter(({ kind }) => kind === "boss")) {
      const attempt = latestAttempt(data, problemId);
      const name = problemById.get(problemId)!.title;
      if (attempt?.status !== "independent") missing.push("Boss 需要独立 AC：" + name);
      if (!attempt || data.bossReviews[problemId] !== attempt.id) missing.push("Boss Review 尚未确认：" + name);
    }
    const progress: ChapterProgress = {
      status: locked.length ? "locked" : missing.length ? "available" : "completed",
      completed: chapter.problems.filter(({ problemId }) => isAccepted(latestAttempt(data, problemId))).length,
      total: chapter.problems.length,
      missing,
    };
    visiting.delete(id);
    result.set(id, progress);
    return progress;
  }
  for (const chapter of chapters) visit(chapter.id);
  return result;
}

export function revengeProblems(data: AdventureData) {
  return [...problemById.values()].filter(({ id }) => {
    const status = latestAttempt(data, id)?.status;
    return status === "hinted" || status === "solution" || status === "failed";
  });
}

// Locked chapters accept corrections to existing records, but no new victories.
export function recordAttempt(data: AdventureData, problemId: number, attempt: BattleAttempt): AdventureData {
  if (!problemById.has(problemId)) throw new Error("未知题目");
  validateBattleEntry(attempt);
  const chapter = chapters.find((chapter) => chapter.problems.some((problem) => problem.problemId === problemId))!;
  if (resolveChapters(data).get(chapter.id)!.status === "locked" && attempt.status !== "not-started") {
    throw new Error("请先通关前置章节；已锁定章节仍可撤销战绩。");
  }
  if (!attempt.id || !Number.isFinite(Date.parse(attempt.recordedAt))) throw new Error("战绩标识或记录时间无效");
  const bossReviews = { ...data.bossReviews };
  delete bossReviews[problemId];
  return {
    attempts: { ...data.attempts, [problemId]: [...(data.attempts[problemId] ?? []), attempt] },
    bossReviews,
  };
}

export function reviewBoss(data: AdventureData, problemId: number, approved: boolean): AdventureData {
  const chapter = chapters.find((chapter) => chapter.problems.some((problem) => problem.problemId === problemId && problem.kind === "boss"));
  const attempt = latestAttempt(data, problemId);
  if (!chapter) throw new Error("只有 Boss 可以确认 Review");
  const bossReviews = { ...data.bossReviews };
  if (approved) {
    if (resolveChapters(data).get(chapter.id)!.status === "locked" || attempt?.status !== "independent") {
      throw new Error("Boss 独立 AC 且章节已解锁后才能确认 Review");
    }
    bossReviews[problemId] = attempt.id;
  } else delete bossReviews[problemId];
  return { ...data, bossReviews };
}

export const BATTLE_NOTE_LIMIT = 10_000;
export function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function validateBattleEntry(entry: BattleEntry) {
  if (!["not-started", "independent", "hinted", "solution", "failed"].includes(entry.status)) throw new Error("战绩状态无效");
  if (typeof entry.completedOn !== "string" || (entry.completedOn !== "" && !validDate(entry.completedOn))) throw new Error("完成日期无效");
  if (entry.minutes !== null && (typeof entry.minutes !== "number" || !Number.isFinite(entry.minutes) || entry.minutes < 0 || entry.minutes > 100_000)) throw new Error("耗时应为 0 至 100000 分钟");
  if (typeof entry.note !== "string" || entry.note.length > BATTLE_NOTE_LIMIT) throw new Error("战绩备注无效或过长");
}
