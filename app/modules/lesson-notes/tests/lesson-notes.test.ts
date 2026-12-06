import { describe, it, expect } from "vitest";
import { noteDraftState } from "../index";

const base = { savedBody: null, saving: false, error: undefined };

describe("noteDraftState", () => {
  it("is empty and cannot be saved before anything is written", () => {
    const state = noteDraftState({ ...base, draft: "" });
    expect(state.status).toEqual({ kind: "empty" });
    expect(state.canSave).toBe(false);
    expect(state.length).toBe(0);
    expect(state.max).toBe(2000);
  });

  it("cannot save whitespace", () => {
    const state = noteDraftState({ ...base, draft: "   \n " });
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "unsaved" });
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
    const state = noteDraftState({ ...base, draft: "a".repeat(2001) });
    expect(state.tooLong).toBe(true);
    expect(state.canSave).toBe(false);
    expect(state.status).toEqual({ kind: "too-long" });
  });

  it("accepts a note exactly at the limit", () => {
    const state = noteDraftState({ ...base, draft: "a".repeat(2000) });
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
      draft: "a".repeat(2001),
      error: "Your note is over 2,000 characters",
    });
    expect(state.status).toEqual({
      kind: "error",
      message: "Your note is over 2,000 characters",
    });
  });
});
