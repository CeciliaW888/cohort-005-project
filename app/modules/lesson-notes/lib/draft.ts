import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftInput = {
  draft: string;
  savedBody: string | null;
  saving: boolean;
  error: string | undefined;
};

export type NoteDraftStatus =
  | { kind: "saving" }
  | { kind: "error"; message: string }
  | { kind: "too-long" }
  | { kind: "unsaved" }
  | { kind: "saved" }
  | { kind: "empty" };

export type NoteDraftState = {
  length: number;
  max: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteDraftStatus;
};

export function noteDraftState({
  draft,
  savedBody,
  saving,
  error,
}: NoteDraftInput): NoteDraftState {
  const length = draft.length;
  const tooLong = length > MAX_NOTE_LENGTH;
  const blank = draft.trim().length === 0;
  const changed = draft !== (savedBody ?? "");

  return {
    length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    canSave: !saving && !blank && !tooLong && changed,
    status: statusOf({ saving, error, tooLong, changed, savedBody }),
  };
}

function statusOf({
  saving,
  error,
  tooLong,
  changed,
  savedBody,
}: {
  saving: boolean;
  error: string | undefined;
  tooLong: boolean;
  changed: boolean;
  savedBody: string | null;
}): NoteDraftStatus {
  if (saving) return { kind: "saving" };
  if (error) return { kind: "error", message: error };
  if (tooLong) return { kind: "too-long" };
  if (changed) return { kind: "unsaved" };
  if (savedBody !== null) return { kind: "saved" };
  return { kind: "empty" };
}
