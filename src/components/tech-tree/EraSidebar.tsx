import { ChevronRight, Map, Route } from "lucide-react";
import { techNodes } from "../../data/tech-nodes";
import { eras, statusLabels } from "../../types/tech";
import type { EraId, TechStatus } from "../../types/tech";
import { summarize } from "../../utils/progress";
import type { StatusMap } from "../../utils/progress";
import { eraIcons } from "../icons";

const legendOrder: TechStatus[] = ["mastered", "understood", "researching", "available", "locked"];

export function EraSidebar({ selected, statuses, onSelect }: {
  selected: EraId | "all";
  statuses: StatusMap;
  onSelect: (era: EraId | "all") => void;
}) {
  return (
    <aside className="era-sidebar" aria-label="时代筛选">
      <nav className="era-nav" aria-label="研究时代">
        <h2><Map size={15} />研究时代</h2>
        <button type="button" className="era-button era-all" aria-pressed={selected === "all"} onClick={() => onSelect("all")}>
          <span className="era-button-icon"><Route size={17} /></span>
          <span>全部时代</span><ChevronRight size={14} className="era-arrow" />
        </button>
        {eras.map((era) => {
          const Icon = eraIcons[era.id];
          const { completed, total } = summarize(statuses, techNodes.filter((tech) => tech.era === era.id).map(({ id }) => id));
          return <button type="button" className="era-button" key={era.id} aria-pressed={selected === era.id} onClick={() => onSelect(era.id)}>
            <span className="era-button-icon"><Icon size={16} strokeWidth={1.7} /></span>
            <span className="era-button-title"><small>时代 {era.roman}</small>{era.title}</span>
            <span className="era-count">{completed}/{total}</span>
          </button>;
        })}
      </nav>
      <section className="era-legend" aria-label="研究状态图例">
        <h2>研究状态</h2>
        <div className="legend-items">
          {legendOrder.map((status) => <span key={status}><i className={"state-dot state-" + status} />{statusLabels[status]}</span>)}
        </div>
      </section>
    </aside>
  );
}
