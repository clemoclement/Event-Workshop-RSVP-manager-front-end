const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// TEMPORARY: fake user until Member 1's AuthContext is ready.
// Run once in the browser console: localStorage.setItem("userId", "test-user")
export function getUserId() {
  return localStorage.getItem("userId");
}

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export function saveRsvp(eventId, status) {
  return request("/api/rsvp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: getUserId(), eventId, status }),
  });
}

export function cancelRsvp(eventId) {
  return request(`/api/rsvp/${eventId}?userId=${getUserId()}`, {
    method: "DELETE",
  });
}

export function getRsvpStatus(eventId) {
  return request(`/api/rsvp/${eventId}?userId=${getUserId()}`);
}

export function getMyRsvps() {
  return request(`/api/my-rsvps?userId=${getUserId()}`);
}