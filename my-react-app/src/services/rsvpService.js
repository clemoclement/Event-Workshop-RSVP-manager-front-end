const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// TEMPORARY: replace with the token from Member 1's AuthContext.
// To test, run in the browser console: localStorage.setItem("token", "user-1")
export function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      typeof data.detail === "string" ? data.detail : "Something went wrong"
    );
  }
  return data;
}

// event = { id, title, date (ISO string), venue }
export function saveRsvp(event, status) {
  return request("/api/rsvp", {
    method: "POST",
    body: JSON.stringify({
      event_id: event.id,
      status,
      event_title: event.title,
      event_date: event.date,
      event_venue: event.venue,
    }),
  });
}

export function cancelRsvp(eventId) {
  return request(`/api/rsvp/${eventId}`, { method: "DELETE" });
}

export function getRsvpStatus(eventId) {
  return request(`/api/rsvp/${eventId}`);
}

export function getMyRsvps() {
  return request("/api/my-rsvps");
}

export function getRsvpSummary() {
  return request("/api/my-rsvps/summary");
}

export function getEventCounts(eventId) {
  return request(`/api/events/${eventId}/counts`);
}