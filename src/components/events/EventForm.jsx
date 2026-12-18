
import { useState } from 'react'

function EventForm({ onEventCreated }) {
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

  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (formData.endTime <= formData.startTime) {
      alert('End time must be later than start time.')
      return
    }

    const newEvent = {
      ...formData,
      capacity: Number(formData.capacity),
    }

    try {
      setIsSubmitting(true)

      await onEventCreated(newEvent)

      setFormData({
        title: '',
        description: '',
        category: 'Workshop',
        date: '',
        startTime: '',
        endTime: '',
        venue: '',
        capacity: '',
      })

      alert('Event created successfully!')
    } catch (error) {
      alert(error.message || 'Failed to create event.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputStyles =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-800 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100'

  const labelStyles =
    'mb-2 block text-sm font-semibold text-gray-700'

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg sm:p-8">

        <div className="mb-8">
          <span className="mb-3 inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
            ORGANIZER WORKSPACE
          </span>

          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Create an event
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Bring people together. Fill in the details below to create your event.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label htmlFor="title" className={labelStyles}>
              Event title
            </label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Creative Futures Workshop"
              className={inputStyles}
              required
            />
          </div>

          <div>
            <label htmlFor="description" className={labelStyles}>
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell people what your event is about..."
              rows="4"
              className={`${inputStyles} resize-y`}
              required
            />
          </div>

          <div>
            <label htmlFor="category" className={labelStyles}>
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={inputStyles}
            >
              <option value="Workshop">Workshop</option>
              <option value="Talk">Talk</option>
              <option value="Community">Community</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label htmlFor="date" className={labelStyles}>
                Date
              </label>
              <input
                id="date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className={inputStyles}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div>
              <label htmlFor="venue" className={labelStyles}>
                Venue
              </label>
              <input
                id="venue"
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                placeholder="Enter event venue"
                className={inputStyles}
                required
              />
            </div>

            <div>
              <label htmlFor="startTime" className={labelStyles}>
                Start time
              </label>
              <input
                id="startTime"
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className={inputStyles}
                required
              />
            </div>

            <div>
              <label htmlFor="endTime" className={labelStyles}>
                End time
              </label>
              <input
                id="endTime"
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className={inputStyles}
                required
              />
            </div>

          </div>

          <div>
            <label htmlFor="capacity" className={labelStyles}>
              Available seats
            </label>
            <input
              id="capacity"
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              placeholder="e.g. 50"
              min="1"
              className={inputStyles}
              required
            />
            <p className="mt-2 text-xs text-gray-400">
              Enter the maximum number of attendees for this event.
            </p>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-purple-600 px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? 'Creating event...' : 'Create event'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default EventForm
