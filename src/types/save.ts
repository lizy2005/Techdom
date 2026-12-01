import type { AdventureData } from "./adventure";
import type { LearningData } from "./tech";

export interface LearningSave extends LearningData {
  adventure: AdventureData;
}
