import { useEffect, useState } from "react";
import {
  cancelRsvp,
  getRsvpStatus,
  getToken,
  saveRsvp,
} from "../services/rsvpService";

// event = { id, title, date, venue }
function RSVPButton({ event, onChange }) {
  const [status, setStatus] = useState(null); // "Going", "Interested" or null
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) return;
    getRsvpStatus(event.id)
      .then((data) => setStatus(data.status))
      .catch(() => {});
  }, [event.id]);

  async function choose(newStatus) {
    if (!getToken()) {
      window.location.href = "/login"; // ask Member 1 for the real route
      return;
    }
    setLoading(true);
    setError("");
    try {
      await saveRsvp(event, newStatus);
      setStatus(newStatus);
      if (onChange) onChange();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function handleCancel() {
    setLoading(true);
    setError("");
    try {
      await cancelRsvp(event.id);
      setStatus(null);
      if (onChange) onChange();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  const going = status === "Going";

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => choose("Going")}
          disabled={loading || going}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-default ${
            going
              ? "bg-emerald-100 text-emerald-800"
              : "bg-neutral-900 text-white hover:bg-neutral-700 disabled:opacity-60"
          }`}
        >
          {going ? "You're going ✓" : "RSVP now"}
        </button>
        {!going && (
          <button
            onClick={() => choose("Interested")}
            disabled={loading || status === "Interested"}
            className="rounded-xl border border-amber-400 px-4 py-3 text-sm font-medium text-amber-800 hover:bg-amber-50 disabled:bg-amber-100"
          >
            {status === "Interested" ? "Interested ✓" : "Interested"}
          </button>
        )}
        {status && (
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-2 py-3 text-sm text-neutral-500 underline hover:text-red-600"
          >
            Cancel
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default RSVPButton;