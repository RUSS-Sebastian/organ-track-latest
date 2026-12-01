import { useEffect, useState } from "react";
import axios from "../../api/axios";

/**
 * GET /health-profile for the pages that link to the profile (Home, the organ
 * page, Settings, the symptom checker). The profile is optional, so a failed
 * request counts as "no profile" (data: null) and never shows an error.
 * Returns [{ loaded, data }, setState].
 */
export function useHealthProfile() {
  const [state, setState] = useState({ loaded: false, data: null });

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/health-profile")
      .then((res) => {
        if (!cancelled) setState({ loaded: true, data: res.data ?? null });
      })
      .catch(() => {
        if (!cancelled) setState({ loaded: true, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return [state, setState];
}
