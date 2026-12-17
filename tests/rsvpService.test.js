
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import {
  getToken,
  saveRsvp,
  updateRsvp,
  cancelRsvp,
  getRsvpStatus,
  getEventCounts,
  getRsvpSummary,
  getMyRsvps,
} from "../src/services/rsvpService.js";

describe("RSVP service", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockResponse(data, ok = true) {
    global.fetch.mockResolvedValue({
      ok,
      json: vi.fn().mockResolvedValue(data),
    });
  }

  it("gets the authentication token from localStorage", () => {
    localStorage.setItem("token", "test-token");

    expect(getToken()).toBe("test-token");
  });

  it("returns null when no token exists", () => {
    expect(getToken()).toBeNull();
  });

  it("saves an RSVP using POST", async () => {
    const event = { id: 1, date: "2027-01-10" };
    mockResponse({ status: "Going" });

    const result = await saveRsvp(event, "Going");

    expect(result).toEqual({ status: "Going" });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/events/1/rsvps"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          status: "Going",
          event_date: "2027-01-10",
        }),
      })
    );
  });

  it("updates an existing RSVP using PUT", async () => {
    mockResponse({ status: "Interested" });

    await updateRsvp(1, "Interested", "2027-01-10");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/events/1/rsvps/me"),
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({
          status: "Interested",
          event_date: "2027-01-10",
        }),
      })
    );
  });

  it("cancels an RSVP using DELETE", async () => {
    mockResponse({ message: "Cancelled" });

    await cancelRsvp(1);

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/events/1/rsvps/me"),
      expect.objectContaining({ method: "DELETE" })
    );
  });

  it("gets an attendee's RSVP status", async () => {
    mockResponse({ status: "Going" });

    const result = await getRsvpStatus(1);

    expect(result).toEqual({ status: "Going" });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/events/1/rsvps"),
      expect.any(Object)
    );
  });

  it("gets event RSVP counts", async () => {
    mockResponse({ going: 5, interested: 3 });

    const result = await getEventCounts(1);

    expect(result).toEqual({ going: 5, interested: 3 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/events/1/rsvps/summary"),
      expect.any(Object)
    );
  });

  it("gets RSVP summary through its alias", async () => {
    mockResponse({ going: 2, interested: 4 });

    const result = await getRsvpSummary(1);

    expect(result).toEqual({ going: 2, interested: 4 });
  });

  it("includes the authentication token in requests", async () => {
    localStorage.setItem("token", "test-token");
    mockResponse([]);

    await getRsvpStatus(1);

    expect(fetch.mock.calls[0][1].headers.Authorization).toBe(
      "Bearer test-token"
    );
  });

  it("does not include authorization when no token exists", async () => {
    mockResponse([]);

    await getRsvpStatus(1);

    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("throws a string API error message", async () => {
    mockResponse({ detail: "RSVP not found" }, false);

    await expect(getRsvpStatus(999)).rejects.toThrow("RSVP not found");
  });

  it("formats validation errors returned as an array", async () => {
    mockResponse(
      {
        detail: [
          {
            loc: ["body", "status"],
            msg: "Invalid status",
          },
        ],
      },
      false
    );

    await expect(saveRsvp({ id: 1, date: "2027-01-10" }, "Invalid"))
      .rejects.toThrow("status: Invalid status");
  });

  it("uses a fallback message for unknown API errors", async () => {
    mockResponse({}, false);

    await expect(getRsvpStatus(1))
      .rejects.toThrow("Something went wrong");
  });

  it("handles invalid JSON responses", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: vi.fn().mockRejectedValue(new Error("Invalid JSON")),
    });

    await expect(getRsvpStatus(1)).resolves.toEqual({});
  });

  it("gets the current user's RSVPs from the events list", async () => {
    const events = [
      { id: 1, title: "Python Workshop" },
      { id: 2, title: "React Workshop" },
    ];

    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(events),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue([{ status: "Going" }]),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue([]),
      });

    const result = await getMyRsvps();

    expect(result).toEqual([
      {
        event: events[0],
        rsvps: [{ status: "Going" }],
      },
    ]);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("continues getting RSVPs when one event request fails", async () => {
    const events = [
      { id: 1, title: "Python Workshop" },
      { id: 2, title: "React Workshop" },
    ];

    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(events),
      })
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue([{ status: "Interested" }]),
      });

    const result = await getMyRsvps();

    expect(result).toEqual([
      {
        event: events[1],
        rsvps: [{ status: "Interested" }],
      },
    ]);
  });
});
