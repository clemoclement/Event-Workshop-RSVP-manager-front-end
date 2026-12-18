
import { useEffect, useState } from "react";
import {
  cancelRsvp,
  getRsvpStatus,
  getToken,
  saveRsvp,
  updateRsvp,
} from "../services/rsvpService.js";

function RSVPButton({ event, onChange }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      setStatus(null);
      return;
    }

    let cancelled = false;

    getRsvpStatus(event.id)
      .then((data) => {
        if (!cancelled) setStatus(data.status || null);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [event.id]);

  async function choose(newStatus) {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (status) {
        await updateRsvp(event.id, newStatus);
      } else {
        await saveRsvp(event, newStatus);
      }

      setStatus(newStatus);

      if (onChange) await onChange();
    } catch (err) {
      setError(err.message || "Could not save your RSVP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    setLoading(true);
    setError("");

    try {
      await cancelRsvp(event.id);
      setStatus(null);

      if (onChange) await onChange();
    } catch (err) {
      setError(err.message || "Could not cancel your RSVP.");
    } finally {
      setLoading(false);
    }
  }

  const going = status === "Going";
  const interested = status === "Interested";

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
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

        <button
          type="button"
          onClick={() => choose("Interested")}
          disabled={loading || interested}
          className="rounded-xl border border-amber-400 px-4 py-3 text-sm font-medium text-amber-800 hover:bg-amber-50 disabled:bg-amber-100"
        >
          {interested ? "Interested ✓" : "Interested"}
        </button>

        {status && (
          <button
            type="button"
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

      {loading && (
        <p className="mt-2 text-xs text-neutral-500">Updating RSVP...</p>
      )}
    </div>
  );
}

export default RSVPButton;
