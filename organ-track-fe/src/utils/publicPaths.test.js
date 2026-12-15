import test from "node:test";
import assert from "node:assert/strict";
import { isPublicNoAuthRedirectPath } from "./publicPaths.js";

test("isPublicNoAuthRedirectPath matches emergency and caregiver share routes", () => {
  assert.equal(isPublicNoAuthRedirectPath("/emergency"), true);
  assert.equal(isPublicNoAuthRedirectPath("/emergency/"), true);
  assert.equal(isPublicNoAuthRedirectPath("/Emergency"), true);
  assert.equal(isPublicNoAuthRedirectPath("/caregiver/abc123"), true);
  assert.equal(isPublicNoAuthRedirectPath("/Caregiver/xyz"), true);
});

test("isPublicNoAuthRedirectPath rejects protected and non-standalone routes", () => {
  assert.equal(isPublicNoAuthRedirectPath("/"), false);
  assert.equal(isPublicNoAuthRedirectPath("/login"), false);
  assert.equal(isPublicNoAuthRedirectPath("/settings"), false);
  assert.equal(isPublicNoAuthRedirectPath("/track"), false);
  assert.equal(isPublicNoAuthRedirectPath("/caregiver"), false);
  assert.equal(isPublicNoAuthRedirectPath(""), false);
  assert.equal(isPublicNoAuthRedirectPath(null), false);
});
