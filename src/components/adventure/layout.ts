import type { AdventureChapter, ProblemKind } from "../../types/adventure";

export const PROBLEM_WIDTH = 244;
export const PROBLEM_HEIGHT = 104;
export const PROBLEM_MAP_WIDTH = PROBLEM_WIDTH * 2 + 16 + 32;
const ROW_STEP = PROBLEM_HEIGHT + 16;
const kindOrder: Record<ProblemKind, number> = { review: 0, transfer: 1, boss: 2 };

export function orderedProblems(chapter: AdventureChapter) {
  return [...chapter.problems].sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind]);
}

export function problemPosition(index: number) {
  return { x: 16 + index % 2 * (PROBLEM_WIDTH + 16), y: 16 + Math.floor(index / 2) * ROW_STEP };
}

export function problemMapSize(chapter: AdventureChapter) {
  return { width: PROBLEM_MAP_WIDTH, height: 32 + Math.ceil(chapter.problems.length / 2) * ROW_STEP };
}
