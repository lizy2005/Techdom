import { chapters } from "../data/adventure/chapters";
import { problemById } from "../data/adventure/problems";
import { initialAdventureData } from "../types/adventure";
import type { AdventureData, BattleAttempt, BattleStatus } from "../types/adventure";
import { latestAttempt, validateBattleEntry } from "./adventure";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function decodeAdventure(value: unknown): AdventureData {
  if (!record(value) || !record(value.attempts) || !record(value.bossReviews)) throw new Error("算法存档缺少战绩或 Boss Review");
  if (Object.keys(value).some((key) => key !== "attempts" && key !== "bossReviews")) throw new Error("算法存档包含无效字段；章节状态只能由战绩计算");
  const data = initialAdventureData();
  const ids = new Set<string>();
  for (const [key, attempts] of Object.entries(value.attempts)) {
    if (!problemById.has(Number(key)) || String(Number(key)) !== key) throw new Error("算法存档包含未知题目：" + key);
    if (!Array.isArray(attempts) || !attempts.length) throw new Error("题目战绩应为非空数组");
    data.attempts[key] = attempts.map((attempt: unknown): BattleAttempt => {
      if (!record(attempt) || typeof attempt.id !== "string" || !attempt.id || attempt.id.length > 100 || ids.has(attempt.id) ||
          typeof attempt.recordedAt !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(attempt.recordedAt) ||
          !Number.isFinite(Date.parse(attempt.recordedAt)) || new Date(attempt.recordedAt).toISOString() !== attempt.recordedAt ||
          typeof attempt.status !== "string" || typeof attempt.completedOn !== "string" ||
          (attempt.minutes !== null && typeof attempt.minutes !== "number") || typeof attempt.note !== "string") {
        throw new Error("算法战绩结构、标识或记录时间无效");
      }
      const entry: BattleAttempt = {
        id: attempt.id, recordedAt: attempt.recordedAt, status: attempt.status as BattleStatus,
        completedOn: attempt.completedOn, minutes: attempt.minutes, note: attempt.note,
      };
      validateBattleEntry(entry);
      ids.add(entry.id);
      return entry;
    });
  }
  const bosses = new Set(chapters.flatMap((chapter) => chapter.problems.filter(({ kind }) => kind === "boss").map(({ problemId }) => String(problemId))));
  for (const [key, attemptId] of Object.entries(value.bossReviews)) {
    const attempt = latestAttempt(data, Number(key));
    if (!bosses.has(key) || typeof attemptId !== "string" || attempt?.id !== attemptId || attempt.status !== "independent") {
      throw new Error("Boss Review 必须对应最新的独立 AC 战绩");
    }
    data.bossReviews[key] = attemptId;
  }
  return data;
}
