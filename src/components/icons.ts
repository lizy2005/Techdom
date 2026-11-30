import {
  Binary, Blocks, BookOpen, Braces, Cable, Clock3, CodeXml, Coffee, Container,
  Database, GitBranch, Layers3, LockKeyhole, MessagesSquare, Network, Radio,
  Server, Sparkles, Workflow, Zap,
} from "lucide-react";
import type { EraId, TechNode } from "../types/tech";

export const eraIcons = {
  java: Coffee, database: Database, concurrency: Zap, middleware: Layers3,
  microservices: Network, engineering: Container, ai: Sparkles,
} satisfies Record<EraId, typeof Coffee>;

const techIcons: Record<string, typeof Coffee> = {
  "java-language": CodeXml, oop: Blocks, collections: Layers3, "generics-reflection": Braces,
  exceptions: Radio, jvm: Binary, mysql: Database, "b-tree": GitBranch, indexes: Layers3,
  "sql-optimization": Zap, transactions: BookOpen, "mysql-logs": BookOpen, mvcc: Clock3,
  "mysql-locks": LockKeyhole, deadlocks: Workflow, rabbitmq: MessagesSquare, git: GitBranch,
  mybatis: Database, "spring-boot": Blocks, fastapi: Server, "java-ai": Cable,
};

export function techIcon(node: TechNode) {
  return techIcons[node.id] ?? (node.category === "RabbitMQ" ? MessagesSquare : eraIcons[node.era]);
}
