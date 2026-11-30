import { Handle, Position } from "@xyflow/react";
import type { Node, NodeProps } from "@xyflow/react";
import { BookOpen, Check, Circle, FlaskConical, LockKeyhole } from "lucide-react";
import { techIcon } from "../icons";
import { statusLabels } from "../../types/tech";
import type { TechNode, TechStatus } from "../../types/tech";

export type TechCardData = {
  tech: TechNode;
  status: TechStatus;
  active: boolean;
  celebrating: boolean;
  onSelect: (id: string) => void;
};
export type TechFlowNode = Node<TechCardData, "technology">;

export const statusIcons = {
  locked: LockKeyhole, available: Circle, researching: FlaskConical, understood: BookOpen, mastered: Check,
};

export function TechCard({ data }: NodeProps<TechFlowNode>) {
  const { tech, status, active, celebrating, onSelect } = data;
  const Icon = techIcon(tech);
  const StatusIcon = statusIcons[status];

  return (
    <div className="tech-node">
      <Handle id="incoming" type="target" position={Position.Left} isConnectable={false} />
      <Handle id="top" type="target" position={Position.Top} isConnectable={false} />
      <button type="button" className={"tech-card nodrag nopan state-" + status + (active ? " is-selected" : "") + (celebrating ? " is-celebrating" : "")}
        title={tech.title} aria-label={tech.title + "，" + statusLabels[status]} aria-pressed={active}
        onClick={() => onSelect(tech.id)}>
        <span className="tech-card-icon"><Icon size={20} strokeWidth={1.7} /></span>
        <span className="tech-card-copy">
          <span className="tech-card-title">{tech.title}</span>
          <span className="tech-card-status"><StatusIcon size={11} strokeWidth={2} />{statusLabels[status]}</span>
        </span>
      </button>
      <Handle id="outgoing" type="source" position={Position.Right} isConnectable={false} />
      <Handle id="bottom" type="source" position={Position.Bottom} isConnectable={false} />
    </div>
  );
}
