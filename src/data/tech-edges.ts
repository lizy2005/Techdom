import { techNodes } from "./tech-nodes";
import { topologicalOrder } from "../utils/graph";

export const orderedNodes = topologicalOrder(techNodes);
export const techEdges = techNodes.flatMap((node) => node.prerequisites.map((source) => ({
  id: source + "--" + node.id, source, target: node.id,
})));

export const successorsById = new Map(techNodes.map((node) => [
  node.id, techNodes.filter((candidate) => candidate.prerequisites.includes(node.id)),
]));
