import { describe, expect, it } from "vitest";
import { initialLearningData } from "../data/initial-progress";
import { orderedNodes, techEdges } from "../data/tech-edges";
import { techById, techNodes } from "../data/tech-nodes";
import { layout, eraLayout, CARD_HEIGHT, CARD_WIDTH, ROW_STEP } from "../components/tech-tree/layout";
import { eras } from "../types/tech";
import type { Progress } from "../types/tech";
import { topologicalOrder } from "./graph";
import { recommend, resolveStatuses, summarize, transitionProgress } from "./progress";
import { decodeSave, encodeSave, NOTE_LIMIT } from "./saves";
import { initialAdventureData } from "../types/adventure";

describe("科技内容与依赖", () => {
  it("包含七大时代与 145 项完整科技、无环依赖和无重叠节点", () => {
    expect(eras.map(({ id }) => techNodes.filter(({ era }) => era === id).length)).toEqual([19, 34, 16, 18, 20, 18, 20]);
    expect(orderedNodes).toHaveLength(145);
    expect(layout.size).toBe(145);
    const order = orderedNodes.map((node) => node.id);
    for (const edge of techEdges) expect(order.indexOf(edge.source)).toBeLessThan(order.indexOf(edge.target));
    for (const [i, node] of techNodes.entries()) {
      expect([node.description, node.why, node.how, node.what].every((text) => text.length > 10)).toBe(true);
      expect(node.interviewQuestions[0].length).toBeGreaterThan(10);
      expect(node.practiceTasks[0].length).toBeGreaterThan(10);
      expect(node.estimatedMinutes).toBeGreaterThan(0);
      const point = layout.get(node.id)!;
      for (const other of techNodes.slice(i + 1)) {
        const second = layout.get(other.id)!;
        expect(Math.abs(point.x - second.x) >= CARD_WIDTH || Math.abs(point.y - second.y) >= CARD_HEIGHT).toBe(true);
      }
    }
  });

  it("扩展数据库时代宽度，每列最多六项，后续时代继续横向排列", () => {
    const storageMap = eraLayout.get("database")!;
    const concurrencyMap = eraLayout.get("concurrency")!;
    const databasePoints = [...layout.values()].filter((point) => point.era === "database");
    expect(new Set(databasePoints.map(({ column }) => column)).size).toBe(6);
    expect(Math.max(...databasePoints.map(({ y }) => y)) - Math.min(...databasePoints.map(({ y }) => y))).toBe(5 * ROW_STEP);
    expect(databasePoints.every(({ x }) => x >= storageMap.x && x + CARD_WIDTH <= concurrencyMap.x)).toBe(true);
    expect(concurrencyMap.x).toBe(storageMap.x + storageMap.width);
  });

  const first = techById.get("java-language")!;
  it("拒绝环、重复 ID 和不存在的前置科技", () => {
    expect(() => topologicalOrder([{ ...first, prerequisites: [first.id] }])).toThrow("循环依赖");
    expect(() => topologicalOrder([first, first])).toThrow("ID 重复");
    expect(() => topologicalOrder([{ ...first, prerequisites: ["missing"] }])).toThrow("前置科技不存在");
  });
});

