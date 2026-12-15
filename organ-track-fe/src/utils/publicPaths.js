/**
 * Public standalone routes that must stay reachable even when an older login
 * token has expired or the device is offline/on a weak connection.
 */
export function isPublicNoAuthRedirectPath(pathname) {
  const p = String(pathname || "").trim().toLowerCase();
  return p === "/emergency" || p.startsWith("/emergency/") || p.startsWith("/caregiver/");
}
