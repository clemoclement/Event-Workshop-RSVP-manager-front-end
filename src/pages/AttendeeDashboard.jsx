import { useAuth } from "../context/AuthContext.jsx";

export default function AttendeeDashboard() {
  const { logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl rounded-lg bg-white p-8 shadow-lg">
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
        <p className="mt-4 text-slate-600">Browse workshops and manage your upcoming RSVPs.</p>
      </div>
    </main>
  );
}
