import { useState } from "react";
import RSVPButton from "../components/RSVPButton.jsx";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard.jsx";
import Loading from "../components/Loading.jsx";
import StateMessage from "../components/StateMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useEvents from "../hooks/useEvents.js";
import { isValidDate, parseEventDate } from "../utils/date.js";

const FIRST_BATCH = 3;

// Dark "Up next" card showing the soonest event.
function UpNext({ event }) {
  const date = parseEventDate(event.date);
  const when = isValidDate(date)
    ? `${date.toLocaleDateString("en-GB", { month: "long", day: "numeric" })}${event.time ? ` · ${event.time}` : ""}`
    : "Date to be confirmed";
  const weekday = isValidDate(date) ? date.toLocaleDateString("en-GB", { weekday: "long" }) : "";

  return (
    <div className="rounded-3xl bg-slate-900 p-7 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Up next</p>
      <h2 className="mt-10 line-clamp-3 font-serif text-3xl italic leading-tight sm:text-4xl">{event.title}</h2>
      <div className="mt-8 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
        <div className="min-w-0">
          {weekday && <p className="text-xs text-slate-400">{weekday}</p>}
          <p className="truncate text-sm font-semibold">{when}</p>
        </div>
        <Link
          to={`/events/${event.id}`}
          aria-label={`View details for ${event.title}`}
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-amber-300 text-slate-900 hover:bg-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { events, loading, error, retry } = useEvents();
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? events : events.slice(0, FIRST_BATCH);
  const canExpand = !showAll && events.length > FIRST_BATCH;

  return (
    <>
      <section aria-labelledby="hero-heading" className="grid items-center gap-10 pb-14 lg:grid-cols-2 lg:gap-12 lg:pb-20">
        <div>
          <p className="mb-5 inline-block rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Find your next good thing
          </p>
          <h1 id="hero-heading" className="text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 min-[420px]:text-5xl sm:text-6xl">
            Show up. Join in.
            <span className="block font-serif font-normal italic text-violet-600">Belong.</span>
          </h1>
          <p className="mt-6 max-w-md text-slate-600">
            Discover workshops, talks, and community gatherings. One simple RSVP is all it takes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#events"
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              Explore events
            </a>
            {!user && (
              <Link
                to="/register"
                className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                Create an account
              </Link>
            )}
          </div>
        </div>
        {!loading && !error && events.length > 0 && <UpNext event={events[0]} />}
      </section>

      <section id="events" aria-labelledby="events-heading" className="scroll-mt-24">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Coming soon</p>
            <h2 id="events-heading" className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Events worth showing up for
            </h2>
          </div>
          {canExpand && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="flex-none text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-900"
            >
              View all events
            </button>
          )}
        </div>

        {loading && <Loading />}

        {!loading && error && (
          <StateMessage
            tone="error"
            title="Could not load events"
            message="Check your internet connection and try again."
            actionLabel="Try again"
            onAction={retry}
          />
        )}

        {!loading && !error && events.length === 0 && (
          <StateMessage title="No upcoming events yet" message="New workshops and meetups will show up here. Check back soon." />
        )}

        {!loading && !error && events.length > 0 && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((event) => (
              <li key={event.id} className="flex">
                <EventCard event={event}>
                  <RSVPButton event={event} />
                </EventCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}