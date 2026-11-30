import { useEffect, useMemo, useRef, useState } from "react";
import {
  MarkerType, MiniMap, ReactFlow, ViewportPortal,
} from "@xyflow/react";
import { Compass } from "lucide-react";
import { eras } from "../../types/tech";
import type { TechNode, TechStatus } from "../../types/tech";
import { techEdges } from "../../data/tech-edges";
import type { StatusMap } from "../../utils/progress";
import { DependencyEdge } from "./DependencyEdge";
import type { Dependency } from "./DependencyEdge";
import { CARD_HEIGHT, CARD_WIDTH, eraLayout, layout, mapCardBottom, MAP_INSET, ROW_STEP } from "./layout";
import { TechCard } from "./TechCard";
import type { TechFlowNode } from "./TechCard";

const nodeTypes = { technology: TechCard };
const edgeTypes = { dependency: DependencyEdge };
const mapColors: Record<TechStatus, string> = {
  locked: "#a5a9a1", available: "#7c989d", researching: "#32949c", understood: "#779681", mastered: "#bb8e48",
};
const scrollBehavior = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

interface TreeProps {
  visible: TechNode[];
  statuses: StatusMap;
  selected: string | null;
  celebrating?: string;
  focus: { id: string } | null;
  filterKey: string;
  onSelect: (id: string) => void;
  onResetFilters: () => void;
}

