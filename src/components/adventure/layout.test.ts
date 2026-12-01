import { describe, expect, it } from "vitest";
import { chapters } from "../../data/adventure/chapters";
import { orderedProblems, problemMapSize, problemPosition, PROBLEM_HEIGHT, PROBLEM_WIDTH } from "./layout";

describe("一题一框地图布局", () => {
  it("全部 118 个题框位于各自的章节小地图内，题框之间不重叠", () => {
    expect(chapters.reduce((count, chapter) => count + chapter.problems.length, 0)).toBe(118);
    for (const chapter of chapters) {
      const group = problemMapSize(chapter);
      const points = orderedProblems(chapter).map((_, index) => problemPosition(index));
      for (const [index, point] of points.entries()) {
        expect(point.x).toBeGreaterThan(0);
        expect(point.y).toBeGreaterThan(0);
        expect(point.x + PROBLEM_WIDTH).toBeLessThan(group.width);
        expect(point.y + PROBLEM_HEIGHT).toBeLessThan(group.height);
        for (const other of points.slice(index + 1)) {
          expect(Math.abs(point.x - other.x) >= PROBLEM_WIDTH || Math.abs(point.y - other.y) >= PROBLEM_HEIGHT).toBe(true);
        }
      }
    }
  });
  it("每章独立从原点布局，顺序为复习、迁移、Boss，长章节自动增高", () => {
    for (const chapter of chapters) {
      const ordered = orderedProblems(chapter);
      const transfer = ordered.findIndex(({ kind }) => kind === "transfer");
      const boss = ordered.findIndex(({ kind }) => kind === "boss");
      expect(ordered.slice(0, transfer).every(({ kind }) => kind === "review")).toBe(true);
      expect(boss).toBeGreaterThan(transfer);
      expect(ordered.map(({ problemId }) => problemId).sort()).toEqual(chapter.problems.map(({ problemId }) => problemId).sort());
    }
    expect(problemPosition(0)).toEqual({ x: 16, y: 16 });
    expect(problemMapSize(chapters.find(({ id }) => id === "binary-tree")!).height).toBeGreaterThan(problemMapSize(chapters[0]).height);
  });
});
