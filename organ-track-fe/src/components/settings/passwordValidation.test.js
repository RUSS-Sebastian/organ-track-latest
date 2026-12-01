import assert from "node:assert/strict";
import test from "node:test";
import { mapPasswordApiError, validatePasswordForm } from "./passwordValidation.js";

test("validatePasswordForm requires all fields", () => {
  assert.deepEqual(validatePasswordForm({ current: "", password: "", confirm: "" }), {
    current: "currentRequired",
    password: "passwordRequired",
    confirm: "confirmRequired",
  });
});

test("validatePasswordForm enforces password strength rules", () => {
  assert.deepEqual(validatePasswordForm({ current: "OldPass1!", password: "weak", confirm: "weak" }), {
    password: "passwordWeak",
  });
});

test("validatePasswordForm rejects reusing the current password", () => {
  assert.deepEqual(validatePasswordForm({ current: "SamePass1!", password: "SamePass1!", confirm: "SamePass1!" }), {
    password: "sameAsCurrent",
  });
});

test("validatePasswordForm catches mismatched confirmation", () => {
  assert.deepEqual(validatePasswordForm({ current: "OldPass1!", password: "NewPass1!", confirm: "OtherPass1!" }), {
    confirm: "mismatch",
  });
});

test("validatePasswordForm passes on valid different password", () => {
  assert.deepEqual(validatePasswordForm({ current: "OldPass1!", password: "NewPass1!", confirm: "NewPass1!" }), {});
});

test("mapPasswordApiError maps 429 rate limit", () => {
  assert.deepEqual(mapPasswordApiError({ response: { status: 429, data: {} } }), {
    fields: {},
    bannerKey: "passwordTooMany",
  });
});

test("mapPasswordApiError maps 422 wrong current password and same-as-current", () => {
  assert.deepEqual(
    mapPasswordApiError({
      response: {
        status: 422,
        data: {
          errors: {
            current_password: ["The password is incorrect."],
            password: ["The new password must be different from your current password."],
          },
        },
      },
    }),
    {
      fields: { current: "currentWrong", password: "sameAsCurrent" },
      bannerKey: "fixErrors",
    },
  );
});

test("mapPasswordApiError falls back cleanly on network or 500 error", () => {
  assert.deepEqual(mapPasswordApiError(new Error("Network Error")), {
    fields: {},
    bannerKey: "passwordSaveFailed",
  });
});
