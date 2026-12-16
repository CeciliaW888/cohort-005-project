import { noteDraftState as compute } from "./lib/draft";
import type { NoteDraftInput, NoteDraftState } from "./lib/draft";

export type {
  NoteDraftInput,
  NoteDraftState,
  NoteDraftStatus,
} from "./lib/draft";

/**
 * What the lesson note editor should show for the text in the box: the
 * character count, whether Save is allowed, and one status line.
 */
export function noteDraftState(input: NoteDraftInput): NoteDraftState {
  return compute(input);
}
