import { useEffect, useState } from "react";
import RSVPButton from "../components/RSVPButton";
import { getMyRsvps } from "../services/rsvpService";

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRsvps() {
    try {
      setEvents(await getMyRsvps());
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadRsvps();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My RSVPs</h1>
      {events.length === 0 && (
        <p className="text-gray-600">You haven't RSVPed to any events yet.</p>
      )}
      <div className="grid gap-4">
        {events.map((event) => (
          <div key={event.id} className="border rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold">{event.title}</h3>
            <p className="text-gray-600">{event.date}</p>
            <p className="text-sm">Status: {event.status}</p>
            <RSVPButton eventId={event.id} onChange={loadRsvps} />
          </div>

      ))}
    </div>
    </div>
  );
}

export default Dashboard;