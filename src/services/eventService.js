const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const SAMPLE_EVENTS = [
  {
    id: 1,
    title: "Creative Futures Workshop",
    date: "2027-01-18T10:00:00Z",
    time: "10:00 AM – 1:00 PM",
    venue: "The Makers Hall",
    category: "Workshop",
    description: "Hands-on session exploring creative tools and collaborative builds.",
    spotsLeft: 12,
  },
  {
    id: 2,
    title: "Designing for Belonging",
    date: "2027-01-24T18:30:00Z",
    time: "6:30 PM – 8:00 PM",
    venue: "Auditorium A",
    category: "Talk",
    description: "A conversation on inclusive community spaces and accessible design.",
    attending: 38,
  },
  {
    id: 3,
    title: "Sunday Social: Make & Meet",
    date: "2027-02-02T11:00:00Z",
    time: "11:00 AM – 2:00 PM",
    venue: "Garden Studio",
    category: "Community",
    description: "Casual meetup to connect, chat, and share what you are building.",
  },
];

export async function getEvents() {
  try {
    const res = await fetch(`${API}/api/events`);
    if (!res.ok) {
      throw new Error("Could not fetch events");
    }
    const data = await res.json();
    return Array.isArray(data) ? data : SAMPLE_EVENTS;
  } catch {
    return SAMPLE_EVENTS;
  }
}