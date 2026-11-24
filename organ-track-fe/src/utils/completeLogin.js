import { validatePendingReport } from "./reportUtils";

/** Save the login token, then drop a pending report the user can no longer open. */
export async function completeLogin(token, setToken) {
  localStorage.setItem("token", token);
  setToken(token);

  const pendingId = localStorage.getItem("pendingReportId");
  if (pendingId) {
    const isValid = await validatePendingReport(pendingId);
    if (!isValid) {
      localStorage.removeItem("pendingReportId");
      window.dispatchEvent(new Event("pendingReportChanged"));
    }
  }
}
