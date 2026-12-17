// Skeleton cards that look like the real cards, so the page does not jump
// when the events arrive. The pulse stops for people who prefer less motion.
export default function Loading({ count = 3, label = "Loading events" }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}…</span>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="rounded-3xl border border-slate-200 bg-white p-4 motion-safe:animate-pulse">
            <div className="h-28 rounded-2xl bg-slate-200" />
            <div className="mt-4 space-y-2">
              <div className="h-4 w-4/5 rounded bg-slate-200" />
              <div className="h-3 w-3/5 rounded bg-slate-200" />
              <div className="h-3 w-2/5 rounded bg-slate-200" />
            </div>
            <div className="mt-5 h-10 rounded-full bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}