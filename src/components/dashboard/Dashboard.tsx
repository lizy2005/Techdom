import { ArrowUpRight, BookOpen, FlaskConical, Medal, Route } from "lucide-react";
import { techNodes } from "../../data/tech-nodes";
import { eras, statusLabels } from "../../types/tech";
import type { TechNode } from "../../types/tech";
import { recommend, summarize } from "../../utils/progress";
import type { StatusMap } from "../../utils/progress";
import { eraIcons, techIcon } from "../icons";

export function ProgressBar({ understood, mastered, total }: { understood: number; mastered: number; total: number }) {
  return <div className="progress-track" role="meter" aria-label="研究完成度" aria-valuemin={0} aria-valuemax={total} aria-valuenow={understood + mastered}>
    <span className="progress-mastered" style={{ width: mastered / total * 100 + "%" }} />
    <span className="progress-understood" style={{ width: understood / total * 100 + "%" }} />
  </div>;
}

export function Dashboard({ statuses, onLocate }: { statuses: StatusMap; onLocate: (id: string) => void }) {
  const totals = summarize(statuses);
  const active = techNodes.filter(({ id }) => statuses.get(id) === "researching");
  const recommendations = recommend(statuses).slice(0, 5);
  const metrics = [
    { title: "已理解", value: totals.understood, icon: BookOpen, status: "understood" },
    { title: "已掌握", value: totals.mastered, icon: Medal, status: "mastered" },
    { title: "正在研究", value: totals.researching, icon: FlaskConical, status: "researching" },
    { title: "可开始研究", value: totals.available, icon: Route, status: "available" },
  ];

  function item(node: TechNode) {
    const Icon = techIcon(node);
    return <button type="button" className="dashboard-tech" key={node.id} onClick={() => onLocate(node.id)}>
      <Icon size={18} /><span>{node.title}</span><small>{statusLabels[statuses.get(node.id)!]}</small><ArrowUpRight size={15} />
    </button>;
  }

  return <main className="dashboard">
    <div className="dashboard-inner">
      <header className="dashboard-heading"><h2>文明总览</h2><p>完成率 =（已理解 + 已掌握）÷ 科技总数。每项科技计入当前状态一次。</p></header>
      <div className="dashboard-metrics">
        {metrics.map(({ title, value, icon: Icon, status }) => <div className="metric-card" key={title}>
          <span className={"metric-icon state-" + status}><Icon size={19} /></span>
          <div><span>{title}</span><strong>{value}</strong></div>
        </div>)}
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-panel era-progress">
          <h3>时代进度</h3>
          {eras.map((era) => {
            const Icon = eraIcons[era.id];
            const summary = summarize(statuses, techNodes.filter((node) => node.era === era.id).map(({ id }) => id));
            return <div className="era-progress-row" key={era.id}>
              <span><Icon size={17} />{era.title}</span>
              <ProgressBar {...summary} />
              <small>{summary.completed}/{summary.total}</small><strong>{summary.percent}%</strong>
            </div>;
          })}
        </section>
        <div className="dashboard-lists">
          <section className="dashboard-panel">
            <h3>推荐研究方向</h3>
            <p>优先继续正在研究的科技，并优先展示能为更多科技打下基础的课题。</p>
            {recommendations.length ? recommendations.map(item) : <p>全部科技已达到「已理解」或以上。</p>}
          </section>
          <section className="dashboard-panel">
            <h3>正在研究</h3>
            {active.length ? active.map(item) : <p>当前没有研究中的科技。</p>}
          </section>
        </div>
      </div>
    </div>
  </main>;
}
