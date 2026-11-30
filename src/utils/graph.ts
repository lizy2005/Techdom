import type { TechNode } from "../types/tech";

export function topologicalOrder(nodes: TechNode[]): TechNode[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  if (byId.size !== nodes.length) throw new Error("科技 ID 重复。");

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const order: TechNode[] = [];

  function visit(node: TechNode) {
    if (visited.has(node.id)) return;
    if (visiting.has(node.id)) throw new Error("发现循环依赖：" + node.id);

    visiting.add(node.id);
    for (const id of node.prerequisites) {
      const prerequisite = byId.get(id);
      if (!prerequisite) throw new Error("前置科技不存在：" + id);
      visit(prerequisite);
    }
    visiting.delete(node.id);
    visited.add(node.id);
    order.push(node);
  }

  nodes.forEach(visit);
  return order;
}
