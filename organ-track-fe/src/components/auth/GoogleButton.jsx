import { API_ORIGIN } from "../../api/axios";
import { isInAppBrowser } from "../../utils/inAppBrowser";
import GoogleIcon from "./GoogleIcon";
import { FormAlert } from "./FormControls";
import { googleText } from "./authText";

/** Full-page link to the backend, which sends the user on to Google. */
export default function GoogleButton({ lang }) {
  if (isInAppBrowser()) {
    return <FormAlert>{googleText.inAppBrowser[lang]}</FormAlert>;
  }
  return (
    <a
      href={`${API_ORIGIN}/auth/google/redirect?lang=${lang}`}
      className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-5 text-[1.0625rem] font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
    >
      <GoogleIcon />
      {googleText.button[lang]}
    </a>
  );
}
