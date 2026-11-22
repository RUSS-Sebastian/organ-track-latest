import { useState } from "react";
import { API_ORIGIN } from "../../api/axios";
import { isInAppBrowser } from "../../utils/inAppBrowser";
import GoogleIcon from "./GoogleIcon";
import { FormAlert } from "./FormControls";
import { googleText } from "./authText";

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/**
 * Sends the whole page to the backend, which sends the user on to Google.
 * First it keeps a random nonce in this tab's sessionStorage and sends only its SHA-256.
 * /auth/google/done later proves it is the same browser by sending the nonce itself.
 */
export default function GoogleButton({ lang }) {
  const [failed, setFailed] = useState(false);

  if (isInAppBrowser()) {
    return <FormAlert>{googleText.inAppBrowser[lang]}</FormAlert>;
  }

  const start = async () => {
    setFailed(false);
    try {
      // Reuse this tab's nonce if a click already made one, so a double click cannot
      // leave the server with the hash of a different nonce than the one kept here.
      let nonce = sessionStorage.getItem("googleNonce");
      if (!/^[a-f0-9]{64}$/.test(nonce ?? "")) {
        nonce = toHex(crypto.getRandomValues(new Uint8Array(32)));
        sessionStorage.setItem("googleNonce", nonce);
      }
      const hash = toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce))));
      window.location.assign(`${API_ORIGIN}/auth/google/redirect?lang=${lang}&nonce=${hash}`);
    } catch {
      // No sessionStorage (private mode, blocked storage) or no WebCrypto (page not on https/localhost).
      setFailed(true);
    }
  };

  return (
    <div className="space-y-4">
      {failed && <FormAlert>{googleText.failed[lang]}</FormAlert>}
      <button
        type="button"
        onClick={start}
        className="flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-line bg-white px-5 text-[1.0625rem] font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        <GoogleIcon />
        {googleText.button[lang]}
      </button>
    </div>
  );
}
