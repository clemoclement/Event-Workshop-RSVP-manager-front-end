
import { useEffect, useState } from "react";
import { getEventAttendees } from "../../services/rsvpService.js";

export default function AttendeeList({ eventId, eventTitle }) {
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAttendees() {
    try {
      setLoading(true);
      setError("");

      const data = await getEventAttendees(eventId);

      setAttendees(Array.isArray(data) ? data : data.attendees || []);
    } catch (err) {
      setError(err.message || "Could not load attendees.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendees();
  }, [eventId]);

  return (
    <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Event attendees
          </h3>
          <p className="mt-1 text-sm text-slate-500">{eventTitle}</p>
        </div>

        <button
          type="button"
          onClick={loadAttendees}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="py-4 text-slate-500">Loading attendees...</p>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
          <button
            type="button"
            onClick={loadAttendees}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : attendees.length === 0 ? (
        <p className="py-4 text-slate-500">
          No attendees have RSVP'd to this event yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-3 font-semibold">Name</th>
                <th className="px-3 py-3 font-semibold">Email</th>
                <th className="px-3 py-3 font-semibold">RSVP status</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((attendee) => (
                <tr
                  key={attendee.user_id}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="px-3 py-3 font-medium text-slate-900">
                    {attendee.name || "Not provided"}
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    {attendee.email || "Not provided"}
                  </td>
                  <td className="px-3 py-3 capitalize text-slate-600">
                    {attendee.status || "Unknown"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
