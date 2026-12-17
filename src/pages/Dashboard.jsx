import { useEffect, useState } from "react";
import RSVPButton from "../components/RSVPButton";
import { getMyRsvps, getRsvpSummary } from "../services/rsvpService";

// The API sends UTC times without a "Z", so add it before reading them
function toDate(value) {
  if (!value) return null;
  return new Date(/Z$|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`);
}

function formatDay(value) {
  const date = toDate(value);
  return date
    ? date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
    : "Date to be announced";
}

function formatTime(value) {
  const date = toDate(value);
  return date
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : "";
}

function toEvent(rsvp) {
  return {
    id: rsvp.event_id,
    title: rsvp.event_title,
    date: rsvp.event_date,
    venue: rsvp.event_venue,
  };
}

function Stat({ label, value, tint }) {
  return (
    <div className={`rounded-2xl p-5 ${tint}`}>
      <p className="text-3xl font-semibold">{String(value).padStart(2, "0")}</p>
      <p className="mt-1 text-sm text-neutral-600">{label}</p>
    </div>
  );
}

function Badge({ status }) {
  const colour =
    status === "Going" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${colour}`}>{status}</span>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const [summaryData, list] = await Promise.all([getRsvpSummary(), getMyRsvps()]);
      setSummary(summaryData);
      setRsvps(list);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    Promise.all([getRsvpSummary(), getMyRsvps()])
      .then(([summaryData, list]) => {
        if (cancelled) return;
        setSummary(summaryData);
        setRsvps(list);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="p-6 text-neutral-500">Loading...</p>;
  if (error)
    return (
      <p role="alert" className="p-6 text-red-600">
        {error}
      </p>
    );

  const next = summary.next_event;

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
        Your dashboard
      </p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">You've got plans.</h1>
      <p className="mt-2 text-neutral-600">
        Everything you're attending, all in one calm little corner.
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Upcoming" value={summary.upcoming} tint="bg-sky-50" />
        <Stat label="Events attended" value={summary.attended} tint="bg-emerald-50" />
        <Stat label="Interested" value={summary.interested} tint="bg-orange-50" />
      </section>

      {next && (
        <section className="mt-8 rounded-3xl border border-neutral-200 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Next event
              </p>
              <h2 className="mt-2 text-2xl font-semibold">{next.event_title}</h2>
            </div>
            <Badge status={next.status} />
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Date</dt>
              <dd>{formatDay(next.event_date)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Time</dt>
              <dd>{formatTime(next.event_date)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Venue</dt>
              <dd>{next.event_venue || "To be announced"}</dd>
            </div>
          </dl>
        </section>
      )}

      <h2 className="mt-10 text-xl font-semibold">All my RSVPs</h2>
      {rsvps.length === 0 ? (
        <p className="mt-3 text-neutral-600">You haven't RSVPed to any events yet.</p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {rsvps.map((rsvp) => (
            <li key={rsvp.event_id} className="rounded-2xl border border-neutral-200 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  {rsvp.event_title || "Untitled event"}
                </h3>
                <Badge status={rsvp.status} />
              </div>
              <p className="mt-1 text-sm text-neutral-600">
                {formatDay(rsvp.event_date)}
                {rsvp.event_venue ? ` · ${rsvp.event_venue}` : ""}
              </p>
              <RSVPButton event={toEvent(rsvp)} onChange={refresh} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default Dashboard;
