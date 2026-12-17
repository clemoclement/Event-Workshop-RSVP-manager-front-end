<<<<<<< HEAD
import { useAuth } from "../context/useAuth.js";
=======
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import EventCard from "../components/EventCard.jsx";
import PayButton from "../components/PayButton.jsx";

const API = "http://127.0.0.1:8000";
>>>>>>> 2c128e9 (add AttendeeDashboard.jsx add PayButton.jsx)

export default function AttendeeDashboard() {
  const { logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/events`)
      .then((res) => {
        if (!res.ok) throw new Error("Could not load events");
        return res.json();
      })
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl rounded-lg bg-white p-8 shadow-lg">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Attendee Dashboard</h1>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-slate-300 px-4 py-2 font-semibold text-slate-700"
          >
            Log out
          </button>
        </div>
        <p className="mt-4 text-slate-600">Browse workshops and RSVP with M-Pesa.</p>

        {loading && <p className="mt-6 text-slate-500">Loading events...</p>}
        {error && <p className="mt-6 text-red-600">{error}</p>}
        {!loading && !error && events.length === 0 && (
          <p className="mt-6 text-slate-500">No events yet.</p>
        )}

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event}>
              <PayButton eventId={event.id} />
            </EventCard>
          ))}
        </div>
      </div>
    </main>
  );
}