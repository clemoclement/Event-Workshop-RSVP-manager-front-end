const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = Array.isArray(data.detail)
      ? data.detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join(", ")
      : typeof data.detail === "string" ? data.detail : "Something went wrong";
    throw new Error(message);
  }
  return data;
}

// Backend: POST /events/{event_id}/rsvps  { status: "Going" | "Interested", event_date }
export function saveRsvp(event, status) {
  return request(`/events/${event.id}/rsvps`, {
    method: "POST",
    body: JSON.stringify({ status, event_date: event.date }),
  });
}

export function updateRsvp(eventId, status, event_date) {
  return request(`/events/${eventId}/rsvps/me`, {
    method: "PUT",
    body: JSON.stringify({ status, event_date }),
  });
}

export function cancelRsvp(eventId) {
  return request(`/events/${eventId}/rsvps/me`, { method: "DELETE" });
}

export function getRsvpStatus(eventId) {
  // Attendee gets only their own RSVP from this endpoint
  return request(`/events/${eventId}/rsvps`);
}

export function getEventCounts(eventId) {
  return request(`/events/${eventId}/rsvps/summary`);
}

// Aliases - keep old names so components don't break
export function getRsvpSummary(eventId) {
  return getEventCounts(eventId);
}

export async function getMyRsvps() {
  // No single /my-rsvps endpoint on backend - build from events list
  const events = await request("/events/");
  const mine = [];
  for (const ev of events) {
    try {
      const rsvps = await request(`/events/${ev.id}/rsvps`);
      if (Array.isArray(rsvps) && rsvps.length) mine.push({ event: ev, rsvps });
    } catch {}
  }
  return mine;
}
