
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../src/services/eventService.js";

describe("Event service", () => {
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
      status: 200,
      json: vi.fn().mockResolvedValue(data),
    });
  }

  it("fetches all events", async () => {
    const events = [{ id: "1", title: "Python Workshop" }];
    mockResponse(events);

    const result = await getEvents();

    expect(result).toEqual(events);
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/",
      expect.objectContaining({ headers: expect.any(Object) })
    );
  });

  it("fetches a single event by ID", async () => {
    const event = { id: "10", title: "React Workshop" };
    mockResponse(event);

    const result = await getEvent("10");

    expect(result).toEqual(event);
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/10",
      expect.any(Object)
    );
  });

  it("creates an event using POST", async () => {
    const payload = { title: "Python Workshop" };
    mockResponse({ id: "1", ...payload });

    await createEvent(payload);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(payload),
      })
    );
  });

  it("updates an event using PUT", async () => {
    const payload = { title: "Updated Workshop" };
    mockResponse({ id: "1", ...payload });

    await updateEvent("1", payload);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/1",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(payload),
      })
    );
  });

  it("deletes an event using DELETE", async () => {
    mockResponse({ message: "Deleted" });

    await deleteEvent("1");

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/events/1",
      expect.objectContaining({ method: "DELETE" })
    );
  });

  it("includes the authentication token when available", async () => {
    localStorage.setItem("token", "test-token");
    mockResponse([]);

    await getEvents();

    expect(fetch.mock.calls[0][1].headers.Authorization).toBe(
      "Bearer test-token"
    );
  });

  it("does not include authorization when no token exists", async () => {
    mockResponse([]);

    await getEvents();

    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("throws the API error message when a request fails", async () => {
    mockResponse({ detail: "Event not found" }, false);

    await expect(getEvent("999")).rejects.toThrow("Event not found");
  });

  it("uses a fallback error when the API does not provide detail", async () => {
    mockResponse({}, false);

    await expect(getEvents()).rejects.toThrow("Request failed");
  });

  it("handles an invalid JSON response", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockRejectedValue(new Error("Invalid JSON")),
    });

    await expect(getEvents()).resolves.toEqual({});
  });
});
