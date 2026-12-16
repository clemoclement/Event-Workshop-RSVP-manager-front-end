
import EventDetail from './EventDetail'

function EventList({ events = [], onUpdate, onDelete }) {
  if (events.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-500 text-lg">
          No events available at the moment.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {events.map((event) => (
        <EventDetail
          key={event.id}
          event={event}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default EventList
