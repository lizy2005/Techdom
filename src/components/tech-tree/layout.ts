import { orderedNodes } from "../../data/tech-edges";
import { eras } from "../../types/tech";

export const CARD_WIDTH = 210;
export const CARD_HEIGHT = 70;
export const COLUMN_STEP = 267;
export const ROW_STEP = 97;
export const ERA_WIDTH = 554;
export const MAP_TOP = 89;
const LEFT = 26;

const preferredRows: Record<string, string[][]> = {
  java: [
    ["java-language", "exceptions", "jvm"],
    ["oop", "collections", "generics-reflection"],
  ],
  database: [
    ["mysql", "b-tree", "transactions", "mvcc", "mysql-logs"],
    ["indexes", "sql-optimization", "mysql-locks", "deadlocks"],
  ],
};

export const layout = new Map<string, { x: number; y: number; column: number; era: number }>();

for (const [eraIndex, era] of eras.entries()) {
  const ids = orderedNodes.filter((node) => node.era === era.id).map(({ id }) => id);
  const featured = preferredRows[era.id];
  const split = Math.ceil(ids.length / 2);
  const columns = featured
    ? [featured[0].filter((id) => ids.includes(id)), [...featured[1].filter((id) => ids.includes(id)),
      ...ids.filter((id) => !featured.flat().includes(id))]]
    : [ids.slice(0, split), ids.slice(split)];

  columns.forEach((column, i) => column.forEach((id, row) => layout.set(id, {
    x: LEFT + eraIndex * ERA_WIDTH + i * COLUMN_STEP,
    y: MAP_TOP + row * ROW_STEP,
    column: eraIndex * 2 + i,
    era: eraIndex,
  })));
}
