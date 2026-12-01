import { describe, expect, it } from "vitest";
import { historyReducer } from "@/components/editor/use-history";

type S = Parameters<typeof historyReducer<number>>[0];
const start: S = { past: [], present: 0, future: [], lastAt: 0 };
const run = (state: S, ...actions: Parameters<typeof historyReducer<number>>[1][]) =>
  actions.reduce(historyReducer<number>, state);

describe("undo history", () => {
  it("undoes and redoes separate steps", () => {
    const s = run(start, { type: "set", fn: () => 1, at: 1000 }, { type: "set", fn: () => 2, at: 5000 });
    expect(s.present).toBe(2);
    const undone = run(s, { type: "undo" });
    expect(undone.present).toBe(1);
    expect(run(undone, { type: "redo" }).present).toBe(2);
    expect(run(undone, { type: "undo" }, { type: "undo" }).present).toBe(0);
  });

  it("merges quick edits with the same key into one step", () => {
    const s = run(
      start,
      { type: "set", fn: (n) => n + 1, key: "edit", at: 1000 },
      { type: "set", fn: (n) => n + 1, key: "edit", at: 1200 },
      { type: "set", fn: (n) => n + 1, key: "edit", at: 1400 },
    );
    expect(s.present).toBe(3);
    expect(run(s, { type: "undo" }).present).toBe(0);
  });

  it("never merges structural changes", () => {
    const s = run(start, { type: "set", fn: () => 1, at: 1000 }, { type: "set", fn: () => 2, at: 1100 });
    expect(run(s, { type: "undo" }).present).toBe(1);
  });

  it("drops the redo stack after a new edit", () => {
    const s = run(
      start,
      { type: "set", fn: () => 1, at: 1000 },
      { type: "undo" },
      { type: "set", fn: () => 5, at: 9000 },
    );
    expect(s.future).toEqual([]);
    expect(run(s, { type: "redo" }).present).toBe(5);
  });
});