describe("科技研究", () => {
  const seed: Progress = {
    "java-language": "mastered", oop: "mastered", mysql: "understood", "b-tree": "understood",
    indexes: "understood", transactions: "understood", mvcc: "researching",
    mybatis: "researching", rabbitmq: "understood",
  };

  it("从零进度开始，同时保留并行学习入口", () => {
    const data = initialLearningData();
    expect(data).toEqual({ progress: {}, notes: {}, completedTasks: {} });
    const statuses = resolveStatuses(data.progress);
    expect(summarize(statuses)).toMatchObject({ researching: 0, understood: 0, mastered: 0, percent: 0 });
    expect(statuses.get("mvcc")).toBe("locked");
    expect(statuses.get("spring-boot")).toBe("locked");
    expect(statuses.get("rabbit-confirm")).toBe("locked");
    for (const id of ["java-language", "mysql", "git", "redis", "rabbitmq", "fastapi"]) expect(statuses.get(id)).toBe("available");
  });

  it("保留旧数据库存档，新课题按知识依赖解锁", () => {
    const previous = { ...initialLearningData(), progress: seed, notes: { mysql: "已有笔记" }, completedTasks: { "b-tree": [0] } };
    const data = decodeSave(encodeSave(previous));
    expect(data).toEqual({ ...previous, adventure: initialAdventureData() });
    const statuses = resolveStatuses(data.progress);
    expect(statuses.get("mysql-buffer-pool")).toBe("available");
    expect(statuses.get("mysql-dirty-pages")).toBe("locked");
    expect(statuses.get("mysql-explain")).toBe("available");
    expect(statuses.get("mysql-replication")).toBe("locked");
    expect(data.progress["mysql-buffer-pool"]).toBeUndefined();
  });

  it("其它时代的面试进阶节点根据原有知识开放，继续读取既有记录", () => {
    const previous = {
      ...initialLearningData(),
      progress: {
        ...seed, collections: "understood", jvm: "understood", threads: "understood",
        redis: "understood", "spring-boot": "understood", docker: "understood", "llm-api": "understood",
      } satisfies Progress,
      notes: { threads: "已有并发笔记", redis: "已有 Redis 笔记" },
      completedTasks: { collections: [0], docker: [0] },
    };
    const current = decodeSave(encodeSave(previous));
    expect(current).toEqual({ ...previous, adventure: initialAdventureData() });
    const statuses = resolveStatuses(current.progress);
    for (const id of [
      "java-hashmap", "concurrency-virtual-threads", "redis-cluster",
      "spring-bean-lifecycle", "kubernetes", "llm-tool-calls", "algorithms-trees-graphs",
    ]) expect(statuses.get(id)).toBe("available");
    expect(statuses.get("jvm-troubleshooting")).toBe("locked");
    expect(statuses.get("agent-durable-execution")).toBe("locked");
    expect(current.progress["llm-tool-calls"]).toBeUndefined();
  });

  it("未理解时继续锁定，理解后即可解锁后续科技", () => {
    expect(transitionProgress(seed, "mysql-locks", "mastered")).toBeNull();
    const result = transitionProgress(seed, "mvcc", "understood")!;
    expect(result.completed).toBe(true);
    expect(result.mastered).toBe(false);
    expect(result.unlocked.map(({ id }) => id)).toContain("mysql-locks");
    expect(resolveStatuses(result.next).get("mysql-locks")).toBe("available");
    expect(recommend(resolveStatuses(result.next), ["mysql-locks"])[0].id).toBe("mysql-locks");
  });

  it("仅在全部前置已理解时解锁，重新锁定会清除后代研究进度", () => {
    const result = transitionProgress(seed, "mysql", "researching")!;
    expect(result.relocked.map(({ id }) => id)).toEqual(
      expect.arrayContaining(["b-tree", "indexes", "transactions", "mvcc", "mybatis"]),
    );
    expect(result.next.mvcc).toBeUndefined();
    expect(result.next.rabbitmq).toBe("understood");
    expect(resolveStatuses(result.next).get("mysql-locks")).toBe("locked");
  });

  it("从掌握改为理解会保留后续研究，累计完成数保持一致", () => {
    const result = transitionProgress(seed, "oop", "understood")!;
    expect(result.relocked).toEqual([]);
    expect(result.unlocked).toEqual([]);
    const before = summarize(resolveStatuses(seed));
    const after = summarize(resolveStatuses(result.next));
    expect(after.completed).toBe(before.completed);
    expect(after.understood).toBe(before.understood + 1);
    expect(after.mastered).toBe(before.mastered - 1);
    expect(after.percent).toBe(Math.round(after.completed / after.total * 100));
    expect(after.total).toBe(after.locked + after.available + after.researching + after.understood + after.mastered);
  });
});

describe("JSON 存档版本与校验", () => {
  const seed = initialLearningData();
  const save = (fields: object) => JSON.stringify({ version: 1, ...seed, ...fields });

  it("保留进度、中文笔记和挑战勾选并可往返", () => {
    const data = { ...seed, notes: { mvcc: "复习快照读" }, completedTasks: { mvcc: [0] } };
    expect(decodeSave(encodeSave(data))).toEqual({ ...data, adventure: initialAdventureData() });
  });

  it.each([
    ["无法解析", "{-", "有效的 JSON"],
    ["未知版本", save({ version: 3 }), "存档版本"],
    ["缺少字段", JSON.stringify({ version: 1 }), "存档缺少"],
    ["未知科技", save({ progress: { fake: "researching" } }), "未知科技"],
    ["状态非法", save({ progress: { mysql: "locked" } }), "研究状态"],
    ["依赖冲突", save({ progress: { mvcc: "mastered" } }), "前置条件"],
    ["笔记过长", save({ notes: { mysql: "a".repeat(NOTE_LIMIT + 1) } }), "笔记无效"],
    ["任务超出范围", save({ completedTasks: { mysql: [1] } }), "实践记录"],
    ["任务重复", save({ completedTasks: { mysql: [0, 0] } }), "实践记录"],
  ])("拒绝%s的存档", (_name, raw, reason) => {
    expect(() => decodeSave(raw)).toThrow(reason);
  });
});
