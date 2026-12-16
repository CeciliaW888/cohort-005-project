import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { noteDraftState } from "../index";

const base = {
  savedBody: null,
  saving: false,
  error: undefined,
  submitted: undefined,
};

describe("noteDraftState", () => {
  it("is empty and cannot be saved before anything is written", () => {
    const state = noteDraftState({ ...base, draft: "" });
    expect(state.status).toEqual({ kind: "empty" });
    expect(state.canSave).toBe(false);
    expect(state.length).toBe(0);
    expect(state.max).toBe(MAX_NOTE_LENGTH);
  });

  it("cannot save whitespace", () => {
    const state = noteDraftState({ ...base, draft: "   \n " });
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "empty" });
  });

  it("offers to save new text", () => {
    const state = noteDraftState({ ...base, draft: "REST is stateless" });
    expect(state.canSave).toBe(true);
    expect(state.status).toEqual({ kind: "unsaved" });
    expect(state.length).toBe(17);
  });

  it("is saved when the text matches the stored note", () => {
    const state = noteDraftState({
      ...base,
      draft: "REST is stateless",
      savedBody: "REST is stateless",
    });
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "saved" });
  });

  it("is unsaved when the stored note has been edited", () => {
    const state = noteDraftState({
      ...base,
      draft: "REST is stateless!",
      savedBody: "REST is stateless",
    });
    expect(state.canSave).toBe(true);
    expect(state.status).toEqual({ kind: "unsaved" });
  });

  it("refuses a note over the limit", () => {
    const state = noteDraftState({
      ...base,
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
    });
    expect(state.tooLong).toBe(true);
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "too-long" });
  });

  it("accepts a note exactly at the limit", () => {
    const state = noteDraftState({
      ...base,
      draft: "a".repeat(MAX_NOTE_LENGTH),
    });
    expect(state.tooLong).toBe(false);
    expect(state.canSave).toBe(true);
  });

  it("shows saving and blocks a second save while one is in flight", () => {
    const state = noteDraftState({ ...base, draft: "hi", saving: true });
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "saving" });
  });

  it("shows the server's error over everything but saving", () => {
    const state = noteDraftState({
      ...base,
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
      submitted: "a".repeat(MAX_NOTE_LENGTH + 1),
      error: "Your note is over 2,000 characters",
    });
    expect(state.status).toEqual({
      kind: "error",
      message: "Your note is over 2,000 characters",
    });
  });

  it("drops the server's error once the draft is edited after the save", () => {
    const state = noteDraftState({
      ...base,
      draft: "REST is stateless",
      submitted: "REST is",
      error: "Something went wrong",
    });
    expect(state.status).toEqual({ kind: "unsaved" });
  });

  it("is saved when the draft differs from the stored note only by surrounding whitespace", () => {
    const state = noteDraftState({
      ...base,
      draft: "  REST is stateless\n",
      savedBody: "REST is stateless",
    });
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "saved" });
  });

  it("counts and limits the note as the server stores it, without surrounding whitespace", () => {
    const state = noteDraftState({
      ...base,
      draft: `${"a".repeat(MAX_NOTE_LENGTH)}\n`,
    });
    expect(state.length).toBe(MAX_NOTE_LENGTH);
    expect(state.tooLong).toBe(false);
    expect(state.canSave).toBe(true);
  });

  it("cannot save a stored note cleared to whitespace", () => {
    const state = noteDraftState({
      ...base,
      draft: "  ",
      savedBody: "REST is stateless",
    });
    expect(state.canSave).toBe(false);
  });
});
