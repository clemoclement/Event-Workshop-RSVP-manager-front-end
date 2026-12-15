import { useEffect, useState } from "react";
import {
  getUserId,
  saveRsvp,
  cancelRsvp,
  getRsvpStatus,
} from "../services/rsvpService";

function RSVPButton({ eventId, onChange }) {
  const [status, setStatus] = useState(null); // "Going", "Interested" or null
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
}

  // When the button loads, check if this user already RSVPed
  useEffect(() => {
    if (!getUserId()) return;
    getRsvpStatus(eventId)
      .then((data) => setStatus(data.status))
      .catch(() => {});
  }, [eventId]);

  async function chooseStatus(newStatus) {
    if (!getUserId()) {
      window.location.href = "/login"; // ask Member 1 for the real route
      return;
    }
    setLoading(true);
    setError("");
    try {
      await saveRsvp(eventId, newStatus);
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
      await cancelRsvp(eventId);
      setStatus(null);
      if (onChange) onChange();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => chooseStatus("Going")}
          disabled={loading}
          className={`px-4 py-2 rounded text-sm font-medium border disabled:opacity-50 ${
            status === "Going"
              ? "bg-green-600 text-white border-green-600"
              : "bg-white text-green-700 border-green-600 hover:bg-green-50"
          }`}
        >
          Going
        </button>
        <button
          onClick={() => chooseStatus("Interested")}
          disabled={loading}
          className={`px-4 py-2 rounded text-sm font-medium border disabled:opacity-50 ${
            status === "Interested"
              ? "bg-amber-500 text-white border-amber-500"
              : "bg-white text-amber-700 border-amber-500 hover:bg-amber-50"
          }`}
        >
          Interested
        </button>
        {status && (
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-4 py-2 rounded text-sm font-medium border border-red-500 text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Cancel RSVP
          </button>
        )}
      </div>
      {status && <p className="mt-1 text-sm text-gray-600">Your RSVP: {status}</p>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );