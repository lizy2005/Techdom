import { describe, expect, it } from "vitest";
import { chapters, chapterById } from "../data/adventure/chapters";
import { problems, problemById } from "../data/adventure/problems";
import { initialAdventureData } from "../types/adventure";
import type { AdventureData, BattleStatus } from "../types/adventure";
import { latestAttempt, recordAttempt, resolveChapters, revengeProblems, reviewBoss, validateBattleEntry } from "./adventure";
import { decodeSave, encodeSave, initialSaveData, SAVE_SIZE_LIMIT } from "./saves";

let nextId = 0;
function battle(data: AdventureData, id: number, status: BattleStatus = "independent") {
  return recordAttempt(data, id, { id: `attempt-${++nextId}`, recordedAt: "2026-12-01T08:00:00.000Z", status, completedOn: "2026-12-01", minutes: 25, note: "保留中文笔记" });
}
function passChapter(data: AdventureData, id: string): AdventureData {
  let next = data;
  for (const prerequisite of chapterById.get(id)!.prerequisites) {
    if (resolveChapters(next).get(prerequisite)!.status !== "completed") next = passChapter(next, prerequisite);
  }
  for (const { problemId, kind } of chapterById.get(id)!.problems) {
    next = battle(next, problemId);
    if (kind === "boss") next = reviewBoss(next, problemId, true);
  }
  return next;
}

describe("算法题库与章节依赖", () => {
  it("覆盖 Hot 100 原题，每题仅属于一章，迁移题全部在 Hot 100 之外", () => {
    expect(chapters).toHaveLength(17);
    expect(problems.filter(({ hot100 }) => hot100)).toHaveLength(100);
    expect(problemById.size).toBe(problems.length);
    const assigned = chapters.flatMap(({ problems }) => problems.map(({ problemId }) => problemId));
    expect(new Set(assigned).size).toBe(problems.length);
    expect(assigned).toHaveLength(problems.length);
    for (const chapter of chapters) {
      for (const kind of ["review", "transfer", "boss"]) expect(chapter.problems.some((p) => p.kind === kind)).toBe(true);
      for (const { problemId, kind } of chapter.problems) {
        const problem = problemById.get(problemId)!;
        expect(problem.url).toMatch(/^https:\/\/leetcode.cn\/problems\/[a-z0-9-]+\/$/);
        expect(problem.title.length).toBeGreaterThan(0);
        if (kind === "transfer") expect(problem.hot100).toBe(false);
      }
    }
    expect(() => resolveChapters(initialAdventureData())).not.toThrow();
  });

  it("所有章节均可依赖通关，首次只有根章节开放", () => {
    const initial = resolveChapters(initialAdventureData());
    expect([...initial].filter(([, item]) => item.status === "available").map(([id]) => id)).toEqual(["hash"]);
    let data = initialAdventureData();
    for (const chapter of chapters) data = passChapter(data, chapter.id);
    expect([...resolveChapters(data).values()].every(({ status }) => status === "completed")).toBe(true);
  });
});

describe("通关、独立 AC 与 Boss Review", () => {
  it("逐项显示缺失要求，复习题三种 AC 都可推进进度", () => {
    let data = initialAdventureData();
    data = battle(data, 1, "hinted");
    data = battle(data, 49, "solution");
    let chapter = resolveChapters(data).get("hash")!;
    expect(chapter.completed).toBe(2);
    expect(chapter.missing).toEqual(["至少一道迁移题需要独立 AC", "Boss 需要独立 AC：最长连续序列", "Boss Review 尚未确认：最长连续序列"]);
    data = battle(data, 202, "hinted");
    data = battle(data, 128, "independent");
    data = reviewBoss(data, 128, true);
    expect(resolveChapters(data).get("hash")!.missing).toEqual(["至少一道迁移题需要独立 AC"]);
    data = battle(data, 202);
    chapter = resolveChapters(data).get("hash")!;
    expect(chapter).toMatchObject({ status: "completed", completed: 4, total: 4, missing: [] });
    expect(resolveChapters(data).get("two-pointers")!.status).toBe("available");
  });

  it("复习题未通过不能通关，Boss 的辅助 AC 不能审核", () => {
    let data = passChapter(initialAdventureData(), "hash");
    data = battle(data, 1, "failed");
    expect(resolveChapters(data).get("hash")!.missing).toContain("复习题未完成：两数之和");
    for (const status of ["hinted", "solution", "failed", "not-started"] as const) {
      const next = battle(data, 128, status);
      expect(() => reviewBoss(next, 128, true)).toThrow("独立 AC");
      expect(resolveChapters(next).get("hash")!.status).toBe("available");
    }
    expect(() => reviewBoss(data, 1, true)).toThrow("只有 Boss");
  });

  it("Review 绑定最新战绩，修改 Boss 后必须重新确认", () => {
    let data = passChapter(initialAdventureData(), "hash");
    const reviewed = latestAttempt(data, 128)!.id;
    data = battle(data, 128);
    expect(latestAttempt(data, 128)!.id).not.toBe(reviewed);
    expect(data.bossReviews[128]).toBeUndefined();
    expect(resolveChapters(data).get("hash")!.missing).toEqual(["Boss Review 尚未确认：最长连续序列"]);
    data = reviewBoss(data, 128, true);
    expect(resolveChapters(data).get("hash")!.status).toBe("completed");
    data = reviewBoss(data, 128, false);
    expect(resolveChapters(data).get("two-pointers")!.status).toBe("locked");
  });

  it("多个前置必须全部通关，不能提前填入锁定章节的战绩", () => {
    expect(() => battle(initialAdventureData(), 283)).toThrow("前置章节");
    let data = passChapter(initialAdventureData(), "window");
    expect(resolveChapters(data).get("substring")!.status).toBe("locked");
    data = passChapter(data, "arrays");
    expect(resolveChapters(data).get("substring")!.status).toBe("available");
  });
});

