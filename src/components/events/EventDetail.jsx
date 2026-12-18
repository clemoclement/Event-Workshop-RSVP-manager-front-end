
import { useEffect, useState } from 'react'

function EventDetail({ event, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Workshop',
    date: '',
    startTime: '',
    endTime: '',
    venue: '',
    capacity: '',
  })

  // Keep the form fields in sync with the selected event
  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || '',
        description: event.description || '',
        category: event.category || 'Workshop',
        date: event.date || '',
        startTime: event.startTime || '',
        endTime: event.endTime || '',
        venue: event.venue || '',
        capacity: event.capacity ?? '',
      })
    }
  }, [event])

  if (!event) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <p className="text-gray-500">No event selected.</p>
      </div>
    )
  }

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  // Save changes to the backend
  async function handleSave(e) {
    e.preventDefault()

    if (formData.endTime <= formData.startTime) {
      alert('End time must be later than start time.')
      return
    }

    try {
      setIsSaving(true)

      await onUpdate(event.id, {
        ...formData,
        capacity: Number(formData.capacity),
      })

      setIsEditing(false)
      alert('Event updated successfully!')
    } catch (error) {
      alert(error.message || 'Failed to update event.')
    } finally {
      setIsSaving(false)
    }
  }

  // Delete the event from the backend
  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    )

    if (!confirmed) {
      return
    }

    try {
      setIsDeleting(true)

      await onDelete(event.id)

      alert('Event deleted successfully!')
    } catch (error) {
      alert(error.message || 'Failed to delete event.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-6">

      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-4">

          <h2 className="text-2xl font-bold text-gray-900">
            Edit Event
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Event title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              <option value="Workshop">Workshop</option>
              <option value="Talk">Talk</option>
              <option value="Community">Community</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start time
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End time
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Venue
            </label>
            <input
              type="text"
              name="venue"
              value={formData.venue}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Available seats
            </label>
            <input
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              min="1"
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-purple-700 text-white px-5 py-2 rounded-lg hover:bg-purple-800 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
              className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-300 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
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

          {(onUpdate || onDelete) && (
            <div className="border-t border-gray-200 pt-5 mt-5 flex gap-3">
              {onUpdate && (
                <button
                  onClick={() => setIsEditing(true)}
                  disabled={isDeleting}
                  className="bg-purple-700 text-white px-5 py-2 rounded-lg hover:bg-purple-800 disabled:opacity-60"
                >
                  Edit Event
                </button>
              )}

              {onDelete && (
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 disabled:opacity-60"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Event'}
                </button>
              )}
            </div>
          )}
        </>
      )}

    </div>
  )
}

export default EventDetail
