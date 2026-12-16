
import { useState } from 'react'
import EventForm from './components/events/EventForm'
import EventList from './components/events/EventList'
import './App.css'

function App() {
  const [events, setEvents] = useState([])

  // Add a newly created event
  function handleEventCreated(newEvent) {
    setEvents((previousEvents) => [
      ...previousEvents,
      newEvent,
    ])
  }

  // Update an existing event
  function handleUpdateEvent(eventId, updatedData) {
    setEvents((previousEvents) =>
      previousEvents.map((event) =>
        event.id === eventId
          ? { ...event, ...updatedData }
          : event
      )
    )
  }

  // Delete an event
  function handleDeleteEvent(eventId) {
    setEvents((previousEvents) =>
      previousEvents.filter((event) => event.id !== eventId)
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <header className="bg-purple-700 px-6 py-8 text-white shadow-md">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold">
            Event & Workshop Manager
          </h1>

          <p className="mt-2 text-purple-100">
            Discover events, create experiences and bring people together.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">

        <EventForm onEventCreated={handleEventCreated} />

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Upcoming Events
            </h2>

            <p className="mt-1 text-gray-500">
              Explore the events created by organizers.
            </p>
          </div>

          <EventList
            events={events}
            onUpdate={handleUpdateEvent}
            onDelete={handleDeleteEvent}
          />
        </section>

      </main>

      <footer className="mt-12 bg-gray-900 px-6 py-6 text-center text-sm text-gray-300">
        Event & Workshop RSVP Manager
      </footer>

    </div>
  )
}

export default App
