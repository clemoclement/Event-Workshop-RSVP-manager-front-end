import { Link } from "react-router-dom";
import { isValidDate, parseEventDate, relativeLabel } from "../utils/date.js";

// Pastel colours for the date tile. The same event always gets the same colour.
const TONES = [
  { tile: "bg-sky-100", text: "text-sky-900" },
  { tile: "bg-orange-100", text: "text-orange-900" },
  { tile: "bg-emerald-100", text: "text-emerald-900" },
];

function toneFor(id) {
  const total = String(id).split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return TONES[total % TONES.length];
}

// Shown in the top-right corner. Uses real numbers when the backend sends them,
// otherwise falls back to "Today / Tomorrow / In N days".
function statusText(event) {
  const spots = event.spotsLeft ?? event.spots_left;
  if (spots != null) return `${spots} spots left`;
  if (event.attending != null) return `${event.attending} attending`;
  return relativeLabel(event.date);
}

// One event. Member 4's RSVP button goes in as a child:
//   <EventCard event={event}><RSVPButton eventId={event.id} /></EventCard>
// Backend fields used: id, title, date (YYYY-MM-DD), venue, description.
// Optional: time, category, spotsLeft, attending.
export default function EventCard({ event, children }) {
  const date = parseEventDate(event.date);
  const valid = isValidDate(date);
  const tone = toneFor(event.id);
  const day = valid ? date.getDate() : "–";
  const month = valid ? date.toLocaleString("en-GB", { month: "short" }) : "";
  const longDate = valid ? date.toLocaleDateString("en-GB", { dateStyle: "full" }) : "Date to be confirmed";

  return (
    <article className="flex h-full w-full flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className={`flex h-32 flex-col justify-between rounded-2xl p-4 ${tone.tile} ${tone.text}`}>
        <div className="flex items-start justify-between gap-2 text-xs">
          {event.category ? (
            <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-slate-700">{event.category}</span>
          ) : (
            <span />
          )}
          <span className="font-medium">{statusText(event)}</span>
        </div>
        <time dateTime={event.date} className="flex items-baseline gap-2">
          <span className="text-4xl font-semibold leading-none">{day}</span>
          <span className="text-sm font-bold uppercase tracking-wide">{month}</span>
          <span className="sr-only">{longDate}</span>
        </time>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900">{event.title}</h3>
        {event.time && <p className="mt-1 text-sm text-slate-600">{event.time}</p>}
        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-500">
          <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span>{event.venue}</span>
        </p>
        {event.description && <p className="mt-3 line-clamp-2 flex-1 text-sm text-slate-600">{event.description}</p>}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        {children}
        <Link
          to={`/events/${event.id}`}
          aria-label={`View details for ${event.title}`}
          className={
            children
              ? "text-center text-sm font-semibold text-violet-700 hover:underline"
              : "rounded-full bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          }
        >
          View details
        </Link>
      </div>
    </article>
  );
}