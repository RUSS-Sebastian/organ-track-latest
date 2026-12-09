/**
 * Minimal loading indicator shown while a lazy-loaded route chunk downloads.
 * Matches the branded splash bar tokens and respects reduced motion.
 */
export default function RouteFallback() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[60vh] place-items-center bg-transparent">
      <span
        aria-hidden="true"
        className="h-1.5 w-28 overflow-hidden rounded-full bg-[#ddf2e6] motion-safe:[&>span]:animate-[splash-bar_1.2s_ease-in-out_infinite]"
      >
        <span className="block h-full w-1/2 rounded-full bg-[#0b7a3e]" />
      </span>
    </div>
  );
}
