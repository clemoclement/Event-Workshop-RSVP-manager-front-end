import { useAuth } from "../context/AuthContext.jsx";
import Dashboard from "./Dashboard.jsx";

export default function AttendeeDashboard() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-5xl justify-end px-4 pt-4 sm:px-8">
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Log out
        </button>
      </div>
      <Dashboard />
    </div>
  );
}
