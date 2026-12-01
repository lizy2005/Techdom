import { useCallback, useEffect, useMemo, useState } from "react";
import { Controls, MarkerType, ReactFlow, ReactFlowProvider, useReactFlow } from "@xyflow/react";
import { ArrowRight, Check, Crosshair, Flag, Map, Swords } from "lucide-react";
import { chapters, chapterById } from "../../data/adventure/chapters";
import { useTechStore } from "../../store/tech-store";
import { battleStatusLabels } from "../../types/adventure";
import { latestAttempt, resolveChapters, revengeProblems } from "../../utils/adventure";
import { DependencyEdge } from "../tech-tree/DependencyEdge";
import type { Dependency } from "../tech-tree/DependencyEdge";
import { ChapterCard, chapterStatusLabels } from "./ChapterCard";
import type { ChapterFlowNode } from "./ChapterCard";
import { ChapterDetail } from "./ChapterDetail";

const nodeTypes = { chapter: ChapterCard };
const edgeTypes = { dependency: DependencyEdge };

function AdventureWorkspace() {
  const data = useTechStore((state) => state.data.adventure);
  const progress = useMemo(() => resolveChapters(data), [data]);
  const revenge = useMemo(() => revengeProblems(data), [data]);
  const [selected, setSelected] = useState<string | null>(null);
  const [problemId, setProblemId] = useState<number | null>(null);
  const [tab, setTab] = useState<"map" | "revenge">("map");
  const [smallScreen] = useState(() => window.matchMedia("(max-width: 640px)").matches);
  const [focus, setFocus] = useState<{ id: string } | null>(null);
  const flow = useReactFlow<ChapterFlowNode, Dependency>();
  const select = useCallback((id: string) => { setSelected(id); setProblemId(null); }, []);
  const nodes: ChapterFlowNode[] = useMemo(() => chapters.map((chapter) => ({
    id: chapter.id, type: "chapter", position: chapter.position, width: 240, height: 92,
    data: { chapter, progress: progress.get(chapter.id)!, active: selected === chapter.id, onSelect: select },
  })), [progress, selected, select]);
  const edges: Dependency[] = useMemo(() => chapters.flatMap((chapter) => chapter.prerequisites.map((id) => ({
    id: `${id}-${chapter.id}`, source: id, target: chapter.id, type: "dependency",
    style: { stroke: progress.get(id)!.status === "completed" ? "#9b783f" : "#9daca3", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#8e998a", width: 15, height: 15 },
  }))), [progress]);
  const current = selected ? chapterById.get(selected) : undefined;
  useEffect(() => {
    if (!focus || tab !== "map") return;
    // Wait for the detail column and React Flow's ResizeObserver to settle.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const position = chapterById.get(focus.id)!.position;
        void flow.setCenter(position.x + 120, position.y + 46, { zoom: 0.95, duration: 250 });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [focus, tab, flow]);
  function locate(id: string) {
    setTab("map");
    select(id);
    setFocus({ id });
  }
  return <main className={`adventure-workspace${current ? " has-detail" : ""}`} aria-label="算法远征">
    <aside className="era-sidebar adventure-sidebar" aria-label="章节导航">
      <div className="era-nav"><h2><Flag size={15} />远征章节</h2>
        {chapters.map((chapter) => {
          const item = progress.get(chapter.id)!;
          return <button type="button" key={chapter.id} className="era-button" aria-pressed={selected === chapter.id} onClick={() => locate(chapter.id)}>
            <span className="era-button-title">{chapter.title}<small>{chapterStatusLabels[item.status]}</small></span>
            <span className="era-count">{item.status === "completed" ? <Check size={14} /> : `${item.completed}/${item.total}`}</span>
          </button>;
        })}
      </div>
    </aside>
    <section className="tree-workspace">
      <div className="adventure-toolbar">
        <div className="adventure-tabs" role="group" aria-label="远征视图">
          <button type="button" aria-pressed={tab === "map"} onClick={() => setTab("map")}><Map size={15} />章节地图</button>
          <button type="button" aria-pressed={tab === "revenge"} onClick={() => setTab("revenge")}><Swords size={15} />复仇名单 <span>{revenge.length}</span></button>
        </div>
        {tab === "map" && <button type="button" className="icon-button" title="查看完整地图" aria-label="查看完整地图" onClick={() => { void flow.fitView({ padding: 0.15, duration: 250 }); }}><Crosshair size={18} /></button>}
      </div>
      <div className="map adventure-map" hidden={tab !== "map"}>
        <ReactFlow<ChapterFlowNode, Dependency> nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          nodesDraggable={false} nodesConnectable={false} edgesFocusable={false} nodesFocusable={false}
          minZoom={0.25} maxZoom={1.4} fitView={!smallScreen} fitViewOptions={{ padding: 0.12 }}
          defaultViewport={{ x: 45, y: -15, zoom: 0.9 }}
          proOptions={{ hideAttribution: true }} aria-label="算法章节依赖地图">
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      {tab === "revenge" && <div className="revenge-list">
        <h2>复仇名单</h2><p>提示后 AC、看题解 AC 和未通过的题目会留在这里。更新为独立 AC 后移除。</p>
        {!revenge.length ? <div className="revenge-empty"><Swords size={32} /><h3>暂无待复仇题目</h3><p>从章节地图开始挑战，战绩会自动汇集到这里。</p><button type="button" className="subtle-button" onClick={() => setTab("map")}>查看章节地图<ArrowRight size={15} /></button></div>
          : <ul>{revenge.map((problem) => {
            const chapter = chapters.find((chapter) => chapter.problems.some(({ problemId: id }) => id === problem.id))!;
            return <li key={problem.id}><button type="button" onClick={() => { setSelected(chapter.id); setProblemId(problem.id); }}>
              <span><strong>{problem.id}. {problem.title}</strong><small>{chapter.title} · {problem.difficulty}</small></span>
              <span>{battleStatusLabels[latestAttempt(data, problem.id)!.status]}<ArrowRight size={15} /></span>
            </button></li>;
          })}</ul>}
      </div>}
      <div className="map-footer"><span>{[...progress.values()].filter(({ status }) => status === "completed").length}/{chapters.length} 章通关</span><span>全部前置通关后解锁 · 战绩手动填写</span></div>
    </section>
    {current && <ChapterDetail key={current.id} chapter={current} data={data} progress={progress.get(current.id)!}
      problemId={problemId} onClose={() => { setSelected(null); setProblemId(null); }} onSelect={select} />}
  </main>;
}

export function AlgorithmAdventure() {
  return <ReactFlowProvider><AdventureWorkspace /></ReactFlowProvider>;
}
