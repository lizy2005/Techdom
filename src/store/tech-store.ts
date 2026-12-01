import { create } from "zustand";
import { techById } from "../data/tech-nodes";
import type { EditableStatus } from "../types/tech";
import type { LearningSave } from "../types/save";
import type { BattleEntry } from "../types/adventure";
import { initialAdventureData } from "../types/adventure";
import { initialLearningData } from "../data/initial-progress";
import { recordAttempt, reviewBoss } from "../utils/adventure";
import { recommend, resolveStatuses, transitionProgress } from "../utils/progress";
import { decodeSave, encodeSave, initialSaveData, NOTE_LIMIT, SAVE_KEY } from "../utils/saves";

export interface ResearchEvent {
  id: string;
  mastered: boolean;
  unlocked: string[];
  recommended?: string;
}

interface TechStore {
  data: LearningSave;
  storageIssue: string;
  researchEvent: ResearchEvent | null;
  setStatus: (id: string, state: EditableStatus, allowRelock?: boolean) => boolean;
  setNote: (id: string, value: string) => void;
  toggleTask: (id: string, index: number) => void;
  importSave: (raw: string) => void;
  reset: (scope?: "all" | "tech" | "adventure") => void;
  recordBattle: (problemId: number, entry: BattleEntry) => void;
  setBossReview: (problemId: number, approved: boolean) => void;
  dismissEvent: () => void;
}

function load() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return { data: initialSaveData(), storageIssue: "无法读取本地存档。可以从学习存档导出进度。" };
  }
  try {
    return { data: raw === null ? initialSaveData() : decodeSave(raw), storageIssue: "" };
  } catch {
    return { data: initialSaveData(), storageIssue: "本地存档无法读取，已载入空白进度。" };
  }
}

export const useTechStore = create<TechStore>((set, get) => ({
  ...load(),
  researchEvent: null,
  setStatus: (id, state, allowRelock = false) => {
    const { data } = get();
    const result = transitionProgress(data.progress, id, state);
    if (!result || (result.relocked.length && !allowRelock)) return false;
    const unlocked = result.unlocked.map((node) => node.id);
    const event = result.completed || result.mastered
      ? { id, mastered: result.mastered, unlocked, recommended: recommend(resolveStatuses(result.next), unlocked, id)[0]?.id }
      : null;
    set({ data: { ...data, progress: result.next }, researchEvent: event });
    return true;
  },
  setNote: (id, value) => {
    if (!techById.has(id)) return;
    const { data } = get();
    const notes = { ...data.notes };
    if (value) notes[id] = value.slice(0, NOTE_LIMIT);
    else delete notes[id];
    set({ data: { ...data, notes } });
  },
  toggleTask: (id, index) => {
    const tech = techById.get(id);
    if (!tech || !Number.isInteger(index) || index < 0 || index >= tech.practiceTasks.length) return;
    const { data } = get();
    const completedTasks = { ...data.completedTasks };
    const tasks = completedTasks[id] ?? [];
    const updated = tasks.includes(index) ? tasks.filter((task) => task !== index) : [...tasks, index];
    if (updated.length) completedTasks[id] = updated;
    else delete completedTasks[id];
    set({ data: { ...data, completedTasks } });
  },
  importSave: (raw) => set({ data: decodeSave(raw), researchEvent: null }),
  reset: (scope = "all") => set(({ data }) => ({
    data: scope === "tech" ? { ...initialLearningData(), adventure: data.adventure }
      : scope === "adventure" ? { ...data, adventure: initialAdventureData() } : initialSaveData(),
    researchEvent: null,
  })),
  recordBattle: (problemId, entry) => set(({ data }) => ({
    data: { ...data, adventure: recordAttempt(data.adventure, problemId, {
      ...entry, id: crypto.randomUUID(), recordedAt: new Date().toISOString(),
    }) },
  })),
  setBossReview: (problemId, approved) => set(({ data }) => ({
    data: { ...data, adventure: reviewBoss(data.adventure, problemId, approved) },
  })),
  dismissEvent: () => set({ researchEvent: null }),
}));

useTechStore.subscribe((state, previous) => {
  if (state.data === previous.data) return;
  try {
    localStorage.setItem(SAVE_KEY, encodeSave(state.data));
    if (state.storageIssue) useTechStore.setState({ storageIssue: "" });
  } catch {
    useTechStore.setState({ storageIssue: "本地保存失败。请导出 JSON 保留本次进度。" });
  }
});
