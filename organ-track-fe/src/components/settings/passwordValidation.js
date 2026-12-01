import { PASSWORD_RULES } from "../auth/authText.js";

/**
 * Validate the password change form fields and return field error keys.
 * Returned keys match pText in profileText.js.
 */
export function validatePasswordForm({ current, password, confirm }) {
  const errs = {};
  const passwordStrong = PASSWORD_RULES.every(([, test]) => test(password));

  if (!current) errs.current = "currentRequired";

  if (!password) errs.password = "passwordRequired";
  else if (!passwordStrong) errs.password = "passwordWeak";
  else if (current && password === current) errs.password = "sameAsCurrent";

  if (!confirm) errs.confirm = "confirmRequired";
  else if (password && password !== confirm) errs.confirm = "mismatch";

  return errs;
}

/**
 * Map a failed PUT /api/profile/password response into field errors and a banner key.
 */
export function mapPasswordApiError(err) {
  const status = err?.response?.status;
  const serverErrors = err?.response?.data?.errors ?? {};

  if (status === 429) {
    return { fields: {}, bannerKey: "passwordTooMany" };
  }

  if (status === 422) {
    const fields = {};
    if (serverErrors.current_password) {
      fields.current = "currentWrong";
    }
    if (serverErrors.password) {
      const msg = String(serverErrors.password[0] ?? "");
      if (/different/i.test(msg)) fields.password = "sameAsCurrent";
      else if (/confirm|match/i.test(msg)) fields.confirm = "mismatch";
      else fields.password = "passwordWeak";
    }
    return {
      fields,
      bannerKey: Object.keys(fields).length ? "fixErrors" : "passwordSaveFailed",
    };
  }

  return { fields: {}, bannerKey: "passwordSaveFailed" };
}
