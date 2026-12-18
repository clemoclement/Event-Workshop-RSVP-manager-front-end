
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Dashboard from "../src/pages/Dashboard.jsx";
import { getMyRsvps, getRsvpSummary } from "../src/services/rsvpService";

vi.mock("../src/services/rsvpService", () => ({
  getMyRsvps: vi.fn(),
  getRsvpSummary: vi.fn(),
}));

vi.mock("../src/components/RSVPButton", () => ({
  default: ({ event, onChange }) => (
    <button onClick={onChange}>
      Mock RSVP for {event.title}
    </button>
  ),
}));

describe("Dashboard", () => {
  const mockSummary = {
    upcoming: 3,
    attended: 2,
    interested: 1,
    next_event: {
      event_title: "React Workshop",
      event_date: "2027-01-15T10:00:00Z",
      event_venue: "Nairobi",
      status: "Going",
    },
  };

  const mockRsvps = [
    {
      event_id: 1,
      event_title: "React Workshop",
      event_date: "2027-01-15T10:00:00Z",
      event_venue: "Nairobi",
      status: "Going",
    },
    {
      event_id: 2,
      event_title: "Python Bootcamp",
      event_date: "2027-02-10T09:00:00Z",
      event_venue: "Mombasa",
      status: "Interested",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    getRsvpSummary.mockResolvedValue(mockSummary);
    getMyRsvps.mockResolvedValue(mockRsvps);
  });

  it("displays a loading message initially", () => {
    getRsvpSummary.mockReturnValue(new Promise(() => {}));
    getMyRsvps.mockReturnValue(new Promise(() => {}));

    render(<Dashboard />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("loads and displays the dashboard heading", async () => {
    render(<Dashboard />);

    expect(
      await screen.findByRole("heading", { name: "You've got plans." })
    ).toBeInTheDocument();
  });

  it("displays the dashboard description", async () => {
    render(<Dashboard />);

    expect(
      await screen.findByText(
        "Everything you're attending, all in one calm little corner."
      )
    ).toBeInTheDocument();
  });

  it("displays all three summary statistics", async () => {
    render(<Dashboard />);

    expect(await screen.findByText("Upcoming")).toBeInTheDocument();
    expect(screen.getByText("Events attended")).toBeInTheDocument();
    expect(screen.getAllByText("Interested")).toHaveLength(2);

    expect(screen.getByText("03")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
  });

  it("displays the next event details", async () => {
    render(<Dashboard />);

    expect(await screen.findByText("Next event")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "React Workshop",
        level: 2,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Nairobi")).toBeInTheDocument();
    expect(screen.getAllByText("Going")).toHaveLength(2);
  });

  it("displays the RSVP section heading", async () => {
    render(<Dashboard />);

    expect(
      await screen.findByRole("heading", { name: "All my RSVPs" })
    ).toBeInTheDocument();
  });

  it("displays all the user's RSVP events", async () => {
    render(<Dashboard />);

    await screen.findByRole("heading", { name: "All my RSVPs" });

    expect(screen.getAllByText("React Workshop")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Python Bootcamp" })).toBeInTheDocument();
    expect(screen.getAllByText("Interested")).toHaveLength(2);
  });

  it("displays an empty message when the user has no RSVPs", async () => {
    getMyRsvps.mockResolvedValue([]);

    render(<Dashboard />);

    expect(
      await screen.findByText(
        "You haven't RSVPed to any events yet."
      )
    ).toBeInTheDocument();
  });

  it("does not display the next event section when there is no next event", async () => {
    getRsvpSummary.mockResolvedValue({
      upcoming: 0,
      attended: 0,
      interested: 0,
      next_event: null,
    });

    render(<Dashboard />);

    await screen.findByRole("heading", { name: "You've got plans." });

    expect(screen.queryByText("Next event")).not.toBeInTheDocument();
  });

  it("uses Untitled event when an RSVP has no event title", async () => {
    getMyRsvps.mockResolvedValue([
      {
        event_id: 3,
        event_title: "",
        event_date: "2027-03-10T09:00:00Z",
        event_venue: "",
        status: "Going",
      },
    ]);

    render(<Dashboard />);

    expect(await screen.findByText("Untitled event")).toBeInTheDocument();
  });

  it("displays an error when loading the dashboard fails", async () => {
    getRsvpSummary.mockRejectedValue(new Error("Unable to load dashboard"));

    render(<Dashboard />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load dashboard"
    );
  });

  it("refreshes dashboard data when an RSVP changes", async () => {
    const user = userEvent.setup();

    render(<Dashboard />);

    await screen.findByText("Mock RSVP for React Workshop");

    expect(getRsvpSummary).toHaveBeenCalledTimes(1);
    expect(getMyRsvps).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: "Mock RSVP for React Workshop" })
    );

    await waitFor(() => {
      expect(getRsvpSummary).toHaveBeenCalledTimes(2);
      expect(getMyRsvps).toHaveBeenCalledTimes(2);
    });
  });
});
