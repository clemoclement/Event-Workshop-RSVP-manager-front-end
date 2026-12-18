
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import RSVPButton from "../src/components/RSVPButton";

import {
  cancelRsvp,
  getRsvpStatus,
  getToken,
  saveRsvp,
} from "../src/services/rsvpService";

vi.mock("../src/services/rsvpService", () => ({
  cancelRsvp: vi.fn(),
  getRsvpStatus: vi.fn(),
  getToken: vi.fn(),
  saveRsvp: vi.fn(),
}));

describe("RSVPButton component", () => {
  const event = {
    id: 1,
    title: "Python Workshop",
    date: "2027-01-10",
    venue: "Nairobi",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    getToken.mockReturnValue("test-token");
    getRsvpStatus.mockResolvedValue({ status: null });
    saveRsvp.mockResolvedValue({});
    cancelRsvp.mockResolvedValue({});
  });

  it("renders RSVP options", () => {
    render(<RSVPButton event={event} />);

    expect(screen.getByRole("button", { name: "RSVP now" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Interested" })).toBeInTheDocument();
  });

  it("loads the attendee's existing RSVP status", async () => {
    getRsvpStatus.mockResolvedValue({ status: "Going" });

    render(<RSVPButton event={event} />);

    expect(await screen.findByText("You're going ✓")).toBeInTheDocument();
  });

  it("does not request RSVP status when the user has no token", () => {
    getToken.mockReturnValue(null);

    render(<RSVPButton event={event} />);

    expect(getRsvpStatus).not.toHaveBeenCalled();
  });

  it("saves a Going RSVP when RSVP now is clicked", async () => {
    const onChange = vi.fn();

    render(<RSVPButton event={event} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "RSVP now" }));

    await waitFor(() => {
      expect(saveRsvp).toHaveBeenCalledWith(event, "Going");
    });

    expect(await screen.findByText("You're going ✓")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("saves an Interested RSVP", async () => {
    render(<RSVPButton event={event} />);

    fireEvent.click(screen.getByRole("button", { name: "Interested" }));

    await waitFor(() => {
      expect(saveRsvp).toHaveBeenCalledWith(event, "Interested");
    });

    expect(await screen.findByText("Interested ✓")).toBeInTheDocument();
  });

  it("cancels an existing RSVP", async () => {
    getRsvpStatus.mockResolvedValue({ status: "Going" });

    const onChange = vi.fn();

    render(<RSVPButton event={event} onChange={onChange} />);

    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() => {
      expect(cancelRsvp).toHaveBeenCalledWith(event.id);
    });

    expect(await screen.findByRole("button", { name: "RSVP now" })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("displays an error when saving an RSVP fails", async () => {
    saveRsvp.mockRejectedValue(new Error("Unable to save RSVP"));

    render(<RSVPButton event={event} />);

    fireEvent.click(screen.getByRole("button", { name: "RSVP now" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to save RSVP");
  });

  it("displays an error when cancelling an RSVP fails", async () => {
    getRsvpStatus.mockResolvedValue({ status: "Going" });
    cancelRsvp.mockRejectedValue(new Error("Unable to cancel RSVP"));

    render(<RSVPButton event={event} />);

    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to cancel RSVP");
  });

  it("does not save an RSVP when the user is not logged in", () => {
    getToken.mockReturnValue(null);

    render(<RSVPButton event={event} />);

    fireEvent.click(screen.getByRole("button", { name: "RSVP now" }));

    expect(saveRsvp).not.toHaveBeenCalled();
  });
});
