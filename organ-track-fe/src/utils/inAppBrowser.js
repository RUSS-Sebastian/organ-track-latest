// Google refuses sign-in inside embedded web views: Facebook, Messenger, Instagram,
// Viber, LINE and Android WebViews in general ("; wv)" in the user agent).
export function isInAppBrowser(ua = typeof navigator === "undefined" ? "" : navigator.userAgent) {
  return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Viber|Line\/|; wv\)/.test(ua);
}