describe("撤销与复仇名单", () => {
  it.each([1, 202, 128])("撤销必要题目 %i 会递归锁回后继但保留历史", (id) => {
    let data = passChapter(initialAdventureData(), "window");
    const oldData = structuredClone(data);
    data = battle(data, id, "not-started");
    const result = resolveChapters(data);
    expect(result.get("hash")!.status).toBe("available");
    expect(result.get("two-pointers")!.status).toBe("locked");
    expect(result.get("window")!.status).toBe("locked");
    expect(data.attempts[283]).toEqual(oldData.attempts[283]);
    expect(data.attempts[id].slice(0, -1)).toEqual(oldData.attempts[id]);
    expect(oldData.attempts[id]).toHaveLength(1);
    expect(() => battle(data, 283)).toThrow("前置章节");
    expect(() => reviewBoss(data, 42, true)).toThrow("章节已解锁");
    // Corrections remain possible even when a chapter has been relocked.
    expect(() => battle(data, 283, "not-started")).not.toThrow();
    data = battle(data, id);
    if (id === 128) data = reviewBoss(data, id, true);
    expect(resolveChapters(data).get("window")!.status).toBe("completed");
  });

  it.each(["hinted", "solution", "failed"] as const)("%s 自动进入名单，独立 AC 后移除但保留旧战绩", (status) => {
    let data = battle(initialAdventureData(), 1, status);
    expect(revengeProblems(data).map(({ id }) => id)).toEqual([1]);
    data = battle(data, 1);
    expect(revengeProblems(data)).toEqual([]);
    expect(data.attempts[1].map(({ status }) => status)).toEqual([status, "independent"]);
  });
});

describe("旧存档迁移与导入校验", () => {
  const legacy = { version: 1, progress: { mysql: "understood", "b-tree": "researching" }, notes: { mysql: "原有笔记" }, completedTasks: { mysql: [0] } };
  it("无损迁移真实 v1 存档，v2 往返保留两类数据与全部历史", () => {
    const migrated = decodeSave(JSON.stringify(legacy));
    expect(migrated).toEqual({ progress: legacy.progress, notes: legacy.notes, completedTasks: legacy.completedTasks, adventure: initialAdventureData() });
    migrated.adventure = passChapter(migrated.adventure, "hash");
    migrated.adventure = battle(migrated.adventure, 1, "failed");
    expect(decodeSave(encodeSave(migrated))).toEqual(migrated);
    expect(JSON.parse(encodeSave(migrated)).version).toBe(2);
    expect(resolveChapters(decodeSave(encodeSave(migrated)).adventure).get("two-pointers")!.status).toBe("locked");
  });

  it.each([
    ["错误算法结构", { attempts: [], bossReviews: {} }],
    ["未知题目", { attempts: { 999999: [] }, bossReviews: {} }],
    ["直接指定章节状态", { attempts: {}, bossReviews: {}, chapters: { hash: "completed" } }],
    ["伪造 Review", { attempts: {}, bossReviews: { 128: "fake" } }],
  ])("拒绝%s", (_name, adventure) => {
    expect(() => decodeSave(JSON.stringify({ version: 2, ...initialSaveData(), adventure }))).toThrow();
  });

  it.each([
    { status: "completed" }, { completedOn: "2026-02-30" }, { minutes: -1 }, { minutes: 100001 },
    { note: 123 }, { id: "" }, { recordedAt: "2026-02-30T00:00:00.000Z" },
  ])("拒绝损坏战绩 %j", (patch) => {
    const adventure = battle(initialAdventureData(), 1);
    Object.assign(adventure.attempts[1][0], patch);
    expect(() => decodeSave(encodeSave({ ...initialSaveData(), adventure }))).toThrow();
  });

  it("拒绝重复战绩 ID、过期 Review、非 Boss Review 与超大文件", () => {
    let adventure = passChapter(initialAdventureData(), "hash");
    const previous = adventure.attempts[128][0].id;
    adventure = battle(adventure, 128);
    adventure.bossReviews[128] = previous;
    expect(() => decodeSave(encodeSave({ ...initialSaveData(), adventure }))).toThrow("最新的独立 AC");
    delete adventure.bossReviews[128];
    adventure.bossReviews[1] = adventure.attempts[1][0].id;
    expect(() => decodeSave(encodeSave({ ...initialSaveData(), adventure }))).toThrow("Boss Review");
    delete adventure.bossReviews[1];
    adventure.attempts[1].push(adventure.attempts[1][0]);
    expect(() => decodeSave(encodeSave({ ...initialSaveData(), adventure }))).toThrow("标识");
    expect(() => decodeSave(" ".repeat(SAVE_SIZE_LIMIT + 1))).toThrow("2 MB");
    expect(() => validateBattleEntry({ status: "independent", completedOn: "", minutes: NaN, note: "" })).toThrow("耗时");
  });
});
