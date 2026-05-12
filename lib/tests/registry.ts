import type { TestModule } from "./types";
import sus from "./sus";
import fiveSecond from "./five-second";
import preference from "./preference";

export const tests: TestModule[] = [sus, fiveSecond, preference];

export function getTestById(id: string): TestModule | undefined {
  return tests.find((t) => t.id === id);
}
