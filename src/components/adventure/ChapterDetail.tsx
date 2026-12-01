import { useEffect, useRef, useState } from "react";
import { Check, LockKeyhole, X } from "lucide-react";
import { chapterById } from "../../data/adventure/chapters";
import { problemKindLabels } from "../../types/adventure";
import type { AdventureChapter, AdventureData, ChapterProgress, ProblemKind } from "../../types/adventure";
import { ProblemBattle } from "./ProblemBattle";
import { chapterStatusLabels } from "./ChapterCard";

export function ChapterDetail({ chapter, progress, data, onClose, onSelect, problemFocus }: {
  chapter: AdventureChapter; progress: ChapterProgress; data: AdventureData;
  onClose: () => void; onSelect: (id: string) => void; problemFocus: { id: number } | null;
}) {
  const panel = useRef<HTMLElement>(null);
  const [overlay, setOverlay] = useState(() => window.matchMedia("(max-width: 1200px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1200px)");
    const update = () => setOverlay(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => { if (previous?.isConnected) previous.focus(); };
  }, [chapter.id]);
  useEffect(() => {
    if (problemFocus !== null) {
      const problem = panel.current?.querySelector<HTMLDetailsElement>(`[data-problem="${problemFocus.id}"] > details`);
      if (problem) { problem.open = true; problem.scrollIntoView({ block: "nearest" }); }
    }
  }, [problemFocus]);
  return <>
    <button type="button" className="adventure-scrim" aria-label="关闭章节详情" onClick={onClose} tabIndex={-1} />
    <aside ref={panel} className="adventure-detail" aria-labelledby="chapter-title" tabIndex={-1}
      role={overlay ? "dialog" : undefined} aria-modal={overlay || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
        if (event.key === "Tab" && overlay) {
          const targets = Array.from(panel.current?.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, summary") ?? [])
            .filter((element) => element.getClientRects().length > 0 && !element.matches(":disabled") && element.tabIndex >= 0);
          const first = targets[0];
          const last = targets.at(-1);
          if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
            event.preventDefault(); last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault(); first?.focus();
          }
        }
      }}>
      <header className="adventure-detail-heading"><div><h2 id="chapter-title">{chapter.title}</h2><p>{chapterStatusLabels[progress.status]} · {progress.completed}/{progress.total} 题完成</p></div>
        <button type="button" className="icon-button" aria-label="关闭章节详情" onClick={onClose}><X size={20} /></button>
      </header>
      <div className="adventure-detail-scroll">
        <p className="chapter-description">{chapter.description}</p>
        {chapter.prerequisites.length > 0 && <div className="chapter-prerequisites"><span>前置章节</span>{chapter.prerequisites.map((id) => <button type="button" key={id} onClick={() => onSelect(id)}>{chapterById.get(id)!.title}</button>)}</div>}
        <section className={`chapter-requirements ${progress.status === "completed" ? "is-complete" : ""}`} aria-label="章节通关要求" aria-live="polite">
          <h3>{progress.status === "completed" ? <Check size={16} /> : <LockKeyhole size={16} />}{progress.status === "completed" ? "本章已通关" : "距离通关还需要"}</h3>
          {progress.missing.length ? <ul>{progress.missing.map((item) => <li key={item}>{item}</li>)}</ul> : <p>复习、迁移与 Boss Review 均已完成，后续章节已按依赖解锁。</p>}
        </section>
        <p className="battle-help">复习题 AC 即计入进度；迁移题至少一道独立 AC；Boss 独立 AC 并确认 Review 后通关。点击题目展开记录。</p>
        {(["review", "transfer", "boss"] as ProblemKind[]).map((kind) => <section className="chapter-problems" key={kind}>
          <h3>{problemKindLabels[kind]}<small>{chapter.problems.filter((problem) => problem.kind === kind).length} 题</small></h3>
          {chapter.problems.filter((problem) => problem.kind === kind).map(({ problemId: id }) => <div key={id} data-problem={id}>
            <ProblemBattle problemId={id} kind={kind} data={data} locked={progress.status === "locked"} />
          </div>)}
        </section>)}
      </div>
    </aside>
  </>;
}
