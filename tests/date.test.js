
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import {
  parseEventDate,
  isValidDate,
  daysUntil,
  relativeLabel,
  formatLongDate,
} from "../src/utils/date.js";

describe("Date utilities", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 10, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("parseEventDate", () => {
    it("parses a YYYY-MM-DD date string as a local date", () => {
      const result = parseEventDate("2026-01-15");

      expect(result.getFullYear()).toBe(2026);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(15);
    });

    it("parses other date values", () => {
      const result = parseEventDate("2026-02-20T10:00:00");

      expect(result).toBeInstanceOf(Date);
      expect(result.getFullYear()).toBe(2026);
    });

    it("returns an invalid date for invalid input", () => {
      expect(isValidDate(parseEventDate("invalid-date"))).toBe(false);
    });
  });

  describe("isValidDate", () => {
    it("returns true for a valid date", () => {
      expect(isValidDate(new Date(2026, 0, 10))).toBe(true);
    });

    it("returns false for an invalid date", () => {
      expect(isValidDate(new Date("invalid"))).toBe(false);
    });

    it("returns false for a non-date value", () => {
      expect(isValidDate("2026-01-10")).toBe(false);
      expect(isValidDate(null)).toBe(false);
    });
  });

  describe("daysUntil", () => {
    it("returns zero for today's date", () => {
      expect(daysUntil("2026-01-10")).toBe(0);
    });

    it("returns one for tomorrow", () => {
      expect(daysUntil("2026-01-11")).toBe(1);
    });

    it("returns a positive number for a future event", () => {
      expect(daysUntil("2026-01-15")).toBe(5);
    });

    it("returns a negative number for a past event", () => {
      expect(daysUntil("2026-01-08")).toBe(-2);
    });

    it("returns NaN for an invalid date", () => {
      expect(Number.isNaN(daysUntil("not-a-date"))).toBe(true);
    });
  });

  describe("relativeLabel", () => {
    it("returns Today for today's event", () => {
      expect(relativeLabel("2026-01-10")).toBe("Today");
    });

    it("returns Tomorrow for tomorrow's event", () => {
      expect(relativeLabel("2026-01-11")).toBe("Tomorrow");
    });

    it("returns the number of days for future events", () => {
      expect(relativeLabel("2026-01-15")).toBe("In 5 days");
    });

    it("returns Past event for previous dates", () => {
      expect(relativeLabel("2026-01-09")).toBe("Past event");
    });

    it("returns an empty string for invalid dates", () => {
      expect(relativeLabel("invalid")).toBe("");
    });
  });

  describe("formatLongDate", () => {
    it("formats a valid date using the British date format", () => {
      expect(formatLongDate("2026-01-10")).toBe(
        "Saturday, 10 January 2026"
      );
    });

    it("returns a fallback for invalid dates", () => {
      expect(formatLongDate("invalid")).toBe("Date to be confirmed");
    });
  });
});
