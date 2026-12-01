import assert from "node:assert/strict";
import test from "node:test";
import { forgotText, formatAuthDigits, initialAuthLang, loginText, resetText, verifyText } from "./authText.js";

test("formatAuthDigits converts numbers to Burmese digits in Burmese mode", () => {
  assert.equal(formatAuthDigits(60, "my"), "၆၀");
  assert.equal(formatAuthDigits(42, "en"), "42");
});

test("initialAuthLang resolves router state and query params", () => {
  assert.equal(initialAuthLang({ state: { lang: "my" }, search: "?lang=en" }), "my");
  assert.equal(initialAuthLang({ state: null, search: "?lang=mm" }), "my");
  assert.equal(initialAuthLang({ state: null, search: "?lang=en" }), "en");
});

test("verifyText and loginText include bilingual strings for email verification", () => {
  for (const key of [
    "title",
    "subtitleWithEmail",
    "subtitleNoEmail",
    "spamHint",
    "resend",
    "sendNewLink",
    "resendSent",
    "expiredTitle",
    "expiredMessage",
    "invalidTitle",
    "invalidMessage",
    "failedTitle",
    "failedMessage",
    "verifiedTitle",
    "verifiedMessage",
    "goToLogin",
    "backToLogin",
  ]) {
    assert.ok(verifyText[key]?.en, `verifyText.${key}.en should be non-empty`);
    assert.ok(verifyText[key]?.my, `verifyText.${key}.my should be non-empty`);
  }

  for (const key of ["verified", "emailNotVerified", "resendVerification", "resendSuccess"]) {
    assert.ok(loginText[key]?.en, `loginText.${key}.en should be non-empty`);
    assert.ok(loginText[key]?.my, `loginText.${key}.my should be non-empty`);
  }
});

test("forgotText, resetText and the new loginText keys are bilingual", () => {
  const forgotKeys = [
    "pageTitle", "title", "subtitle", "submit", "sending", "sent", "cooldown", "secondsShort", "backToLogin", "asideTitle",
  ];
  const resetKeys = [
    "pageTitle", "title", "subtitle", "newPassword", "confirmPassword", "submit", "submitting", "invalidTitle",
    "invalidMessage", "requestNewLink", "mismatch", "passwordWeak", "passwordRequired", "confirmRequired", "checkFields",
    "invalidLink", "asideTitle",
  ];
  for (const key of forgotKeys) {
    assert.ok(forgotText[key]?.en, `forgotText.${key}.en should be non-empty`);
    assert.ok(forgotText[key]?.my, `forgotText.${key}.my should be non-empty`);
  }
  for (const key of resetKeys) {
    assert.ok(resetText[key]?.en, `resetText.${key}.en should be non-empty`);
    assert.ok(resetText[key]?.my, `resetText.${key}.my should be non-empty`);
  }
  for (const text of [forgotText, resetText]) {
    assert.ok(text.asidePoints.length >= 2);
    for (const point of text.asidePoints) assert.ok(point.en && point.my);
  }
  for (const key of ["forgotLink", "passwordReset"]) {
    assert.ok(loginText[key]?.en, `loginText.${key}.en should be non-empty`);
    assert.ok(loginText[key]?.my, `loginText.${key}.my should be non-empty`);
  }
});
