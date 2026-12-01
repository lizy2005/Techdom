import { afterEach, describe, expect, it, vi } from "vitest";
import type { BattleEntry } from "../types/adventure";
import { resolveChapters } from "../utils/adventure";
import { decodeSave, encodeSave, SAVE_KEY } from "../utils/saves";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const entry: BattleEntry = { status: "independent", completedOn: "2026-12-01", minutes: 18, note: "二周目" };

function storageWith(raw: string) {
  let saved = raw;
  return { getItem: () => saved, setItem: (_key: string, value: string) => { saved = value; } };
}

describe("算法远征持久化与隔离", () => {
  it("加载旧本地存档不覆盖原文，首次修改迁移到 v2；刷新后恢复两类进度", async () => {
    const raw = JSON.stringify({ version: 1, progress: { mysql: "understood" }, notes: { mysql: "已有记录" }, completedTasks: { mysql: [0] } });
    const storage = storageWith(raw);
    vi.stubGlobal("localStorage", storage);
    const { useTechStore } = await import("./tech-store");
    expect(storage.getItem()).toBe(raw);
    useTechStore.getState().recordBattle(1, entry);
    const saved = decodeSave(storage.getItem());
    expect(saved.progress.mysql).toBe("understood");
    expect(saved.notes.mysql).toBe("已有记录");
    expect(saved.completedTasks.mysql).toEqual([0]);
    expect(saved.adventure.attempts[1][0]).toMatchObject(entry);
    expect(JSON.parse(storage.getItem()).version).toBe(2);
    vi.resetModules();
    const refreshed = (await import("./tech-store")).useTechStore;
    expect(refreshed.getState().data).toEqual(saved);
    refreshed.getState().setNote("mysql", "科技树编辑");
    expect(refreshed.getState().data.adventure).toEqual(saved.adventure);
  });

  it("分别重置不影响另一个模块，非法导入或锁定章节写入不改变数据", async () => {
    const storage = storageWith(JSON.stringify({ version: 1, progress: { mysql: "understood" }, notes: { mysql: "笔记" }, completedTasks: {} }));
    vi.stubGlobal("localStorage", storage);
    const { useTechStore } = await import("./tech-store");
    const actions = useTechStore.getState();
    actions.recordBattle(1, entry);
    const before = useTechStore.getState().data;
    expect(() => actions.recordBattle(283, entry)).toThrow("前置章节");
    expect(() => actions.importSave('{"version":2}')).toThrow();
    expect(useTechStore.getState().data).toBe(before);
    actions.reset("tech");
    expect(useTechStore.getState().data.adventure).toEqual(before.adventure);
    expect(useTechStore.getState().data.progress).toEqual({});
    actions.importSave(encodeSave(before));
    actions.reset("adventure");
    expect(useTechStore.getState().data.progress).toEqual(before.progress);
    expect(useTechStore.getState().data.notes).toEqual(before.notes);
    expect(useTechStore.getState().data.adventure).toEqual({ attempts: {}, bossReviews: {} });
    expect(JSON.parse(storage.getItem()).version).toBe(2);
  });

  it("保存、审核与撤销都持久化，独立战绩不会触发 Java 研究事件", async () => {
    let raw: string | null = null;
    vi.stubGlobal("localStorage", { getItem: () => raw, setItem: (key: string, value: string) => { expect(key).toBe(SAVE_KEY); raw = value; } });
    const { useTechStore } = await import("./tech-store");
    const actions = useTechStore.getState();
    for (const id of [1, 49, 202, 128]) actions.recordBattle(id, entry);
    actions.setBossReview(128, true);
    expect(resolveChapters(decodeSave(raw!).adventure).get("hash")!.status).toBe("completed");
    expect(useTechStore.getState().researchEvent).toBeNull();
    actions.recordBattle(128, { ...entry, status: "not-started" });
    const saved = decodeSave(raw!);
    expect(saved.adventure.attempts[128]).toHaveLength(2);
    expect(saved.adventure.bossReviews[128]).toBeUndefined();
    expect(resolveChapters(saved.adventure).get("two-pointers")!.status).toBe("locked");
    expect(saved.progress).toEqual({});
  });
});
