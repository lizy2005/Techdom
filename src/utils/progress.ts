import { orderedNodes, successorsById } from "../data/tech-edges";
import { techById, techNodes } from "../data/tech-nodes";
import type { EditableStatus, Progress, TechStatus } from "../types/tech";

export type StatusMap = ReadonlyMap<string, TechStatus>;

export function reachesUnderstanding(status: TechStatus | undefined) {
  return status === "understood" || status === "mastered";
}

export function resolveStatuses(progress: Progress): StatusMap {
  const statuses = new Map<string, TechStatus>();
  for (const node of orderedNodes) {
    const unlocked = node.prerequisites.every((id) => reachesUnderstanding(statuses.get(id)));
    statuses.set(node.id, unlocked ? progress[node.id] ?? "available" : "locked");
  }
  return statuses;
}

export function transitionProgress(progress: Progress, id: string, state: EditableStatus) {
  const before = resolveStatuses(progress);
  if (!techById.has(id) || before.get(id) === "locked") return null;

  const next = { ...progress };
  if (state === "available") delete next[id];
  else next[id] = state;

  const after = resolveStatuses(next);
  const relocked = techNodes.filter((node) => after.get(node.id) === "locked" && next[node.id] !== undefined);
  for (const node of relocked) delete next[node.id];

  return {
    next,
    relocked,
    unlocked: techNodes.filter((node) => before.get(node.id) === "locked" && after.get(node.id) === "available"),
    completed: reachesUnderstanding(state) && !reachesUnderstanding(before.get(id)),
    mastered: state === "mastered" && before.get(id) !== "mastered",
  };
}

export function summarize(statuses: StatusMap, ids = techNodes.map(({ id }) => id)) {
  const totals: Record<TechStatus, number> = {
    locked: 0, available: 0, researching: 0, understood: 0, mastered: 0,
  };
  for (const id of ids) {
    const status = statuses.get(id);
    if (status) totals[status]++;
  }
  const total = ids.length;
  const completed = totals.understood + totals.mastered;
  return { ...totals, total, completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

export function recommend(statuses: StatusMap, preferred: string[] = [], exclude?: string) {
  const preferredSet = new Set(preferred);
  return techNodes
    .filter(({ id }) => id !== exclude && (statuses.get(id) === "researching" || statuses.get(id) === "available"))
    .sort((a, b) => {
      const rank = (id: string) => preferredSet.has(id) ? 2 : statuses.get(id) === "researching" ? 1 : 0;
      return rank(b.id) - rank(a.id) ||
        (successorsById.get(b.id)?.length ?? 0) - (successorsById.get(a.id)?.length ?? 0);
    });
}
