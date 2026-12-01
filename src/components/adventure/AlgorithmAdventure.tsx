import { useCallback, useEffect, useMemo, useState } from "react";
import { Controls, MarkerType, MiniMap, ReactFlow, ReactFlowProvider, useReactFlow } from "@xyflow/react";
import { ArrowRight, Check, Crosshair, Flag, Map, Network, Swords } from "lucide-react";
import { chapters, chapterById } from "../../data/adventure/chapters";
import { problemById } from "../../data/adventure/problems";
import { useTechStore } from "../../store/tech-store";
import { battleStatusLabels } from "../../types/adventure";
import { latestAttempt, resolveChapters, revengeProblems } from "../../utils/adventure";
import { DependencyEdge } from "../tech-tree/DependencyEdge";
import type { Dependency } from "../tech-tree/DependencyEdge";
import { ChapterCard, chapterStatusLabels } from "./ChapterCard";
import type { ChapterFlowNode } from "./ChapterCard";
import { ChapterDetail } from "./ChapterDetail";
import { ProblemCard } from "./ProblemCard";
import type { ProblemFlowNode } from "./ProblemCard";
import { PROBLEM_MAP_WIDTH, orderedProblems, problemMapSize, problemPosition, PROBLEM_HEIGHT, PROBLEM_WIDTH } from "./layout";

type AdventureFlowNode = ChapterFlowNode | ProblemFlowNode;
type MapTab = "map" | "overview" | "revenge";
const nodeTypes = { chapter: ChapterCard, problem: ProblemCard };
const edgeTypes = { dependency: DependencyEdge };

