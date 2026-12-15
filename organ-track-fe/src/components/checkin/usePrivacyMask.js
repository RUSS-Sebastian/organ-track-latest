import { useCallback, useEffect, useState } from "react";

const KEY = "privacyMask";

function read() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function applyPrivacyMask(next) {
  const value = Boolean(next);
  let wrote = false;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
    wrote = true;
  } catch {
    // Storage blocked: the mask still works until the page is closed.
  }
  if (wrote && typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event("privacyMaskChanged"));
  }
  return value;
}

/**
 * The shared-phone privacy mask: a per-device flag, off when storage is not
 * available. It only hides screens from people nearby; it is not security.
 */
export default function usePrivacyMask() {
  const [on, setOn] = useState(read);

  const set = useCallback((next) => {
    const value = Boolean(next);
    setOn(value);
    applyPrivacyMask(value);
  }, []);

  // Keep other tabs and same-tab preference sync in step.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === KEY || event.key === null) setOn(read());
    };
    const onMaskChanged = () => {
      setOn(read());
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("privacyMaskChanged", onMaskChanged);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("privacyMaskChanged", onMaskChanged);
    };
  }, []);

  return [on, set];
}

/**
 * Reveal flag for a single private item that automatically re-hides whenever
 * Privacy Shield (`maskOn`) changes (e.g., toggled off and back on).
 */
export function useMaskReveal(maskOn) {
  const [revealed, setRevealed] = useState(false);
  const [prevMask, setPrevMask] = useState(maskOn);
  if (prevMask !== maskOn) {
    setPrevMask(maskOn);
    if (revealed) setRevealed(false);
  }
  const reveal = useCallback(() => setRevealed(true), []);
  return [revealed, reveal];
}

/**
 * Map of revealed private item keys that automatically clears whenever
 * Privacy Shield (`maskOn`) changes.
 */
export function useMaskRevealMap(maskOn) {
  const [keys, setKeys] = useState({});
  const [prevMask, setPrevMask] = useState(maskOn);
  if (prevMask !== maskOn) {
    setPrevMask(maskOn);
    if (Object.keys(keys).length > 0) setKeys({});
  }
  const reveal = useCallback((key) => setKeys((prev) => ({ ...prev, [key]: true })), []);
  return [keys, reveal, setKeys];
}
