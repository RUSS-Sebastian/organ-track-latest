import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "../api/axios";
import logo from "../assets/landing/organtrack-logo.svg";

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

    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const response = await axios.get("/me");
        if (!cancelled) setUser(response.data);
      } catch {
        if (!cancelled) setUser(null);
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

  // Block the app only while there is a token but no user data yet. Later
  // refreshes (e.g. after a language change) keep the current page on screen.
  if (loading && !user) {
    return <Splash />;
  }

  return <UserContext.Provider value={{ user, setToken, refreshUser }}>{children}</UserContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export const useUser = () => useContext(UserContext);
