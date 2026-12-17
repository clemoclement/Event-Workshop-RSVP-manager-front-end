
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import EventCard from "../src/components/EventCard";

describe("EventCard component", () => {
  const event = {
    id: 1,
    title: "Python Workshop",
    date: "2027-01-10",
    time: "10:00 AM",
    venue: "Nairobi",
    category: "Technology",
    description: "Learn Python programming.",
  };

  function renderCard(customEvent = {}, children = null) {
    return render(
      <MemoryRouter>
        <EventCard event={{ ...event, ...customEvent }}>
          {children}
        </EventCard>
      </MemoryRouter>
    );
  }

  it("renders the event title", () => {
    renderCard();

    expect(screen.getByText("Python Workshop")).toBeInTheDocument();
  });

  it("renders the event category", () => {
    renderCard();

    expect(screen.getByText("Technology")).toBeInTheDocument();
  });

  it("renders the event time and venue", () => {
    renderCard();

    expect(screen.getByText("10:00 AM")).toBeInTheDocument();
    expect(screen.getByText("Nairobi")).toBeInTheDocument();
  });

  it("renders the event description", () => {
    renderCard();

    expect(screen.getByText("Learn Python programming.")).toBeInTheDocument();
  });

  it("displays the event day and month", () => {
    renderCard();

    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Jan")).toBeInTheDocument();
  });

  it("displays spots left when spotsLeft is provided", () => {
    renderCard({ spotsLeft: 15 });

    expect(screen.getByText("15 spots left")).toBeInTheDocument();
  });

  it("supports the alternative spots_left property", () => {
    renderCard({ spots_left: 8 });

    expect(screen.getByText("8 spots left")).toBeInTheDocument();
  });

  it("displays attending count when spots information is unavailable", () => {
    renderCard({ attending: 25 });

    expect(screen.getByText("25 attending")).toBeInTheDocument();
  });

  it("prioritizes spots left over attending count", () => {
    renderCard({ spotsLeft: 5, attending: 25 });

    expect(screen.getByText("5 spots left")).toBeInTheDocument();
    expect(screen.queryByText("25 attending")).not.toBeInTheDocument();
  });

  it("does not render optional time when it is missing", () => {
    renderCard({ time: undefined });

    expect(screen.queryByText("10:00 AM")).not.toBeInTheDocument();
  });

  it("does not render optional description when it is missing", () => {
    renderCard({ description: undefined });

    expect(screen.queryByText("Learn Python programming.")).not.toBeInTheDocument();
  });

  it("handles invalid event dates", () => {
    renderCard({ date: "invalid-date" });

    expect(screen.getByText("–")).toBeInTheDocument();
    expect(screen.getByText("Date to be confirmed")).toBeInTheDocument();
  });

  it("renders the event details link with the correct URL", () => {
    renderCard();

    const link = screen.getByRole("link", {
      name: "View details for Python Workshop",
    });

    expect(link).toHaveAttribute("href", "/events/1");
  });

  it("renders children passed into the component", () => {
    renderCard({}, <button>RSVP now</button>);

    expect(screen.getByRole("button", { name: "RSVP now" })).toBeInTheDocument();
  });

  it("uses a different link style when children are provided", () => {
    renderCard({}, <button>RSVP now</button>);

    const link = screen.getByRole("link", {
      name: "View details for Python Workshop",
    });

    expect(link).toHaveClass("text-center");
  });

  it("uses the default link style when no children are provided", () => {
    renderCard();

    const link = screen.getByRole("link", {
      name: "View details for Python Workshop",
    });

    expect(link).toHaveClass("rounded-full");
  });

  it("uses a consistent date tile colour for the same event ID", () => {
    const { container: first } = renderCard();
    const { container: second } = renderCard();

    const firstTile = first.querySelector("article > div");
    const secondTile = second.querySelector("article > div");

    expect(firstTile.className).toBe(secondTile.className);
  });
});
