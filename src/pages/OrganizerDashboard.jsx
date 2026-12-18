
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../context/useAuth.js";

import EventForm from "../components/events/EventForm.jsx";
import EventDetail from "../components/events/EventDetail.jsx";
import AttendeeList from "../components/events/AttendeeList.jsx";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../services/eventService.js";

export default function OrganizerDashboard() {
  const { user, role } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendeeEvent, setAttendeeEvent] = useState(null);

  async function loadEvents() {
    try {
      setError("");
      const data = await getEvents();
      const eventList = Array.isArray(data) ? data : [];
      setEvents(eventList);

      if (selectedEvent) {
        const updatedEvent = eventList.find(
          (event) => event.id === selectedEvent.id
        );
        setSelectedEvent(updatedEvent || null);
      }

      return eventList;
    } catch (err) {
      setError(err.message || "Could not load events.");
      return [];
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleCreateEvent(eventData) {
    await createEvent(eventData);
    await loadEvents();
    setShowForm(false);
  }

  async function handleUpdateEvent(id, eventData) {
    await updateEvent(id, eventData);
    await loadEvents();
  }

  async function handleDeleteEvent(id) {
    await deleteEvent(id);
    setSelectedEvent(null);
    setAttendeeEvent(null);
    await loadEvents();
  }

  async function handleLogout() {
    await signOut(auth);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-purple-700">
              Organizer workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Organizer Dashboard
            </h1>
            <p className="mt-2 text-slate-600">
              Welcome, {user?.displayName || user?.email || "Organizer"}
            </p>
            <p className="text-sm text-slate-500">Role: {role}</p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </header>

        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total events</p>
            <p className="mt-2 text-3xl font-bold text-purple-700">
              {events.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Events with capacity
            </p>
            <p className="mt-2 text-3xl font-bold text-purple-700">
              {events.filter((event) => event.capacity).length}
            </p>
          </div>
        </section>

        <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Manage events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Create and manage your workshops and events.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedEvent(null);
                setAttendeeEvent(null);
                setShowForm(!showForm);
              }}
              className="rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800"
            >
              {showForm ? "Close form" : "+ Create event"}
            </button>
          </div>
        </section>

        {showForm && (
          <section className="mb-8">
            <EventForm onEventCreated={handleCreateEvent} />
          </section>
        )}

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
            <button
              onClick={loadEvents}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <section className="mb-8">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Your events
          </h2>

          {loading ? (
            <p className="rounded-xl bg-white p-6 text-slate-500">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="font-semibold text-slate-700">
                No events available yet.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Create your first event to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl bg-white p-6 shadow-sm"
                >
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                    {event.category || "Event"}
                  </span>

                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">{event.date}</p>
                  <p className="mt-1 text-sm text-slate-500">{event.venue}</p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        setShowForm(false);
                        setAttendeeEvent(null);
                        setSelectedEvent(event);
                      }}
                      className="rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                    >
                      Manage event
                    </button>

                    <button
                      onClick={() => {
                        setSelectedEvent(null);
                        setShowForm(false);
                        setAttendeeEvent(event);
                      }}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View attendees
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedEvent && (
          <section className="mb-8">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Event details
            </h2>

            <EventDetail
              event={selectedEvent}
              onUpdate={handleUpdateEvent}
              onDelete={handleDeleteEvent}
            />
          </section>
        )}

        {attendeeEvent && (
          <section className="mb-8">
            <AttendeeList
              eventId={attendeeEvent.id}
              eventTitle={attendeeEvent.title}
            />
          </section>
        )}
      </div>
    </main>
  );
}
