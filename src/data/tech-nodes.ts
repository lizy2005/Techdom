import { java } from "./java";
import { database } from "./database";
import { concurrency } from "./concurrency";
import { middleware } from "./middleware";
import { microservices } from "./microservices";
import { engineering } from "./engineering";
import { ai } from "./ai";

import { javaInterview } from "./interview/java";
import { concurrencyInterview } from "./interview/concurrency";
import { middlewareInterview } from "./interview/middleware";
import { microservicesInterview } from "./interview/microservices";
import { engineeringInterview } from "./interview/engineering";
import { aiInterview } from "./interview/ai";

export const techNodes = [
  ...java, ...javaInterview,
  ...database,
  ...concurrency, ...concurrencyInterview,
  ...middleware, ...middlewareInterview,
  ...microservices, ...microservicesInterview,
  ...engineering, ...engineeringInterview,
  ...ai, ...aiInterview,
];
export const techById = new Map(techNodes.map((node) => [node.id, node]));
export const categories = [...new Set(techNodes.map((node) => node.category))];
