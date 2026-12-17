
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import useEvents from "../src/hooks/useEvents";
import { getEvents } from "../src/services/eventService";

vi.mock("../src/services/eventService", () => ({
  getEvents: vi.fn(),
}));

describe("useEvents hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts in the loading state", () => {
    getEvents.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useEvents());

    expect(result.current.loading).toBe(true);
    expect(result.current.events).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("loads and sorts upcoming events by date", async () => {
    getEvents.mockResolvedValue([
      { id: 1, title: "Later event", date: "2027-02-10" },
      { id: 2, title: "Earlier event", date: "2027-01-10" },
    ]);

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.events.map((event) => event.id)).toEqual([2, 1]);
  });

  it("filters out past events by default", async () => {
    getEvents.mockResolvedValue([
      { id: 1, date: "2020-01-01" },
      { id: 2, date: "2027-01-10" },
    ]);

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.events.map((event) => event.id)).toEqual([2]);
  });

  it("keeps past events when upcomingOnly is false", async () => {
    getEvents.mockResolvedValue([
      { id: 1, date: "2020-01-01" },
      { id: 2, date: "2027-01-10" },
    ]);

    const { result } = renderHook(() =>
      useEvents({ upcomingOnly: false })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.events).toHaveLength(2);
  });

  it("keeps events with invalid dates", async () => {
    getEvents.mockResolvedValue([
      { id: 1, date: "not-a-date" },
    ]);

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.events).toHaveLength(1);
  });

  it("sets an error when loading events fails", async () => {
    getEvents.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error.message).toBe("Network error");
  });

  it("retries loading events when retry is called", async () => {
    getEvents
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce([
        { id: 1, date: "2027-01-10" },
      ]);

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    await act(async () => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.events).toHaveLength(1);
    });

    expect(getEvents).toHaveBeenCalledTimes(2);
  });

  it("handles a response that is not an array", async () => {
    getEvents.mockResolvedValue({ message: "Unexpected response" });

    const { result } = renderHook(() => useEvents());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.events).toEqual([]);
  });
});
