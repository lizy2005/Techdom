import { BaseEdge, getSmoothStepPath } from "@xyflow/react";
import type { Edge, EdgeProps } from "@xyflow/react";

export type Dependency = Edge<{ route: "adjacent" | "vertical" | "wrap"; track: number }, "dependency">;

type Point = [number, number];

function roundedPath(points: Point[]) {
  let path = "M " + points[0].join(" ");
  for (let index = 1; index < points.length - 1; index++) {
    const [x, y] = points[index];
    const [prevX, prevY] = points[index - 1];
    const [nextX, nextY] = points[index + 1];
    const entering = Math.hypot(x - prevX, y - prevY);
    const leaving = Math.hypot(nextX - x, nextY - y);
    if (!entering || !leaving) {
      path += " L " + x + " " + y;
      continue;
    }
    const radius = Math.min(9, entering / 2, leaving / 2);
    path += " L " + (x + (prevX - x) * radius / entering) + " " + (y + (prevY - y) * radius / entering);
    path += " Q " + x + " " + y + " " + (x + (nextX - x) * radius / leaving) + " " + (y + (nextY - y) * radius / leaving);
  }
  return path + " L " + points.at(-1)!.join(" ");
}

export function DependencyEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style, markerEnd, data }: EdgeProps<Dependency>) {
  let path: string;
  if (data?.route === "wrap") {
    const toTop = targetPosition === "top";
    const outside = sourceX + 17 + data.track % 4 * 4;
    const into = toTop ? targetX : targetX - 18 - data.track % 4 * 4;
    const trackY = toTop ? targetY - 12 : data.track;
    const points: Point[] = [[sourceX, sourceY], [outside, sourceY], [outside, trackY], [into, trackY]];
    if (!toTop) points.push([into, targetY]);
    points.push([targetX, targetY]);
    path = roundedPath(points);
  } else {
    [path] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition,
      borderRadius: 9, offset: data?.route === "vertical" ? 8 : 15 + (data?.track ?? 0) % 3 * 7 });
  }
  return <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} interactionWidth={0} />;
}
