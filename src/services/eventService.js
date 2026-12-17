const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

function getToken() {
  return localStorage.getItem("token");
}

async function req(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
}

export async function getEvents() {
  return req("/events/");
}

export async function getEvent(id) {
  return req(`/events/${id}`);
}

export async function createEvent(payload) {
  return req("/events/", { method: "POST", body: JSON.stringify(payload) });
}

export async function updateEvent(id, payload) {
  return req(`/events/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}

export async function deleteEvent(id) {
  return req(`/events/${id}`, { method: "DELETE" });
}
