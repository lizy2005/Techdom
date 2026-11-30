import { useState } from "react";
import { ArrowDownRight, ArrowRight, BookOpen, Check, ChevronDown, Clock3, FlaskConical, LockKeyhole, NotebookPen, X } from "lucide-react";
import { successorsById } from "../../data/tech-edges";
import { techById } from "../../data/tech-nodes";
import { useTechStore } from "../../store/tech-store";
import { eras, statusLabels } from "../../types/tech";
import type { EditableStatus, TechNode } from "../../types/tech";
import { reachesUnderstanding, transitionProgress } from "../../utils/progress";
import type { StatusMap } from "../../utils/progress";
import { NOTE_LIMIT } from "../../utils/saves";
import { techIcon } from "../icons";

const tabList = [
  { id: "knowledge", text: "知识概览", icon: BookOpen },
  { id: "challenge", text: "实践挑战", icon: FlaskConical },
  { id: "notes", text: "学习笔记", icon: NotebookPen },
] as const;
type Tab = (typeof tabList)[number]["id"];

const editable: EditableStatus[] = ["available", "researching", "understood", "mastered"];
const emptyTasks: number[] = [];

export function TechDetail({ tech, statuses, onClose, onLocate }: {
  tech: TechNode; statuses: StatusMap; onClose: () => void; onLocate: (id: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("knowledge");
  const [pending, setPending] = useState<EditableStatus | null>(null);
  const data = useTechStore((state) => state.data);
  const setStatus = useTechStore((state) => state.setStatus);
  const setNote = useTechStore((state) => state.setNote);
  const toggleTask = useTechStore((state) => state.toggleTask);
  const note = data.notes[tech.id] ?? "";
  const completedTasks = data.completedTasks[tech.id] ?? emptyTasks;
  const status = statuses.get(tech.id)!;
  const era = eras.find(({ id }) => tech.era === id)!;
  const Icon = techIcon(tech);
  const successors = successorsById.get(tech.id) ?? [];
  const preview = pending && transitionProgress(data.progress, tech.id, pending);
  const nextStatus = status === "available" ? "researching" : status === "researching" ? "understood" : "mastered";

  function change(next: EditableStatus) {
    if (next === status) return;
    const result = transitionProgress(data.progress, tech.id, next);
    if (result?.relocked.length) setPending(next);
    else {
      setStatus(tech.id, next);
      setPending(null);
    }
  }

  return (
    <aside className="tech-detail" aria-label="科技详情">
      <div className="detail-top">
        <div className="detail-topline">
          <span>科技详情</span>
          <button type="button" className="icon-button" aria-label="关闭科技详情" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="detail-identity">
          <span className={"detail-emblem state-" + status}><Icon size={25} strokeWidth={1.6} /></span>
          <div>
            <div className="detail-category">时代 {era.roman} <span /> {tech.category}</div>
            <h2>{tech.title}</h2>
          </div>
        </div>
        <p className="detail-description">{tech.description}</p>
        <div className="detail-meta">
          <span className={"state-chip state-" + status}><i className="state-dot" />{statusLabels[status]}</span>
          <span><Clock3 size={14} />约 {tech.estimatedMinutes} 分钟</span>
        </div>
      </div>
      <div className="detail-tabs" role="tablist" aria-label="科技详情内容">
        {tabList.map(({ id, text, icon: TabIcon }, index) => <button type="button" role="tab" key={id}
          id={"detail-tab-" + id} aria-controls="detail-content" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
          onClick={() => setTab(id)} onKeyDown={(event) => {
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "Home" ? 0 : event.key === "End" ? tabList.length - 1 :
              (index + (event.key === "ArrowRight" ? 1 : -1) + tabList.length) % tabList.length;
            const target = tabList[next].id;
            setTab(target);
            document.getElementById("detail-tab-" + target)?.focus();
          }}><TabIcon size={15} />{text}</button>)}
      </div>
      <div className="detail-scroll" id="detail-content" role="tabpanel" aria-labelledby={"detail-tab-" + tab} tabIndex={0}>
        {tab === "knowledge" && <>
          <section className="knowledge-section"><h3><span>Why</span>为什么需要它</h3><p>{tech.why}</p></section>
          <section className="knowledge-section"><h3><span>How</span>它如何工作</h3><p>{tech.how}</p></section>
          <section className="knowledge-section"><h3><span>What</span>核心知识点</h3><p>{tech.what}</p></section>
          <section className="detail-relations">
            <h3>前置科技</h3>
            {tech.prerequisites.length ? tech.prerequisites.map((id) => (
              <button type="button" key={id} className="relation-button" onClick={() => onLocate(id)}>
                {reachesUnderstanding(statuses.get(id)) ? <Check size={15} className="relation-check" /> : <LockKeyhole size={14} />}
                <span>{techById.get(id)?.title}</span><ArrowDownRight size={15} />
              </button>
            )) : <p>可以直接开始研究。</p>}
            <h3>后续科技</h3>
            {successors.length ? successors.map((node) => <button type="button" key={node.id} className="relation-button" onClick={() => onLocate(node.id)}>
              <ArrowRight size={14} /><span>{node.title}</span><small>{statusLabels[statuses.get(node.id)!]}</small>
            </button>) : <p>没有直接依赖此科技的后续科技。</p>}
          </section>
        </>}
        {tab === "challenge" && <>
          <section className="challenge-section"><h3>面试自测</h3>
            <ol>{tech.interviewQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
          </section>
          <section className="challenge-section"><h3>实践任务 <small>{completedTasks.length}/{tech.practiceTasks.length} 已完成</small></h3>
            {tech.practiceTasks.map((task, index) => <label className="task-card" key={task}>
              <input type="checkbox" checked={completedTasks.includes(index)} onChange={() => toggleTask(tech.id, index)} /><span>{task}</span>
            </label>)}
          </section>
        </>}
        {tab === "notes" && <div className="note-section">
          <label htmlFor="learning-note">学习笔记</label>
          <textarea id="learning-note" placeholder="记录自己的理解、疑问或实践结果…" maxLength={NOTE_LIMIT} value={note}
            onChange={(event) => setNote(tech.id, event.target.value)} />
          <small>自动保存到本机 · {note.length}/{NOTE_LIMIT}</small>
        </div>}
      </div>
      <div className="detail-footer">
        {preview && preview.relocked.length > 0 && <div className="relock-message" role="alert">
          <strong>{preview.relocked.length} 项后续科技将重新锁定</strong>
          <p>{preview.relocked.map(({ title }) => title).join("、")}。这些科技的研究状态将清除，笔记与实践记录会保留。</p>
          <div className="flex justify-end gap-2">
            <button type="button" className="subtle-button" onClick={() => setPending(null)}>取消</button>
            <button type="button" className="danger-button" onClick={() => { if (pending) setStatus(tech.id, pending, true); setPending(null); }}>确认调整</button>
          </div>
        </div>}
        {status === "locked" ? <p className="locked-explanation"><LockKeyhole size={16} />前置科技均达到「已理解」后即可研究。</p> :
          <div className="detail-actions">
            <label className="status-select"><select aria-label="学习状态" value={status} onChange={(event) => change(event.target.value as EditableStatus)}>
              {editable.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
            </select><ChevronDown size={15} /></label>
            {status === "mastered" ? <span className="mastered-label"><Check size={16} />已掌握</span> :
              <button type="button" className="primary-button" onClick={() => change(nextStatus)}>
                {nextStatus === "researching" ? "开始研究" : nextStatus === "understood" ? "标记为已理解" : "标记为已掌握"}<ArrowRight size={15} />
              </button>}
          </div>}
      </div>
    </aside>
  );
}
