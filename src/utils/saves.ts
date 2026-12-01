import { techById } from "../data/tech-nodes";
import type { LearningData } from "../types/tech";
import type { LearningSave } from "../types/save";
import { initialAdventureData } from "../types/adventure";
import { initialLearningData } from "../data/initial-progress";
import { decodeAdventure } from "./adventure-save";
import { resolveStatuses } from "./progress";

export const SAVE_KEY = "penguin-civilization.learning";
export const SAVE_VERSION = 2;
export const NOTE_LIMIT = 10_000;
export const SAVE_SIZE_LIMIT = 2 * 1024 * 1024;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function knownTech(id: string) {
  const node = techById.get(id);
  if (!node) throw new Error("存档包含未知科技：" + id);
  return node;
}

export function initialSaveData(): LearningSave {
  return { ...initialLearningData(), adventure: initialAdventureData() };
}

export function encodeSave(data: LearningData & Partial<Pick<LearningSave, "adventure">>) {
  return JSON.stringify({ ...data, adventure: data.adventure ?? initialAdventureData(), version: SAVE_VERSION }, null, 2);
}

export function decodeSave(raw: string): LearningSave {
  if (raw.length > SAVE_SIZE_LIMIT) throw new Error("存档文件超过 2 MB。");
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("文件不是有效的 JSON。");
  }
  if (!record(value) || (value.version !== 1 && value.version !== SAVE_VERSION)) throw new Error("此存档版本无法读取。");
  const { progress, notes, completedTasks } = value;
  if (!record(progress) || !record(notes) || !record(completedTasks)) {
    throw new Error("存档缺少进度、笔记或实践记录。");
  }

  const data = initialSaveData();
  for (const [id, state] of Object.entries(progress)) {
    const node = knownTech(id);
    if (state !== "researching" && state !== "understood" && state !== "mastered") {
      throw new Error("研究状态无效：" + node.title);
    }
    data.progress[id] = state;
  }
  const statuses = resolveStatuses(data.progress);
  for (const id of Object.keys(data.progress)) {
    if (statuses.get(id) === "locked") throw new Error("前置条件未满足：" + knownTech(id).title);
  }
  for (const [id, note] of Object.entries(notes)) {
    const node = knownTech(id);
    if (typeof note !== "string" || note.length > NOTE_LIMIT) throw new Error("笔记无效或过长：" + node.title);
    data.notes[id] = note;
  }
  for (const [id, tasks] of Object.entries(completedTasks)) {
    const node = knownTech(id);
    if (!Array.isArray(tasks) || tasks.length > node.practiceTasks.length ||
        tasks.some((i) => typeof i !== "number" || !Number.isInteger(i) || i < 0 || i >= node.practiceTasks.length) ||
        new Set(tasks).size !== tasks.length) {
      throw new Error("实践记录无效：" + node.title);
    }
    data.completedTasks[id] = tasks;
  }
  if (value.version === SAVE_VERSION) data.adventure = decodeAdventure(value.adventure);
  else if (value.adventure !== undefined) throw new Error("旧版存档不能包含算法进度，请使用版本 2。");
  return data;
}
