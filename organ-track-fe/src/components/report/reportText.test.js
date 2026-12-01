// Run with: node --test "src/components/report/*.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { localDigits } from "./reportText.js";

test("localDigits writes Burmese digits for Burmese", () => {
  assert.equal(localDigits(2, "mm"), "၂");
  assert.equal(localDigits(3, "mm"), "၃");
});

test("localDigits keeps Western digits for English", () => {
  assert.equal(localDigits(2, "en"), "2");
});
