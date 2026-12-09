import { PASSWORD_RULES } from "./authText.js";

/**
 * Read the token and email from the reset link's query string.
 * URLSearchParams decodes %2B back to "+", so plus-addressed emails survive.
 */
export function readResetLink(search) {
  const params = new URLSearchParams(search || "");
  return { token: params.get("token") ?? "", email: params.get("email") ?? "" };
}

/**
 * Validate the new password form and return field error keys.
 * Returned keys match resetText in authText.js.
 */
export function validateResetForm({ password, confirm }) {
  const errs = {};
  const passwordStrong = PASSWORD_RULES.every(([, test]) => test(password));

  if (!password) errs.password = "passwordRequired";
  else if (!passwordStrong) errs.password = "passwordWeak";

  if (!confirm) errs.confirm = "confirmRequired";
  else if (password && password !== confirm) errs.confirm = "mismatch";

  return errs;
}

/**
 * Map a failed POST /api/reset-password response into field errors and a banner key.
 * Banner keys live in resetText (invalidLink, checkFields) or common (tooMany, network, somethingWrong).
 */
export function mapResetApiError(err) {
  const response = err?.response;
  if (!response) return { fields: {}, bannerKey: "network" };

  const { status, data } = response;
  if (status === 429) return { fields: {}, bannerKey: "tooMany" };

  if (status === 422) {
    if (data?.code === "invalid_token") return { fields: {}, bannerKey: "invalidLink" };
    if (data?.errors?.email || data?.errors?.token) return { fields: {}, bannerKey: "invalidLink" };
    if (data?.errors?.password) return { fields: { password: "passwordWeak" }, bannerKey: "checkFields" };
  }

  return { fields: {}, bannerKey: "somethingWrong" };
}

/**
 * Lock ForgotPassword resend only while the cooldown is running for the same
 * normalized email that was just sent. Editing the email unlocks resend.
 */
export function isCooldownActive({ cooldown, email, sentEmail }) {
  if (cooldown <= 0 || !sentEmail) return false;
  return String(email ?? "").trim().toLowerCase() === sentEmail.trim().toLowerCase();
}
