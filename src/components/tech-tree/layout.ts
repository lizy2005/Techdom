import { orderedNodes } from "../../data/tech-edges";
import { eras } from "../../types/tech";
import type { EraId } from "../../types/tech";

export const CARD_WIDTH = 210;
export const CARD_HEIGHT = 70;
export const COLUMN_STEP = 267;
export const ROW_STEP = 97;
export const MAP_TOP = 89;
export const MAP_INSET = 26;

const maxRows = 6;
const preferredColumns: Partial<Record<EraId, string[][]>> = {
  java: [
    ["java-language", "exceptions", "jvm"],
    ["oop", "collections", "generics-reflection"],
  ],
  database: [
    ["mysql", "b-tree", "transactions", "mysql-logs", "mysql-storage-engines", "mysql-connection-pool"],
    ["indexes", "mysql-buffer-pool", "mvcc", "mysql-dirty-pages", "mysql-checkpoint", "mysql-doublewrite"],
    ["mysql-explain", "mysql-index-design", "sql-optimization", "mysql-optimizer", "mysql-primary-keys", "mysql-2pc-recovery"],
    ["mysql-slow-queries", "mysql-pagination", "mysql-lock-modes", "mysql-locks", "mysql-join-sort", "mysql-metadata-locks"],
    ["mysql-replication", "mysql-lock-diagnostics", "mysql-replication-lag", "mysql-semisync", "deadlocks", "mysql-long-transactions"],
    ["mysql-sharding", "mysql-read-write-splitting", "mysql-high-availability", "mysql-optimistic-locking"],
  ],
};

export const layout = new Map<string, { x: number; y: number; column: number; era: EraId }>();
export const eraLayout = new Map<EraId, { x: number; width: number }>();

let eraX = 0;
let firstColumn = 0;
for (const era of eras) {
  const ids = orderedNodes.filter((node) => node.era === era.id).map(({ id }) => id);
  const columns = (preferredColumns[era.id] ?? []).map((column) => column.filter((id) => ids.includes(id)));
  const placed = new Set(columns.flat());
  const remaining = ids.filter((id) => !placed.has(id));
  const rows = columns.length ? maxRows : Math.min(maxRows, Math.max(1, Math.ceil(ids.length / 2)));
  for (let i = 0; i < remaining.length; i += rows) columns.push(remaining.slice(i, i + rows));

  columns.forEach((column, i) => column.forEach((id, row) => layout.set(id, {
    x: eraX + MAP_INSET + i * COLUMN_STEP,
    y: MAP_TOP + row * ROW_STEP,
    column: firstColumn + i,
    era: era.id,
  })));

  const width = columns.length * COLUMN_STEP + 20;
  eraLayout.set(era.id, { x: eraX, width });
  eraX += width;
  firstColumn += columns.length;
}

export const mapCardBottom = Math.max(...Array.from(layout.values(), ({ y }) => y + CARD_HEIGHT));
