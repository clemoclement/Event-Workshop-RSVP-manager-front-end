
function EventDetail({ event }) {
  if (!event) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <p className="text-gray-500">No event selected.</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-6">
      <div className="mb-4">
        <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium mb-3">
          {event.category || 'Event'}
        </span>

        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          {event.title || 'Untitled event'}
        </h2>

        <p className="text-gray-600 leading-relaxed">
          {event.description || 'No description available.'}
        </p>
      </div>

      <div className="border-t border-gray-200 pt-5 mt-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Event information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-semibold text-gray-800">
              {event.date || 'Not specified'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Start time</p>
            <p className="font-semibold text-gray-800">
              {event.startTime || 'Not specified'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">End time</p>
            <p className="font-semibold text-gray-800">
              {event.endTime || 'Not specified'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Venue</p>
            <p className="font-semibold text-gray-800">
              {event.venue || 'Not specified'}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-5 mt-5">
        <p className="text-sm text-gray-500">Available seats</p>
        <p className="text-2xl font-bold text-purple-700">
          {event.capacity ?? 'Not specified'}
        </p>
      </div>
    </div>
  )
}

export default EventDetail
