import { useCallback, useEffect, useState } from "react";
import axios from "../../api/axios";

const STORAGE_KEY = "aiTextLang";

function readChoice() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "en" || value === "mm" ? value : null;
  } catch {
    return null;
  }
}

/**
 * The language of AI-written advice: the reader's own choice (remembered on
 * this device), else the app language. Returns [language, choose].
 */
export function useAiLang(appLang) {
  const [choice, setChoice] = useState(readChoice);
  const choose = useCallback((value) => {
    setChoice(value);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Private mode: the choice just lasts until the page closes.
    }
  }, []);
  return [choice ?? appLang, choose];
}

/**
 * The Burmese copy of one report's AI text.
 *
 * `saved` is the copy that came with the report (if it was made before).
 * Otherwise, once `enabled`, the server is asked to make it (POST `url`, with
 * `{ date }` when a date is given) and keeps it for next time.
 *
 * Returns { mm, status, retry }: status is "idle" | "loading" | "ready" | "error".
 */
export function useBurmeseText({ enabled, url, date = null, saved = null }) {
  const requestKey = `${url}|${date ?? ""}`;
  const [state, setState] = useState({ key: null, status: "idle", data: null });
  const needsRequest = enabled && !saved;

  useEffect(() => {
    if (!needsRequest || state.key === requestKey) return undefined; // not needed, or already asked
    let cancelled = false;
    axios
      .post(url, date ? { date } : {})
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, status: "ready", data: res.data?.mm ?? null });
      })
      .catch(() => {
        if (!cancelled) setState({ key: requestKey, status: "error", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [needsRequest, url, date, requestKey, state.key]);

  const retry = useCallback(() => setState({ key: null, status: "idle", data: null }), []);

  const current = state.key === requestKey ? state : null;
  const mm = saved ?? (current?.status === "ready" ? current.data : null);
  let status = "idle";
  if (enabled) status = mm ? "ready" : current?.status === "error" ? "error" : "loading";
  return { mm, status, retry };
}
