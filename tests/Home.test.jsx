
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../src/pages/Home.jsx";

const mockUseAuth = vi.fn();
const mockUseEvents = vi.fn();

vi.mock("../src/context/useAuth.js", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("../src/hooks/useEvents.js", () => ({
  default: (...args) => mockUseEvents(...args),
}));

vi.mock("../src/components/RSVPButton.jsx", () => ({
  default: () => <button>RSVP now</button>,
}));

vi.mock("../src/components/EventCard.jsx", () => ({
  default: ({ event, children }) => (
    <article>
      <h3>{event.title}</h3>
      <p>{event.venue}</p>
      {children}
    </article>
  ),
}));

vi.mock("../src/components/Loading.jsx", () => ({
  default: () => <div>Loading events</div>,
}));

vi.mock("../src/components/StateMessage.jsx", () => ({
  default: ({ title, message, actionLabel, onAction }) => (
    <div role="alert">
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {actionLabel && (
        <button onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  ),
}));

const events = [
  {
    id: 1,
    title: "React Workshop",
    date: "2027-01-20",
    venue: "Nairobi",
    description: "Learn React",
  },
  {
    id: 2,
    title: "Python Bootcamp",
    date: "2027-02-15",
    venue: "Mombasa",
    description: "Learn Python",
  },
  {
    id: 3,
    title: "JavaScript Meetup",
    date: "2027-03-10",
    venue: "Kisumu",
    description: "JavaScript community",
  },
  {
    id: 4,
    title: "Cloud Computing",
    date: "2027-04-05",
    venue: "Nakuru",
    description: "Cloud technologies",
  },
];

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

describe("Home page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({ user: null });

    mockUseEvents.mockReturnValue({
      events,
      loading: false,
      error: null,
      retry: vi.fn(),
    });
  });

  it("renders the hero heading", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: /show up\. join in\.\s*belong\./i,
      })
    ).toBeInTheDocument();
  });

  it("renders the hero description", () => {
    renderHome();

    expect(
      screen.getByText(
        /discover workshops, talks, and community gatherings/i
      )
    ).toBeInTheDocument();
  });

  it("renders the Explore events link", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /explore events/i })
    ).toBeInTheDocument();
  });

  it("shows the create account link when logged out", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /create an account/i })
    ).toBeInTheDocument();
  });

  it("hides the create account link when logged in", () => {
    mockUseAuth.mockReturnValue({
      user: { email: "user@example.com" },
    });

    renderHome();

    expect(
      screen.queryByRole("link", { name: /create an account/i })
    ).not.toBeInTheDocument();
  });

  it("shows the loading component while events are loading", () => {
    mockUseEvents.mockReturnValue({
      events: [],
      loading: true,
      error: null,
      retry: vi.fn(),
    });

    renderHome();

    expect(screen.getByText("Loading events")).toBeInTheDocument();
  });

  it("shows an error message when loading events fails", () => {
    mockUseEvents.mockReturnValue({
      events: [],
      loading: false,
      error: new Error("Failed to load events"),
      retry: vi.fn(),
    });

    renderHome();

    expect(
      screen.getByRole("heading", { name: "Could not load events" })
    ).toBeInTheDocument();
  });

  it("calls retry when the Try again button is clicked", () => {
    const retry = vi.fn();

    mockUseEvents.mockReturnValue({
      events: [],
      loading: false,
      error: new Error("Failed to load events"),
      retry,
    });

    renderHome();

    fireEvent.click(
      screen.getByRole("button", { name: /try again/i })
    );

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("shows an empty state when there are no events", () => {
    mockUseEvents.mockReturnValue({
      events: [],
      loading: false,
      error: null,
      retry: vi.fn(),
    });

    renderHome();

    expect(
      screen.getByRole("heading", { name: /no upcoming events yet/i })
    ).toBeInTheDocument();
  });

  it("renders available events", () => {
    renderHome();

    expect(screen.getAllByText("React Workshop")).toHaveLength(2);
    expect(screen.getByText("Python Bootcamp")).toBeInTheDocument();
    expect(screen.getByText("JavaScript Meetup")).toBeInTheDocument();
  });

  it("shows the Up next card for the first event", () => {
    renderHome();

    expect(screen.getByText("Up next")).toBeInTheDocument();

    expect(
      screen.getAllByRole("heading", { name: "React Workshop" })
    ).toHaveLength(2);
  });

  it("shows only the first three events initially", () => {
    renderHome();

    expect(screen.getAllByText("React Workshop")).toHaveLength(2);
    expect(screen.getByText("Python Bootcamp")).toBeInTheDocument();
    expect(screen.getByText("JavaScript Meetup")).toBeInTheDocument();

    expect(
      screen.queryByText("Cloud Computing")
    ).not.toBeInTheDocument();
  });

  it("shows all events after clicking View all events", () => {
    renderHome();

    fireEvent.click(
      screen.getByRole("button", { name: /view all events/i })
    );

    expect(screen.getByText("Cloud Computing")).toBeInTheDocument();
  });

  it("shows the correct event details link", () => {
    renderHome();

    expect(
      screen.getByRole("link", {
        name: "View details for React Workshop",
      })
    ).toHaveAttribute("href", "/events/1");
  });

  it("does not show the Up next card when loading", () => {
    mockUseEvents.mockReturnValue({
      events,
      loading: true,
      error: null,
      retry: vi.fn(),
    });

    renderHome();

    expect(screen.queryByText("Up next")).not.toBeInTheDocument();
  });

  it("does not show the Up next card when there is an error", () => {
    mockUseEvents.mockReturnValue({
      events,
      loading: false,
      error: new Error("Network error"),
      retry: vi.fn(),
    });

    renderHome();

    expect(screen.queryByText("Up next")).not.toBeInTheDocument();
  });

  it("does not show View all events when there are three or fewer events", () => {
    mockUseEvents.mockReturnValue({
      events: events.slice(0, 3),
      loading: false,
      error: null,
      retry: vi.fn(),
    });

    renderHome();

    expect(
      screen.queryByRole("button", { name: /view all events/i })
    ).not.toBeInTheDocument();
  });
});
