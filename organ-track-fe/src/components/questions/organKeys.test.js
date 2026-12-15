import { test } from "node:test";
import assert from "node:assert/strict";
import { isPrivateOrgan, organKey } from "./organKeys.js";

test("organKey normalizes multi-word and ampersand organ names cleanly", () => {
  assert.equal(organKey("Heart"), "heart");
  assert.equal(organKey("Gall Bladder"), "gallBladder");
  assert.equal(organKey("Blood Vessels"), "bloodVessels");
  assert.equal(organKey("Mouth & Teeth"), "mouthAndTeeth");
  assert.equal(organKey("Eyes"), "eyes");
  assert.equal(organKey("Breasts"), "breasts");
});

test("isPrivateOrgan flags Breasts only", () => {
  assert.equal(isPrivateOrgan("Breasts"), true);
  assert.equal(isPrivateOrgan("breasts"), true);
  assert.equal(isPrivateOrgan("Mouth & Teeth"), false);
  assert.equal(isPrivateOrgan("Eyes"), false);
  assert.equal(isPrivateOrgan("Uterus"), false);
});
