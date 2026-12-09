import assert from "node:assert/strict";
import test from "node:test";
import { isCooldownActive, mapResetApiError, readResetLink, validateResetForm } from "./resetPassword.js";

test("readResetLink decodes a plus sign in the email", () => {
  assert.deepEqual(readResetLink("?token=abc&email=name%2Btest%40example.com&lang=my"), {
    token: "abc",
    email: "name+test@example.com",
  });
  assert.deepEqual(readResetLink(""), { token: "", email: "" });
});

test("validateResetForm uses the shared password rules", () => {
  assert.deepEqual(validateResetForm({ password: "", confirm: "" }), {
    password: "passwordRequired",
    confirm: "confirmRequired",
  });
  assert.deepEqual(validateResetForm({ password: "weakpass", confirm: "weakpass" }), { password: "passwordWeak" });
  assert.deepEqual(validateResetForm({ password: "NewPass1!x", confirm: "NewPass1!y" }), { confirm: "mismatch" });
  assert.deepEqual(validateResetForm({ password: "NewPass1!x", confirm: "NewPass1!x" }), {});
});

test("mapResetApiError maps server answers to banner keys", () => {
  const res = (status, data = {}) => ({ response: { status, data } });
  assert.deepEqual(mapResetApiError(res(422, { code: "invalid_token" })), { fields: {}, bannerKey: "invalidLink" });
  assert.deepEqual(mapResetApiError(res(422, { errors: { password: ["x"] } })), {
    fields: { password: "passwordWeak" },
    bannerKey: "checkFields",
  });
  assert.deepEqual(mapResetApiError(res(422, { errors: { email: ["x"] } })), { fields: {}, bannerKey: "invalidLink" });
  assert.deepEqual(mapResetApiError(res(422, { errors: { token: ["x"] } })), { fields: {}, bannerKey: "invalidLink" });
  assert.deepEqual(mapResetApiError(res(429)), { fields: {}, bannerKey: "tooMany" });
  assert.deepEqual(mapResetApiError({}), { fields: {}, bannerKey: "network" });
  assert.deepEqual(mapResetApiError(res(500)), { fields: {}, bannerKey: "somethingWrong" });
});

test("isCooldownActive lifts cooldown once the user edits the email", () => {
  assert.equal(isCooldownActive({ cooldown: 45, email: "user@example.com", sentEmail: "user@example.com" }), true);
  assert.equal(isCooldownActive({ cooldown: 45, email: " USER@example.com ", sentEmail: "user@example.com" }), true);
  assert.equal(isCooldownActive({ cooldown: 45, email: "fixed@example.com", sentEmail: "user@example.com" }), false);
  assert.equal(isCooldownActive({ cooldown: 0, email: "user@example.com", sentEmail: "user@example.com" }), false);
  assert.equal(isCooldownActive({ cooldown: 45, email: "user@example.com", sentEmail: "" }), false);
});
