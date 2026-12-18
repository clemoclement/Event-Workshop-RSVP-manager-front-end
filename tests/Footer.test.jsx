
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Footer from "../src/components/Footer";

describe("Footer component", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the footer element", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("displays the application name", () => {
    render(<Footer />);

    expect(
      screen.getByText(/Gather · Event & Workshop RSVP Manager/)
    ).toBeInTheDocument();
  });

  it("displays the current year", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18"));

    render(<Footer />);

    expect(screen.getByText(/© 2026/)).toBeInTheDocument();

    vi.useRealTimers();
  });

  it("displays the footer tagline", () => {
    render(<Footer />);

    expect(
      screen.getByText("Find an event. Say you’re coming.")
    ).toBeInTheDocument();
  });
});
