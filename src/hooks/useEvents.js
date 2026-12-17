import { useCallback, useEffect, useState } from "react";
import { getEvents } from "../services/eventService.js";
import { daysUntil, parseEventDate } from "../utils/date.js";


function prepare(data, upcomingOnly) {
  const list = Array.isArray(data) ? data : [];
  const kept = upcomingOnly
    ? list.filter((event) => {
        const days = daysUntil(event.date);
        return Number.isNaN(days) || days >= 0;
      })
    : list;

  const time = (event) => {
    const t = parseEventDate(event.date).getTime();
    return Number.isNaN(t) ? Infinity : t;
  };
  return [...kept].sort((a, b) => time(a) - time(b) || 0);
}


export default function useEvents({ upcomingOnly = true } = {}) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); 

  useEffect(() => {
    let cancelled = false;

    getEvents()
      .then((data) => {
        if (!cancelled) setEvents(prepare(data, upcomingOnly));
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, upcomingOnly]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { events, loading, error, retry };
}