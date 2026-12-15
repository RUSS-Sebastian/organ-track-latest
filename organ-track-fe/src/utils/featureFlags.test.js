import test from "node:test";
import assert from "node:assert/strict";
import { EMERGENCY_HELP_ENABLED, isFlagEnabled } from "./featureFlags.js";

test("isFlagEnabled parses explicit truthy and falsy strings", () => {
  assert.equal(isFlagEnabled("true"), true);
  assert.equal(isFlagEnabled("TRUE"), true);
  assert.equal(isFlagEnabled(" 1 "), true);
  assert.equal(isFlagEnabled("false", true), false);
  assert.equal(isFlagEnabled("0", true), false);
});

test("isFlagEnabled falls back for empty, missing, or unrecognized values", () => {
  assert.equal(isFlagEnabled(""), false);
  assert.equal(isFlagEnabled("", true), true);
  assert.equal(isFlagEnabled(undefined, false), false);
  assert.equal(isFlagEnabled(undefined, true), true);
  assert.equal(isFlagEnabled(null, false), false);
  assert.equal(isFlagEnabled("yes", false), false);
  assert.equal(isFlagEnabled("yes", true), true);
});

test("EMERGENCY_HELP_ENABLED defaults to false when env var is unset", () => {
  assert.equal(EMERGENCY_HELP_ENABLED, false);
});
