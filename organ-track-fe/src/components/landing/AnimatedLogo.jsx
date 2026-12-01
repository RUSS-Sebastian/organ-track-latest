import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// The point where both leaves meet the stem, in the SVG's own coordinates.
// Leaves grow and sway around this point.
const LEAF_BASE = "32 36.5";

// The owner's logo (organtrack-logo.svg), inlined so each part can move.
// Each leaf sits in its own <g> with no transformed parent, so LEAF_BASE is exact.
const LEAF_PATH = "M31 40 C25 35 9 28 9 16.5 C9 10 13.5 5.5 19.5 5.5 C25 5.5 29 9.5 31 14 Z";
const LEAF_PLACEMENT = "translate(32 36.5) scale(0.88) translate(-32 -40)";

const LETTERS = [
  ...[..."Organ"].map((char) => ({ char, color: "text-ink" })),
  ...[..."Track"].map((char) => ({ char, color: "text-brand-700" })),
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// `to` renders a router Link (no page reload); otherwise a plain anchor to `href`.
// `showName={false}` hides the name smoothly (collapsed sidebar); it stays for screen readers.
export default function AnimatedLogo({ href = "#top", to, onClick, showName = true }) {
  const root = useRef(null);

  // One-time "sprout" intro: pot, rim, stem, leaves, then the name.
  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 0.15, defaults: { ease: "back.out(1.8)" } })
          .from("[data-logo-pot]", { scaleY: 0, autoAlpha: 0, transformOrigin: "50% 100%", duration: 0.45 })
          .from("[data-logo-rim]", { scaleX: 0, transformOrigin: "50% 50%", duration: 0.35 }, "-=0.2")
          .from(
            "[data-logo-stem]",
            { scaleY: 0, transformOrigin: "50% 100%", duration: 0.3, ease: "power2.out" },
            "-=0.1",
          )
          .from(
            "[data-logo-leaf]",
            {
              scale: 0,
              rotation: (i) => (i === 0 ? -35 : 35),
              svgOrigin: LEAF_BASE,
              duration: 0.65,
              stagger: 0.08,
            },
            "-=0.05",
          )
          .from("[data-logo-letter]", { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.035 }, "-=0.5")
          // A single happy sway, then still.
          .to(
            "[data-logo-leaf]",
            {
              rotation: (i) => (i === 0 ? -7 : 7),
              svgOrigin: LEAF_BASE,
              duration: 0.32,
              ease: "sine.inOut",
              yoyo: true,
              repeat: 1,
            },
            "-=0.15",
          );
      });
    },
    { scope: root },
  );

  // Hover: the leaves wiggle once. Ignored while another wiggle is running.
  const wiggle = contextSafe((event) => {
    if (prefersReducedMotion()) return;
    const leaves = event.currentTarget.querySelectorAll("[data-logo-leaf]");
    if (!leaves?.length || gsap.isTweening(leaves[0])) return;

    gsap
      .timeline()
      .to(leaves, { rotation: (i) => (i === 0 ? -10 : 10), svgOrigin: LEAF_BASE, duration: 0.16, ease: "sine.out" })
      .to(leaves, { rotation: (i) => (i === 0 ? 6 : -6), svgOrigin: LEAF_BASE, duration: 0.2, ease: "sine.inOut" })
      .to(leaves, { rotation: 0, svgOrigin: LEAF_BASE, duration: 0.5, ease: "elastic.out(1, 0.45)" });
  });

  const Wrapper = to ? Link : "a";
  const linkProps = to ? { to } : { href };

  return (
    <Wrapper
      ref={root}
      {...linkProps}
      onClick={onClick}
      onMouseEnter={wiggle}
      onFocus={wiggle}
      className={`flex shrink-0 items-center rounded-lg transition-[gap] duration-300 ${showName ? "gap-2" : "gap-0"}`}
    >
      <svg
        viewBox="11.5 5.5 41 57.5"
        aria-hidden="true"
        className="h-10 w-[28.5px] overflow-visible sm:h-12 sm:w-[34.2px]"
      >
        <g data-logo-leaf>
          <g transform={LEAF_PLACEMENT}>
            <path d={LEAF_PATH} fill="#0B7A3E" />
          </g>
        </g>
        <g data-logo-leaf>
          <g transform={LEAF_PLACEMENT}>
            <path d={LEAF_PATH} transform="translate(64 0) scale(-1 1)" fill="#0B7A3E" />
          </g>
        </g>
        <path data-logo-stem d="M32 36 V41" stroke="#0B7A3E" strokeWidth="3" strokeLinecap="round" />
        <rect data-logo-rim x="13" y="41.5" width="38" height="6" rx="3" fill="#F2A93B" />
        <path
          data-logo-pot
          d="M16.5 49.5 H47.5 L45 59.8 Q44.5 62 42.2 62 H21.8 Q19.5 62 19 59.8 Z"
          fill="#0B7A3E"
          stroke="#0B7A3E"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>

      <span className="text-[1.05rem] font-extrabold tracking-tight sm:text-xl">
        <span className="sr-only">OrganTrack</span>
        <span
          aria-hidden="true"
          className={`inline-block overflow-hidden whitespace-nowrap align-middle transition-[max-width,opacity] duration-300 ease-out ${
            showName ? "max-w-[220px] opacity-100" : "max-w-0 opacity-0"
          }`}
        >
          {LETTERS.map((letter, i) => (
            <span key={i} data-logo-letter className={`inline-block ${letter.color}`}>
              {letter.char}
            </span>
          ))}
        </span>
      </span>
    </Wrapper>
  );
}
