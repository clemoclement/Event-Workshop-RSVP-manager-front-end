import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="max-w-md w-full mx-4 rounded-lg bg-white p-8 text-center shadow-lg">
        <h1 className="text-3xl font-bold text-slate-900">
          Event Workshop RSVP Manager
        </h1>
        <p className="mt-3 text-slate-600">
          Welcome to the Event Workshop RSVP Manager! This application allows you to manage RSVPs for your events efficiently. You can register as an attendee or an organizer, and access different features based on your role.
        </p>
        <button
          type="button"
          className="mt-6 rounded-md bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          onClick={() => setCount((currentCount) => currentCount + 1)}
        >
          Count is {count}
        </button>
      </div>
    </main>
  )
}

export default App
