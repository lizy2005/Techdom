import { java } from "./java";
import { database } from "./database";
import { concurrency } from "./concurrency";
import { middleware } from "./middleware";
import { microservices } from "./microservices";
import { engineering } from "./engineering";
import { ai } from "./ai";

export const techNodes = [...java, ...database, ...concurrency, ...middleware, ...microservices, ...engineering, ...ai];
export const techById = new Map(techNodes.map((node) => [node.id, node]));
export const categories = [...new Set(techNodes.map((node) => node.category))];
