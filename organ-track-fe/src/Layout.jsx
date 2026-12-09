import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useUser } from "./context/UserContext";
import { SideNav, TabBar, TopBar } from "./components/app/AppNav";
import RouteFallback from "./components/app/RouteFallback";
import { shellText, userLang } from "./components/app/navItems";

gsap.registerPlugin(useGSAP);

const COLLAPSE_KEY = "sidebarCollapsed";

// The laptop sidebar remembers whether it was collapsed (this browser only).
function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Frame for every logged-in page: sidebar on laptops, top bar + bottom tabs
 * on phones and tablets. The frame stays mounted while pages change, so only
 * the page area moves.
 */
export default function Layout() {
  const { user } = useUser();
  const { pathname } = useLocation();
  const lang = userLang(user);
  const pageRef = useRef(null);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 4);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggleSidebar = () => {
    setCollapsed((was) => {
      const next = !was;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // Not remembered; it still works for this visit.
      }
      return next;
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // New page: start at the top, then a short fade-up (skipped for reduced motion).
  useGSAP(
    () => {
      window.scrollTo(0, 0);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          pageRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.32, ease: "power2.out", clearProps: "transform" },
        );
      });
    },
    { dependencies: [pathname], scope: pageRef },
  );

  return (
    <div data-lang={lang === "my" ? "mm" : "en"} className="app-shell min-h-screen bg-[#F7FAF8] font-display text-body antialiased">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-700 focus:px-5 focus:py-3 focus:font-semibold focus:text-white"
      >
        {shellText.skip[lang]}
      </a>

      <SideNav user={user} lang={lang} pathname={pathname} collapsed={collapsed} onToggle={toggleSidebar} />
      <TopBar user={user} lang={lang} scrolled={scrolled} />

      {/* Page area widens together with the sidebar */}
      <main
        id="app-main"
        className={`transition-[padding] duration-300 ease-out ${collapsed ? "lg:pl-[88px]" : "lg:pl-[272px]"}`}
      >
        {/* Bottom padding keeps content clear of the phone tab bar */}
        <div
          ref={pageRef}
          className="mx-auto w-full max-w-[1200px] px-4 pb-[calc(100px+var(--report-card-space,0px)+env(safe-area-inset-bottom))] pt-4 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"
        >
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <TabBar lang={lang} pathname={pathname} />
    </div>
  );
}
