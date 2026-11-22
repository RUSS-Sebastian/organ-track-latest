// Google refuses sign-in inside Facebook, Messenger and Instagram web views.
export function isInAppBrowser(ua = typeof navigator === "undefined" ? "" : navigator.userAgent) {
  return /FBAN|FBAV|FB_IAB|Instagram|Messenger/.test(ua);
}