function AdventureWorkspace() {
  const data = useTechStore((state) => state.data.adventure);
  const progress = useMemo(() => resolveChapters(data), [data]);
  const revenge = useMemo(() => revengeProblems(data), [data]);
  const [activeChapterId, setActiveChapterId] = useState("hash");
  const [selected, setSelected] = useState<string | null>(null);
  const [problemFocus, setProblemFocus] = useState<{ id: number } | null>(null);
  const [tab, setTab] = useState<MapTab>("map");
  const [focus, setFocus] = useState<{ problemId?: number }>({});
  const flow = useReactFlow<AdventureFlowNode, Dependency>();
  const activeChapter = chapterById.get(activeChapterId)!;
  const activeProgress = progress.get(activeChapterId)!;
  const openChapter = useCallback((id: string) => {
    setActiveChapterId(id); setSelected(null); setProblemFocus(null); setTab("map"); setFocus({});
  }, []);
  const selectProblem = useCallback((chapterId: string, id: number) => {
    setActiveChapterId(chapterId); setSelected(chapterId); setProblemFocus({ id });
    setTab("map"); setFocus({ problemId: id });
  }, []);
  const nodes = useMemo<AdventureFlowNode[]>(() => tab === "overview"
    ? chapters.map((chapter): ChapterFlowNode => ({
      id: chapter.id, type: "chapter", position: chapter.position, width: 240, height: 92,
      selectable: false,
      data: { chapter, progress: progress.get(chapter.id)!, active: chapter.id === activeChapterId, onSelect: openChapter },
    }))
    : orderedProblems(activeChapter).map(({ problemId, kind }, index): ProblemFlowNode => {
      const attempt = latestAttempt(data, problemId);
      return {
        id: `problem-${problemId}`, type: "problem", position: problemPosition(index),
        width: PROBLEM_WIDTH, height: PROBLEM_HEIGHT, selectable: false,
        data: { problem: problemById.get(problemId)!, chapterId: activeChapter.id, kind,
          status: attempt?.status ?? "not-started", locked: activeProgress.status === "locked",
          reviewed: Boolean(attempt && data.bossReviews[problemId] === attempt.id),
          active: selected === activeChapter.id && problemFocus?.id === problemId, onSelect: selectProblem },
      };
    }), [tab, activeChapter, activeChapterId, activeProgress, data, progress, selected, problemFocus, openChapter, selectProblem]);
  const edges = useMemo<Dependency[]>(() => tab === "overview" ? chapters.flatMap((chapter) => chapter.prerequisites.map((id) => ({
    id: `${id}-${chapter.id}`, source: id, target: chapter.id, type: "dependency",
    style: { stroke: progress.get(id)!.status === "completed" ? "#9b783f" : "#9daca3", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#8e998a", width: 15, height: 15 },
  }))) : [], [tab, progress]);
  const current = selected ? chapterById.get(selected) : undefined;
  useEffect(() => {
    if (tab === "revenge") return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (tab === "overview") { void flow.fitView({ padding: 0.12, duration: 250 }); return; }
        const mobile = window.matchMedia("(max-width: 640px)").matches;
        const map = document.querySelector(".adventure-map");
        const width = map?.clientWidth ?? 800;
        const height = map?.clientHeight ?? 500;
        const zoom = mobile ? 0.9 : Math.min(1, (width - 48) / PROBLEM_MAP_WIDTH);
        if (focus.problemId !== undefined) {
          const index = orderedProblems(activeChapter).findIndex(({ problemId }) => problemId === focus.problemId);
          if (index >= 0) {
            const point = problemPosition(index);
            void flow.setCenter(point.x + PROBLEM_WIDTH / 2, point.y + PROBLEM_HEIGHT / 2, { zoom, duration: 250 });
            return;
          }
        }
        const size = problemMapSize(activeChapter);
        void flow.setViewport({
          x: mobile ? 12 : (width - size.width * zoom) / 2,
          y: Math.max(16, (height - size.height * zoom) / 2), zoom,
        }, { duration: 250 });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [focus, tab, flow, activeChapter, selected]);
  function switchTab(next: MapTab) { setTab(next); setSelected(null); setProblemFocus(null); setFocus({}); }
  return <main className={`adventure-workspace${current ? " has-detail" : ""}`} aria-label="算法远征">
    <aside className="era-sidebar adventure-sidebar" aria-label="章节导航">
      <div className="era-nav"><h2><Flag size={15} />远征章节</h2>
        {chapters.map((chapter) => {
          const item = progress.get(chapter.id)!;
          return <button type="button" key={chapter.id} className="era-button" aria-pressed={activeChapterId === chapter.id} onClick={() => openChapter(chapter.id)}>
            <span className="era-button-title">{chapter.title}<small>{chapterStatusLabels[item.status]}</small></span>
            <span className="era-count">{item.status === "completed" ? <Check size={14} /> : `${item.completed}/${item.total}`}</span>
          </button>;
        })}
      </div>
    </aside>
    <section className="tree-workspace">
      <div className="adventure-toolbar">
        <div className="adventure-tabs" role="group" aria-label="远征视图">
          <button type="button" aria-pressed={tab === "map"} onClick={() => switchTab("map")}><Map size={15} />本章地图</button>
          <button type="button" aria-pressed={tab === "overview"} onClick={() => switchTab("overview")}><Network size={15} />章节总览</button>
          <button type="button" aria-pressed={tab === "revenge"} onClick={() => switchTab("revenge")}><Swords size={15} />复仇名单 <span>{revenge.length}</span></button>
        </div>
        {tab !== "revenge" && <button type="button" className="icon-button" title={tab === "map" ? "查看本章全图" : "查看章节全图"}
          aria-label={tab === "map" ? "查看本章全图" : "查看章节全图"} onClick={() => { void flow.fitView({ padding: 0.15, duration: 250 }); }}><Crosshair size={18} /></button>}
      </div>
      {tab === "map" && <section className="chapter-map-summary" aria-labelledby="chapter-map-title">
        <div className="chapter-map-title"><h2 id="chapter-map-title">{activeChapter.title}</h2><span>{chapterStatusLabels[activeProgress.status]} · {activeProgress.completed}/{activeProgress.total} 题</span>
          <button type="button" className="subtle-button" onClick={() => { setSelected(activeChapterId); setProblemFocus(null); }}>通关要求</button></div>
        <p>{activeChapter.description}</p>
        {activeChapter.prerequisites.length > 0 && <div className="chapter-map-prerequisites"><span>前置章节</span>{activeChapter.prerequisites.map((id) => <button key={id} type="button" onClick={() => openChapter(id)}>
          {chapterById.get(id)!.title} · {chapterStatusLabels[progress.get(id)!.status]}
        </button>)}</div>}
      </section>}
      <div className="map adventure-map" hidden={tab === "revenge"}>
        <ReactFlow<AdventureFlowNode, Dependency> nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          nodesDraggable={false} nodesConnectable={false} edgesFocusable={false} nodesFocusable={false}
          minZoom={0.15} maxZoom={1.4} onInit={() => setFocus({})}
          proOptions={{ hideAttribution: true }} aria-label={tab === "overview" ? "算法章节依赖地图" : `${activeChapter.title}题目地图`}>
          <Controls showInteractive={false} />
          <MiniMap<AdventureFlowNode> ariaLabel={tab === "overview" ? "章节总览小地图" : `${activeChapter.title}小地图`} pannable zoomable
            className="adventure-minimap" nodeColor={(node) => node.type === "chapter" ? "#b4bdad" : node.data.locked ? "#a5a9a1" : node.data.status === "independent" ? "#bb8e48" : "#52888c"}
            maskColor="#18384926" />
        </ReactFlow>
      </div>
      {tab === "revenge" && <div className="revenge-list">
        <h2>复仇名单</h2><p>提示后 AC、看题解 AC 和未通过的题目会留在这里。更新为独立 AC 后移除。</p>
        {!revenge.length ? <div className="revenge-empty"><Swords size={32} /><h3>暂无待复仇题目</h3><p>从本章地图开始挑战，战绩会自动汇集到这里。</p><button type="button" className="subtle-button" onClick={() => switchTab("map")}>查看本章地图<ArrowRight size={15} /></button></div>
          : <ul>{revenge.map((problem) => {
            const chapter = chapters.find((chapter) => chapter.problems.some(({ problemId: id }) => id === problem.id))!;
            return <li key={problem.id}><button type="button" onClick={() => selectProblem(chapter.id, problem.id)}>
              <span><strong>{problem.id}. {problem.title}</strong><small>{chapter.title} · {problem.difficulty}</small></span>
              <span>{battleStatusLabels[latestAttempt(data, problem.id)!.status]}<ArrowRight size={15} /></span>
            </button></li>;
          })}</ul>}
      </div>}
      <div className="map-footer"><span>{[...progress.values()].filter(({ status }) => status === "completed").length}/{chapters.length} 章通关</span><span>{tab === "overview" ? "点击章节进入独立小地图" : "一题一框 · 点击题目记录战绩"}</span></div>
    </section>
    {current && <ChapterDetail key={current.id} chapter={current} data={data} progress={progress.get(current.id)!}
      problemFocus={problemFocus} onClose={() => { setSelected(null); setProblemFocus(null); }} onSelect={openChapter} />}
  </main>;
}

export function AlgorithmAdventure() {
  return <ReactFlowProvider><AdventureWorkspace /></ReactFlowProvider>;
}
