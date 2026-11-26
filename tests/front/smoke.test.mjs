import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "./harness.mjs";

test("money engine loads and combines age group with difficulty", () => {
  const { window } = loadScript("public/finlit-money.js");
  const cfg = window.FL.cfg("senior", "hard");
  // Values from the Grade 10–12 level and the Hard difficulty table
  assert.equal(cfg.rounds, 12);
  assert.equal(cfg.bankRate, 0.02);
  assert.equal(cfg.label, "Grade 10–12");
  assert.equal(cfg.diffLabel, "Hard");
});
