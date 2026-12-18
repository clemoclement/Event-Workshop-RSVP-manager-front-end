
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EventDetail from "../components/events/EventDetail.jsx";
import { useAuth } from "../context/useAuth.js";
import {
  getEvent,
  updateEvent,
  deleteEvent,
} from "../services/eventService.js";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvent() {
      try {
        setLoading(true);
        setError("");
        const data = await getEvent(id);
        setEvent(data);
      } catch (err) {
        setError(err.message || "Could not load event details.");
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [id]);

  async function handleUpdate(eventId, eventData) {
    await updateEvent(eventId, eventData);
    const updatedEvent = await getEvent(eventId);
    setEvent(updatedEvent);
  }

  async function handleDelete(eventId) {
    await deleteEvent(eventId);
    navigate(role === "organizer" ? "/organizer-dashboard" : "/");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <p className="text-center text-slate-600">
          Loading event details...
        </p>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">
            Event not found
          </h1>
          <p className="mt-3 text-slate-600">
            {error || "This event may have been deleted."}
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white"
          >
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="mb-6 inline-block font-semibold text-purple-700 hover:underline"
        >
          ← Back to events
        </Link>

        <h1 className="mb-6 text-3xl font-bold text-slate-900">
          Event Details
        </h1>

        <EventDetail
          event={event}
          onUpdate={role === "organizer" ? handleUpdate : undefined}
          onDelete={role === "organizer" ? handleDelete : undefined}
        />
      </div>
    </main>
  );
}
