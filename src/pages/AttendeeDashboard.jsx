
import Dashboard from "./Dashboard.jsx";
import { useAuth } from "../context/useAuth.js";

export default function AttendeeDashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Welcome back</p>
            <p className="font-semibold text-slate-900">
              {user?.displayName || user?.email || "Attendee"}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>
      </header>

      <Dashboard />
    </main>
  );
}