export function TechTree({ visible, statuses, selected, celebrating, focus, filterKey, onSelect, onResetFilters }: TreeProps) {
  const scrollArea = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [scroll, setScroll] = useState({ x: 0, y: 0 });
  const lastFocus = useRef<typeof focus>(null);
  const lastFilter = useRef<string | null>(null);
  const nodes = useMemo<TechFlowNode[]>(() => visible.map((tech) => ({
    id: tech.id,
    type: "technology",
    position: layout.get(tech.id)!,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    zIndex: 1,
    data: { tech, status: statuses.get(tech.id)!, active: selected === tech.id, celebrating: celebrating === tech.id, onSelect },
  })), [visible, statuses, selected, celebrating, onSelect]);
  const visibleIds = useMemo(() => new Set(visible.map(({ id }) => id)), [visible]);
  const edges = useMemo<Dependency[]>(() => techEdges.flatMap((edge, index) => {
    if (!visibleIds.has(edge.source) || !visibleIds.has(edge.target)) return [];
    const from = layout.get(edge.source)!;
    const to = layout.get(edge.target)!;
    const crossEra = from.era !== to.era;
    const sameColumn = from.column === to.column;
    const directVertical = sameColumn && to.y - from.y === ROW_STEP;
    const route = directVertical ? "vertical" : !crossEra && to.column === from.column + 1 ? "adjacent" : "wrap";
    const linked = selected === edge.source || selected === edge.target;
    const locked = statuses.get(edge.target) === "locked";
    const color = linked ? (locked ? "#9b7b55" : "#3a817f") : locked ? "#a7a699" : "#829f91";
    return [{
      ...edge, type: "dependency",
      sourceHandle: directVertical ? "bottom" : "outgoing",
      targetHandle: sameColumn ? "top" : "incoming",
      data: { route, track: sameColumn ? index : mapCardBottom + 16 + (crossEra ? 64 + index % 9 * 8 : index % 8 * 7) },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 12, height: 12 },
      style: { stroke: color, strokeWidth: linked ? 1.9 : 1.35, opacity: linked ? 0.9 : crossEra ? 0.36 : 0.67 },
    }];
  }), [visibleIds, selected, statuses]);

  const visibleEras = eras.filter((era) => visible.some((node) => node.era === era.id));
  const firstEra = visibleEras[0];
  const lastEra = visibleEras.at(-1);
  const origin = firstEra ? eraLayout.get(firstEra.id)!.x : 0;
  const end = lastEra ? eraLayout.get(lastEra.id)! : { x: 0, width: 0 };
  const canvasWidth = end.x + end.width - origin;
  const canvasHeight = Math.max(0, ...nodes.map(({ position }) => position.y + CARD_HEIGHT + 24),
    ...edges.map(({ data, targetHandle }) => data?.route === "wrap" && targetHandle !== "top" ? data.track + 22 : 0));

  useEffect(() => {
    const area = scrollArea.current;
    if (!area) return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = area;
      if (width && height) setSize((prior) => prior.width === width && prior.height === height ? prior : { width, height });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    measure();

    function wheel(event: WheelEvent) {
      if (!area || event.ctrlKey) return;
      const delta = event.deltaX || event.deltaY;
      if (!delta) return;
      const step = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? area.clientWidth : 1;
      event.preventDefault();
      area.scrollLeft += delta * step;
    }
    area.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); area.removeEventListener("wheel", wheel); };
  }, []);

  const viewportReady = size.width > 0 && size.height > 0;
  useEffect(() => {
    const area = scrollArea.current;
    if (!area || !viewportReady) return;
    if (focus && focus !== lastFocus.current) {
      lastFocus.current = focus;
      lastFilter.current = filterKey;
      const point = layout.get(focus.id);
      if (point) area.scrollTo({
        left: point.x - origin + (CARD_WIDTH - area.clientWidth) / 2,
        top: point.y + (CARD_HEIGHT - area.clientHeight) / 2,
        behavior: scrollBehavior(),
      });
      return;
    }
    if (lastFilter.current === filterKey) return;
    lastFilter.current = filterKey;
    const firstX = Math.min(...nodes.map(({ position }) => position.x));
    area.scrollTo({ left: nodes.length ? firstX - origin - MAP_INSET : 0, top: 0, behavior: "instant" });
  }, [viewportReady, focus, filterKey, nodes, origin]);

  return (
    <section className="map" aria-label="交互科技树">
      <div className="map-scroll" ref={scrollArea} tabIndex={0} aria-label="科技树滚动区域"
        onScroll={(event) => setScroll({ x: event.currentTarget.scrollLeft, y: event.currentTarget.scrollTop })}>
        <div className="map-content" style={{ width: canvasWidth, height: canvasHeight }}>
          {viewportReady && nodes.length > 0 && <div className="map-stage" style={size}>
            <ReactFlow<TechFlowNode, Dependency> nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
              viewport={{ x: -origin - scroll.x, y: -scroll.y, zoom: 1 }} minZoom={1} maxZoom={1}
              nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false}
              elementsSelectable={false} selectNodesOnDrag={false} panOnDrag={false} panActivationKeyCode={null}
              zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} zoomActivationKeyCode={null}
              preventScrolling={false} autoPanOnNodeFocus={false}
              proOptions={{ hideAttribution: true }} aria-label="科技与依赖关系">
              <ViewportPortal>
                {visibleEras.map((era) => {
                  const { x, width } = eraLayout.get(era.id)!;
                  return <div className="map-era" key={era.id} style={{ left: x + MAP_INSET, width: width - MAP_INSET * 3 }}>
                    <span className="map-era-roman">{era.roman}</span>
                    <span>{era.title}</span>
                    <span className="map-era-rule" />
                  </div>;
                })}
              </ViewportPortal>
              <div className="minimap-caption">科技地图</div>
              <MiniMap<TechFlowNode> ariaLabel="科技地图" nodeColor={(node) => mapColors[node.data.status]} nodeBorderRadius={7}
                maskColor="#18384926" className="tech-minimap" onClick={(_event, point) => {
                  const area = scrollArea.current;
                  if (area) area.scrollTo({
                    left: point.x - origin - area.clientWidth / 2,
                    top: point.y - area.clientHeight / 2,
                    behavior: scrollBehavior(),
                  });
                }} />
            </ReactFlow>
          </div>}
        </div>
      </div>
      {!nodes.length && <div className="map-empty"><Compass size={32} /><strong>没有符合条件的科技</strong>
        <button type="button" className="subtle-button" onClick={onResetFilters}>清除筛选</button></div>}
    </section>
  );
}
