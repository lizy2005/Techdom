import { Handle, Position } from "@xyflow/react";
import type { Node, NodeProps } from "@xyflow/react";
import { Check, Flag, LockKeyhole } from "lucide-react";
import type { AdventureChapter, ChapterProgress } from "../../types/adventure";

export const chapterStatusLabels = { locked: "未解锁", available: "可挑战", completed: "已通关" };
export type ChapterFlowNode = Node<{
  chapter: AdventureChapter;
  progress: ChapterProgress;
  active: boolean;
  onSelect: (id: string) => void;
}, "chapter">;

export function ChapterCard({ data }: NodeProps<ChapterFlowNode>) {
  const { chapter, progress, active, onSelect } = data;
  const state = progress.status === "completed" ? "mastered" : progress.status;
  const Icon = progress.status === "locked" ? LockKeyhole : progress.status === "completed" ? Check : Flag;
  return <div className="tech-node adventure-node">
    <Handle type="target" position={Position.Left} isConnectable={false} />
    <button type="button" className={`tech-card nodrag nopan state-${state}${active ? " is-selected" : ""}`}
      aria-label={`${chapter.title}，${chapterStatusLabels[progress.status]}，${progress.completed}/${progress.total} 题完成`}
      aria-pressed={active} onClick={() => onSelect(chapter.id)}>
      <span className="tech-card-icon"><Icon size={21} /></span>
      <span className="tech-card-copy">
        <span className="tech-card-title">{chapter.title}</span>
        <span className="tech-card-status">{chapterStatusLabels[progress.status]} · {progress.completed}/{progress.total} 题</span>
        <span className="progress-track"><span className="progress-mastered" style={{ width: `${progress.completed / progress.total * 100}%` }} /></span>
      </span>
    </button>
    <Handle type="source" position={Position.Right} isConnectable={false} />
  </div>;
}
