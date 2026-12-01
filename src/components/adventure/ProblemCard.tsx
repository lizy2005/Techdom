import type { Node, NodeProps } from "@xyflow/react";
import { Check, Circle, Crown, LockKeyhole, RotateCcw } from "lucide-react";
import { battleStatusLabels, problemKindLabels } from "../../types/adventure";
import type { AlgorithmProblem, BattleStatus, ProblemKind } from "../../types/adventure";

export type ProblemFlowNode = Node<{
  problem: AlgorithmProblem;
  chapterId: string;
  kind: ProblemKind;
  status: BattleStatus;
  locked: boolean;
  reviewed: boolean;
  active: boolean;
  onSelect: (chapterId: string, problemId: number) => void;
}, "problem">;

export function ProblemCard({ data }: NodeProps<ProblemFlowNode>) {
  const { problem, chapterId, kind, status, locked, reviewed, active, onSelect } = data;
  const revenge = status === "hinted" || status === "solution" || status === "failed";
  const state = locked ? "locked" : status === "independent" ? "mastered" : revenge ? "understood" : "available";
  const Icon = kind === "boss" ? Crown : status === "independent" ? Check : revenge ? RotateCcw : Circle;
  const label = `${problem.id}. ${problem.title}，${problemKindLabels[kind]}，${locked ? "未解锁，" : ""}${battleStatusLabels[status]}`;
  return <button type="button" className={`adventure-problem-card nodrag nopan state-${state}${active ? " is-selected" : ""}${kind === "boss" ? " is-boss" : ""}`}
    aria-label={label} aria-pressed={active} onClick={() => onSelect(chapterId, problem.id)}>
    <span className="problem-card-meta"><span><Icon size={13} />{problemKindLabels[kind]}</span><span>{problem.difficulty}</span></span>
    <strong>{problem.id}. {problem.title}</strong>
    <span className="problem-card-result">{locked && <LockKeyhole size={12} />}{locked ? "未解锁 · " : ""}{battleStatusLabels[status]}
      {kind === "boss" && status === "independent" && <small>{reviewed ? "Review 已通过" : "待 Review"}</small>}
    </span>
  </button>;
}
