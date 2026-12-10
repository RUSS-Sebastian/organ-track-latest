import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, ClipboardCheck, Info } from "lucide-react";
import AnimatedLogo from "../landing/AnimatedLogo";
import logo from "../../assets/landing/organtrack-logo.svg";
import { isNavActive, NAV_ITEMS, shellText } from "./navItems";

const AVATAR_SIZES = { sm: "h-9 w-9 text-base", md: "h-11 w-11 text-lg", lg: "h-16 w-16 text-2xl", xl: "h-24 w-24 text-4xl" };

/** Round avatar: the profile photo (`user.image` from /me), or the first initial. */
export function UserAvatar({ user, size = "md", src }) {
  const [failed, setFailed] = useState(null); // the URL that failed to load
  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();
  const photo = src ?? user?.image ?? null;
  const showPhoto = photo && failed !== photo;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 font-bold text-brand-800 ring-2 ring-white ${AVATAR_SIZES[size]}`}
    >
      {showPhoto ? (
        <img src={photo} alt="" className="h-full w-full object-cover" onError={() => setFailed(photo)} />
      ) : (
        initial
      )}
    </span>
  );
}

/** Hide/show text smoothly when the sidebar collapses (width + fade, no jump). */
function Reveal({ show, className = "", children }) {
  return (
    <span
      className={`overflow-hidden transition-[max-width,opacity] duration-300 ease-out ${
        show ? "max-w-[190px] opacity-100" : "max-w-0 whitespace-nowrap opacity-0"
      } ${className}`}
    >
      {children}
    </span>
  );
}

const LANG_OPTIONS = [
  { code: "en", short: "EN", full: "EN", name: "English", htmlLang: "en" },
  { code: "my", short: "မြန်", full: "မြန်မာ", name: "မြန်မာ", htmlLang: "my" },
];

function ShellLangToggle({ lang, onChangeLang, busy, compact = false }) {
  return (
    <div
      role="group"
      aria-label={shellText.switchLang[lang]}
      className="flex shrink-0 items-center rounded-full border border-line bg-white p-0.5"
    >
      {LANG_OPTIONS.map((option) => {
        const active = lang === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.htmlLang}
            aria-pressed={active}
            aria-label={option.name}
            disabled={busy}
            onClick={() => onChangeLang?.(option.code)}
            className={`min-h-12 rounded-full font-bold transition-colors duration-200 disabled:opacity-70 ${
              compact ? "px-2.5 text-xs sm:px-3 sm:text-sm" : "flex-1 px-3 text-sm"
            } ${active ? "bg-brand-700 text-white" : "text-body hover:bg-brand-50 hover:text-ink"}`}
          >
            {compact ? option.short : option.full}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Desktop sidebar (1024px and up). `collapsed` turns it into an 88px icon
 * rail; names then show as tooltips. Spacing is fixed so icons never move.
 */
export function SideNav({ user, lang, pathname, collapsed, onToggle, onChangeLang, langBusy }) {
  const open = !collapsed;
  const toggleLabel = collapsed ? shellText.expand[lang] : shellText.collapse[lang];
  const nextLang = lang === "my" ? "en" : "my";
  const nextLangLabel = nextLang === "my" ? shellText.switchToMy[lang] : shellText.switchToEn[lang];

  return (
    <aside
      id="app-sidebar"
      className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-[width] duration-300 ease-out lg:flex ${
        collapsed ? "w-[88px]" : "w-[272px]"
      }`}
    >
      {/* Round toggle on the sidebar's edge */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="app-sidebar"
        aria-label={toggleLabel}
        title={toggleLabel}
        className="absolute -right-[18px] top-[26px] z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-body shadow-[0_6px_16px_-8px_rgba(15,45,34,0.45)] transition-colors duration-200 hover:bg-brand-50 hover:text-ink"
      >
        <ChevronLeft
          size={18}
          aria-hidden="true"
          className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
        />
      </button>

      <div className="flex h-[88px] shrink-0 items-center px-[27px]">
        <AnimatedLogo to="/" showName={open} />
      </div>

      <nav aria-label={shellText.mainNav[lang]} className="no-scrollbar flex-1 overflow-y-auto px-[14px] pb-8 pt-2">
        <p
          className={`mb-3 px-[10px] text-xs font-bold uppercase tracking-[0.14em] text-muted transition-opacity duration-200 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        >
          {shellText.menu[lang]}
        </p>
        <ul className="space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.key, pathname);
            return (
              <li key={item.key}>
                <NavLink
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? item.long[lang] : undefined}
                  title={collapsed ? item.long[lang] : undefined}
                  className={`group relative flex min-h-[52px] items-center rounded-xl px-[10px] font-semibold transition-[background-color,color,gap] duration-300 ${
                    open ? "gap-3.5" : "gap-0"
                  } ${active ? "bg-brand-50 text-brand-800" : "text-body hover:bg-brand-50/60 hover:text-ink"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[14px] top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-brand-700 transition-opacity duration-200 ${
                      active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors duration-200 ${
                      active ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700 group-hover:bg-brand-100"
                    }`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <Reveal show={open} className="leading-snug">
                    {item.long[lang]}
                  </Reveal>
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* Shortcut to the most important daily task; becomes a round button when collapsed */}
        <div
          className={`mt-8 rounded-2xl border transition-[padding,background-color,border-color] duration-300 [@media(max-height:760px)]:mt-5 ${
            open ? "border-brand-200 bg-brand-50 p-5" : "border-transparent bg-transparent p-0"
          }`}
        >
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ${
              open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <p className="font-bold text-ink">{shellText.checkinTitle[lang]}</p>
              {/* Short laptop screens: title + button only, so nothing hides under the account area */}
              <p className="mt-1.5 text-sm leading-relaxed text-body [@media(max-height:760px)]:hidden">
                {shellText.checkinText[lang]}
              </p>
            </div>
          </div>
          <Link
            to="/checkin"
            aria-label={collapsed ? shellText.checkinButton[lang] : undefined}
            title={collapsed ? shellText.checkinButton[lang] : undefined}
            className={`flex min-h-11 items-center justify-center rounded-full bg-brand-700 font-semibold text-white transition-[width,margin,gap,background-color] duration-300 hover:bg-brand-800 ${
              open ? "mt-4 w-full gap-2 px-4" : "mx-auto mt-0 w-11 gap-0 px-0"
            }`}
          >
            <ClipboardCheck size={19} className="shrink-0" aria-hidden="true" />
            <Reveal show={open}>{shellText.checkinButton[lang]}</Reveal>
          </Link>
        </div>
      </nav>

      <div className="shrink-0 border-t border-line px-[14px] py-4">
        <div className="mb-3">
          {open ? (
            <ShellLangToggle lang={lang} onChangeLang={onChangeLang} busy={langBusy} />
          ) : (
            <button
              type="button"
              disabled={langBusy}
              onClick={() => onChangeLang?.(nextLang)}
              aria-label={nextLangLabel}
              title={nextLangLabel}
              className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-white text-xs font-bold text-ink transition-colors hover:bg-brand-50 disabled:opacity-70"
            >
              {lang === "my" ? "EN" : "မြန်"}
            </button>
          )}
        </div>
        <Link
          to="/settings"
          aria-label={`${shellText.account[lang]}: ${user?.name ?? ""}. ${shellText.openSettings[lang]}`}
          title={collapsed ? user?.name : undefined}
          className={`flex min-h-14 items-center rounded-xl px-[8px] transition-[background-color,gap] duration-300 hover:bg-brand-50 ${
            open ? "gap-3" : "gap-0"
          }`}
        >
          <UserAvatar user={user} />
          <Reveal show={open} className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-ink">{user?.name}</span>
            <span className="block truncate text-sm text-muted">{user?.email}</span>
          </Reveal>
          <Reveal show={open} className="shrink-0">
            <ChevronRight size={18} className="text-muted" aria-hidden="true" />
          </Reveal>
        </Link>
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ${
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <p className="mt-4 flex items-start gap-2 px-[8px] text-xs leading-relaxed text-muted [@media(max-height:760px)]:hidden">
              <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              {shellText.disclaimer[lang]}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** Phone and tablet top bar: logo, language switch, and account button. */
export function TopBar({ user, lang, scrolled, onChangeLang, langBusy }) {
  return (
    <header
      className={`sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-300 lg:hidden ${
        scrolled
          ? "border-line bg-white/90 shadow-[0_4px_20px_-14px_rgba(15,45,34,0.3)] backdrop-blur-md"
          : "border-transparent bg-white"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2 rounded-lg">
          <img src={logo} alt="" width="41" height="58" className="h-9 w-auto shrink-0" />
          <span className="truncate text-[1.05rem] font-extrabold tracking-tight text-ink">
            Organ<span className="text-brand-700">Track</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ShellLangToggle lang={lang} onChangeLang={onChangeLang} busy={langBusy} compact />
          <Link
            to="/settings"
            aria-label={`${shellText.account[lang]}: ${user?.name ?? ""}. ${shellText.openSettings[lang]}`}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full transition-colors duration-200 hover:bg-brand-50"
          >
            <UserAvatar user={user} size="sm" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Phone and tablet bottom tabs. Labels always show; the active tab gets a green pill. */
export function TabBar({ lang, pathname }) {
  return (
    <nav
      aria-label={shellText.mainNav[lang]}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-18px_rgba(15,45,34,0.35)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-[68px] max-w-[640px] grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.key, pathname);
          return (
            <li key={item.key}>
              <NavLink
                to={item.to}
                aria-current={active ? "page" : undefined}
                className="flex h-full flex-col items-center justify-center gap-1 px-1"
              >
                <span
                  className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 ${
                    active ? "bg-brand-100 text-brand-800" : "text-muted"
                  }`}
                >
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                </span>
                <span
                  className={`max-w-full truncate leading-tight transition-colors duration-200 ${
                    lang === "my" ? "text-[0.72rem]" : "text-[0.78rem]"
                  } ${active ? "font-bold text-brand-800" : "font-medium text-body"}`}
                >
                  {item.short[lang]}
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
