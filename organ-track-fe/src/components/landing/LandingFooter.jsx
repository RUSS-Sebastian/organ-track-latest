import { Link } from "react-router-dom";
import logo from "../../assets/landing/logo.png";
import { container } from "./styles";

const linkClass = "inline-flex min-h-10 items-center text-body transition-colors hover:text-brand-700";

export default function LandingFooter({ t, routeLang }) {
  return (
    <footer className="border-t border-line bg-white">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr]`}>
        <div className="max-w-md">
          <a href="#top" className="inline-flex items-center gap-2 rounded-lg">
            <img src={logo} alt="" width="40" height="40" className="h-10 w-10" loading="lazy" />
            <span className="text-xl font-extrabold tracking-tight text-ink">
              Organ<span className="text-brand-700">Track</span>
            </span>
          </a>
          <p className="mt-3 font-medium text-ink">{t.footer.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{t.footer.disclaimer}</p>
        </div>

        <nav aria-label={t.footer.explore}>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-ink">{t.footer.explore}</p>
          <ul className="mt-3 space-y-1">
            {["how", "features", "organs", "faq"].map((id) => (
              <li key={id}>
                <a href={`#${id}`} className={linkClass}>
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t.footer.account}>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-ink">{t.footer.account}</p>
          <ul className="mt-3 space-y-1">
            <li>
              <Link to="/login" state={{ lang: routeLang }} className={linkClass}>
                {t.nav.login}
              </Link>
            </li>
            <li>
              <Link to="/register" state={{ lang: routeLang }} className={linkClass}>
                {t.footer.createAccount}
              </Link>
            </li>
            <li>
              <Link to="/Terms" state={{ lang: routeLang }} className={linkClass}>
                {t.footer.terms}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <p className={`${container} py-6 text-sm text-muted`}>{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
