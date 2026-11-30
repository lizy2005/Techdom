import { afterEach, describe, expect, it, vi } from "vitest";
import { initialLearningData } from "../data/initial-progress";
import { decodeSave, encodeSave, SAVE_KEY } from "../utils/saves";

function storageWith(raw?: string) {
  const values = new Map(raw ? [[SAVE_KEY, raw]] : []);
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const savedProgress = encodeSave({
  ...initialLearningData(),
  progress: { mysql: "understood", "b-tree": "understood", indexes: "understood", transactions: "understood", mvcc: "researching" },
});

describe("Zustand 学习存档", () => {
  it("首次打开没有学习记录，也不创建存档", async () => {
    const storage = storageWith();
    vi.stubGlobal("localStorage", storage);
    const { useTechStore } = await import("./tech-store");
    expect(useTechStore.getState().data).toEqual(initialLearningData());
    expect(storage.getItem(SAVE_KEY)).toBeNull();
  });
  it("刷新后加载状态、笔记和实践记录，错误导入时保留原数据", async () => {
    const storage = storageWith(savedProgress);
    vi.stubGlobal("localStorage", storage);
    const { useTechStore } = await import("./tech-store");
    useTechStore.getState().setStatus("mvcc", "understood");
    useTechStore.getState().setNote("mvcc", "练习 Read View");
    useTechStore.getState().toggleTask("mvcc", 0);
    expect(useTechStore.getState().researchEvent?.unlocked).toContain("mysql-locks");
    expect(() => useTechStore.getState().importSave("{}")).toThrow();
    expect(decodeSave(storage.getItem(SAVE_KEY)!)).toEqual(useTechStore.getState().data);

    vi.resetModules();
    const refreshed = (await import("./tech-store")).useTechStore.getState();
    expect(refreshed.data.progress.mvcc).toBe("understood");
    expect(refreshed.data.notes.mvcc).toBe("练习 Read View");
    expect(refreshed.data.completedTasks.mvcc).toEqual([0]);
    expect(refreshed.researchEvent).toBeNull();
  });

  it("连锁回退需要明确确认并保留笔记与实践记录", async () => {
    vi.stubGlobal("localStorage", storageWith(savedProgress));
    const { useTechStore } = await import("./tech-store");
    const actions = useTechStore.getState();
    actions.setNote("mvcc", "保留快照笔记");
    actions.toggleTask("mvcc", 0);
    expect(actions.setStatus("mysql", "available")).toBe(false);
    expect(useTechStore.getState().data.progress.mvcc).toBe("researching");
    expect(actions.setStatus("mysql", "available", true)).toBe(true);
    const { data } = useTechStore.getState();
    expect(data.progress.mvcc).toBeUndefined();
    expect(data.notes.mvcc).toBe("保留快照笔记");
    expect(data.completedTasks.mvcc).toEqual([0]);
  });

  it("损坏存档载入空白进度，清空后仍可重新导入", async () => {
    const storage = storageWith("broken-json");
    vi.stubGlobal("localStorage", storage);
    const { useTechStore } = await import("./tech-store");
    expect(useTechStore.getState().storageIssue).toContain("空白进度");
    expect(storage.getItem(SAVE_KEY)).toBe("broken-json");
    useTechStore.getState().reset();
    expect(decodeSave(storage.getItem(SAVE_KEY)!)).toEqual({ progress: {}, notes: {}, completedTasks: {} });
    expect(useTechStore.getState().storageIssue).toBe("");
    useTechStore.getState().importSave(savedProgress);
    expect(useTechStore.getState().data.progress.mvcc).toBe("researching");
    useTechStore.getState().reset();
    expect(useTechStore.getState().data).toEqual(initialLearningData());
  });

  it("本地写入受限时保留本次数据并提示", async () => {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => { throw new Error("quota"); } });
    const { useTechStore } = await import("./tech-store");
    useTechStore.getState().setNote("mvcc", "可在内存中继续编辑");
    expect(useTechStore.getState().data.notes.mvcc).toBe("可在内存中继续编辑");
    expect(useTechStore.getState().storageIssue).toContain("本地保存失败");
  });
});
