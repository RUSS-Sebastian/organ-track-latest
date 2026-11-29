import assert from "node:assert/strict";
import test from "node:test";
import { formatAuthDigits, initialAuthLang, loginText, verifyText } from "./authText.js";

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
