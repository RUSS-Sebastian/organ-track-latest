import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "../api/axios";
import logo from "../assets/landing/organtrack-logo.svg";
import { setDayResetHour } from "../utils/checkInClock";
import { clearUserClientData } from "../utils/clearUserClientData";
import { isPublicNoAuthRedirectPath } from "../utils/publicPaths";
import { applyPrivacyMask } from "../components/checkin/usePrivacyMask";

const UserContext = createContext();

/**
 * Branded loading screen, shown only while the first user data loads after
 * opening the app or logging in. It fades in after a short delay, so fast
 * loads never flash it.
 */
function Splash() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-screen place-items-center bg-white">
      <div className="flex animate-[splash-in_0.4s_ease-out_0.25s_both] flex-col items-center gap-5">
        <img src={logo} alt="" width="41" height="58" className="h-16 w-auto" />
        <span
          aria-hidden="true"
          className="h-1.5 w-28 overflow-hidden rounded-full bg-[#ddf2e6] motion-safe:[&>span]:animate-[splash-bar_1.2s_ease-in-out_infinite]"
        >
          <span className="block h-full w-1/2 rounded-full bg-[#0b7a3e]" />
        </span>
      </div>
    </div>
  );
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));
  const [refreshKey, setRefreshKey] = useState(0);

  // Re-fetch whenever the token changes or refreshUser() is called.
  useEffect(() => {
    let cancelled = false;

    const onPublicStandalone =
      typeof window !== "undefined" && isPublicNoAuthRedirectPath(window.location.pathname);

    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const response = await axios.get("/me", onPublicStandalone ? { skipAuthRedirect: true } : undefined);
        if (!cancelled) {
          const data = response.data;
          setUser(data);
          if (data && typeof data.day_reset_hour === "number") {
            setDayResetHour(data.id, data.day_reset_hour);
          }
          if (data?.id !== undefined && data?.id !== null) {
            try {
              const userKey = String(data.id);
              if (sessionStorage.getItem("privacyMaskHydratedFor") !== userKey) {
                applyPrivacyMask(Boolean(data.privacy_mask_default));
                sessionStorage.setItem("privacyMaskHydratedFor", userKey);
              }
            } catch {
              // Ignore sessionStorage errors (private mode / blocked storage).
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (onPublicStandalone && err?.response?.status === 401) {
            clearUserClientData();
            setToken(null);
          }
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();
    return () => {
      cancelled = true;
    };
  }, [token, refreshKey]);

  const refreshUser = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  // Block the app only while there is a token but no user data yet (except on
  // public standalone routes like /caregiver/:token and /emergency). Later
  // refreshes (e.g. after a language change) keep the current page on screen.
  const onPublicStandalone =
    typeof window !== "undefined" && isPublicNoAuthRedirectPath(window.location.pathname);
  if (loading && !user && !onPublicStandalone) {
    return <Splash />;
  }

  return <UserContext.Provider value={{ user, setToken, refreshUser, updateUser }}>{children}</UserContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export const useUser = () => useContext(UserContext);
