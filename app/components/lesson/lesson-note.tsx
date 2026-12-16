import { useState } from "react";
import { useFetcher } from "react-router";
import { Check, Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import { noteDraftState, type NoteDraftState } from "~/modules/lesson-notes";
import type { LessonView } from "~/modules/lesson-viewer/index.server";

export function LessonNote({
  note,
}: {
  note: Extract<LessonView, { view: "full" }>["note"];
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  const [submitted, setSubmitted] = useState<string>();
  const state = noteDraftState({
    draft,
    savedBody: note?.body ?? null,
    saving: fetcher.state !== "idle",
    error: fetcher.data?.error,
    submitted,
  });

  return (
    <Card className="mb-8">
      <CardContent>
        <NoteHeader />

        <fetcher.Form
          method="post"
          className="space-y-2"
          onSubmit={() => setSubmitted(draft)}
        >
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            rows={4}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Jot down what you want to remember from this lesson..."
            aria-label="Your notes"
            className="resize-y"
          />
          <NoteFooter state={state} updatedAt={note?.updatedAt} />
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteHeader() {
  return (
    <div className="mb-4 flex items-center gap-2">
      <NotebookPen className="size-5 text-primary" />
      <h2 className="text-xl font-semibold">Your notes</h2>
      <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Only you can see these
      </span>
    </div>
  );
}

function NoteFooter({
  state,
  updatedAt,
}: {
  state: NoteDraftState;
  updatedAt: string | undefined;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button type="submit" size="sm" disabled={!state.canSave}>
        {state.status.kind === "saving" ? "Saving..." : "Save note"}
      </Button>
      <NoteStatus state={state} updatedAt={updatedAt} />
      <span
        className={cn(
          "ml-auto text-xs",
          state.tooLong ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {state.length} / {state.max}
      </span>
    </div>
  );
}

function NoteStatus({
  state,
  updatedAt,
}: {
  state: NoteDraftState;
  updatedAt: string | undefined;
}) {
  switch (state.status.kind) {
    case "error":
      return (
        <span className="text-xs text-destructive">{state.status.message}</span>
      );
    case "too-long":
      return (
        <span className="text-xs text-destructive">
          Shorten your note to save it.
        </span>
      );
    case "unsaved":
      return (
        <span className="text-xs text-muted-foreground">Unsaved changes</span>
      );
    case "saved":
      return (
        <span
          suppressHydrationWarning
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <Check className="size-3.5 text-green-600" />
          Saved{updatedAt ? ` ${formatRelativeTime(updatedAt)}` : ""}
        </span>
      );
    default:
      return null;
  }
}
