import { useCallback, useMemo, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { Bird, ChartNoAxesColumnIncreasing, FolderOpen, Map, Swords } from "lucide-react";
import { AlgorithmAdventure } from "./components/adventure/AlgorithmAdventure";
import { chapters } from "./data/adventure/chapters";
import { problems } from "./data/adventure/problems";
import { isAccepted, latestAttempt, resolveChapters } from "./utils/adventure";
import { Dashboard, ProgressBar } from "./components/dashboard/Dashboard";
import { TechDetail } from "./components/tech-detail/TechDetail";
import { EraSidebar } from "./components/tech-tree/EraSidebar";
import { TechTree } from "./components/tech-tree/TechTree";
import { defaultFilters, TreeToolbar } from "./components/tech-tree/TreeToolbar";
import type { Filters } from "./components/tech-tree/TreeToolbar";
import { ResearchToast } from "./components/ResearchToast";
import { SaveDialog } from "./components/SaveDialog";
import { techById, techNodes } from "./data/tech-nodes";
import { useTechStore } from "./store/tech-store";
import { eras } from "./types/tech";
import { resolveStatuses, summarize } from "./utils/progress";

type View = "tree" | "dashboard" | "adventure";

export default function App() {
  const [view, setView] = useState<View>("tree");
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [selected, setSelected] = useState<string | null>(null);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [focus, setFocus] = useState<{ id: string } | null>(null);
  const [showSave, setShowSave] = useState(false);
  const progress = useTechStore((state) => state.data.progress);
  const adventure = useTechStore((state) => state.data.adventure);
  const adventureTotals = useMemo(() => ({
    completed: [...resolveChapters(adventure).values()].filter(({ status }) => status === "completed").length,
    accepted: problems.filter(({ id }) => isAccepted(latestAttempt(adventure, id))).length,
    independent: problems.filter(({ id }) => latestAttempt(adventure, id)?.status === "independent").length,
  }), [adventure]);
  const storageIssue = useTechStore((state) => state.storageIssue);
  const celebrating = useTechStore((state) => state.researchEvent?.id);
  const statuses = useMemo(() => resolveStatuses(progress), [progress]);
  const totals = useMemo(() => summarize(statuses), [statuses]);
  const visible = useMemo(() => techNodes.filter((node) =>
    (filters.era === "all" || filters.era === node.era) &&
    (filters.category === "all" || filters.category === node.category) &&
    (filters.status === "all" || filters.status === statuses.get(node.id)),
  ), [filters, statuses]);
  const current = selected ? techById.get(selected) : undefined;

  const select = useCallback((id: string) => { setSelected(id); setMobileDetail(true); }, []);

  const locate = useCallback((id: string) => {
    const node = techById.get(id);
    if (!node) return;
    const status = resolveStatuses(useTechStore.getState().data.progress).get(id);
    setFilters((previous) => ({
      era: previous.era === node.era ? previous.era : "all",
      category: previous.category === node.category ? previous.category : "all",
      status: previous.status === status ? previous.status : "all",
    }));
    setView("tree");
    setFocus({ id });
    select(id);
  }, [select]);

  function closeDetail() {
    setMobileDetail(false);
    setSelected(null);
  }

  return <div className="app-shell">
    <header className="app-header">
      <a href="#tech-tree" className="brand" onClick={(event) => { event.preventDefault(); setView("tree"); }}>
        <span className="brand-mark"><Bird size={23} strokeWidth={1.7} /></span>
        <span>Penguin <strong>Civilization</strong></span>
      </a>
      <nav className="main-nav" aria-label="页面导航">
        <button type="button" aria-current={view === "tree" ? "page" : undefined} onClick={() => setView("tree")}><Map size={17} />科技树</button>
        <button type="button" aria-current={view === "dashboard" ? "page" : undefined} onClick={() => setView("dashboard")}><ChartNoAxesColumnIncreasing size={17} />文明总览</button>
        <button type="button" aria-current={view === "adventure" ? "page" : undefined} onClick={() => setView("adventure")}><Swords size={17} />算法远征</button>
      </nav>
      <button type="button" className="save-trigger" onClick={() => setShowSave(true)}><FolderOpen size={17} />学习存档</button>
    </header>

    <section className="hero" aria-labelledby="app-title">
      <div className="hero-title">
        <h1 id="app-title">{view === "adventure" ? "算法远征" : "Java 后端科技树"}</h1>
        <p className="hero-summary">{view === "adventure" ? `${chapters.length} 个章节 · Hot 100 二周目 · ${problems.length} 道题` : `${eras.length} 个时代 · ${totals.total} 项科技`}</p>
      </div>
      {view === "adventure" ? <div className="hero-progress">
        <div className="hero-progress-top"><span>章节通关进度</span><strong>{Math.round(adventureTotals.completed / chapters.length * 100)}<small>%</small></strong></div>
        <div className="progress-track"><span className="progress-mastered" style={{ width: `${adventureTotals.completed / chapters.length * 100}%` }} /></div>
        <div className="hero-progress-legend"><span>{adventureTotals.completed}/{chapters.length} 章通关</span><span>{adventureTotals.independent} 独立 AC</span><span>{adventureTotals.accepted}/{problems.length} 已 AC</span></div>
      </div> : <div className="hero-progress">
        <div className="hero-progress-top"><span>总体研究进度</span><strong>{totals.percent}<small>%</small></strong></div>
        <ProgressBar {...totals} />
        <div className="hero-progress-legend">
          <span><i className="hero-dot mastered" />{totals.mastered} 已掌握</span>
          <span><i className="hero-dot understood" />{totals.understood} 已理解</span>
          <span>{totals.completed} / {totals.total}</span>
        </div>
      </div>}
    </section>

    {storageIssue && <div className="storage-notice" role="alert">{storageIssue}</div>}

    <div hidden={view !== "tree"} className="workspace">
      <EraSidebar selected={filters.era} statuses={statuses} onSelect={(era) => setFilters({ ...filters, era })} />
      <main className="tree-workspace" id="tech-tree">
        <TreeToolbar filters={filters} count={visible.length} setFilters={setFilters} onLocate={locate} />
        <ReactFlowProvider>
          <TechTree visible={visible} statuses={statuses} selected={selected} celebrating={celebrating}
            focus={view === "tree" ? focus : null} filterKey={[filters.era, filters.category, filters.status].join("/")}
            onSelect={select} onResetFilters={() => setFilters(defaultFilters)} />
        </ReactFlowProvider>
        <div className="map-footer"><span>滚轮左右移动</span><span>连线指向后续科技</span></div>
      </main>
      {current && <div className={"detail-slot" + (mobileDetail ? " mobile-open" : "")}>
        <button type="button" className="mobile-scrim" aria-label="关闭详情面板" onClick={closeDetail} />
        <TechDetail key={current.id} tech={current} statuses={statuses} onClose={closeDetail} onLocate={locate} />
      </div>}
    </div>
    {view === "dashboard" && <Dashboard statuses={statuses} onLocate={locate} />}
    {view === "adventure" && <AlgorithmAdventure />}
    <ResearchToast onLocate={locate} />
    {showSave && <SaveDialog onClose={() => setShowSave(false)} />}
  </div>;
}
