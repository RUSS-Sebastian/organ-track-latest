import { useCallback, useEffect, useState } from "react";

const KEY = "privacyMask";

function read() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The shared-phone privacy mask: a per-device flag, off when storage is not
 * available. It only hides screens from people nearby; it is not security.
 */
export default function usePrivacyMask() {
  const [on, setOn] = useState(read);

  const set = useCallback((next) => {
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      // Storage blocked: the mask still works until the page is closed.
    }
  }, []);

  // Keep other tabs of this site in step.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === KEY) setOn(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return [on, set];
}
