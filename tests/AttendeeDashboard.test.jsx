
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AttendeeDashboard from "../src/pages/AttendeeDashboard.jsx";
import { useAuth } from "../src/context/useAuth.js";

vi.mock("../src/context/useAuth.js", () => ({
  useAuth: vi.fn(),
}));

describe("AttendeeDashboard", () => {
  const logoutMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ logout: logoutMock });
  });

  it("renders the dashboard heading", () => {
    render(<AttendeeDashboard />);

    expect(
      screen.getByRole("heading", { name: "Attendee Dashboard" })
    ).toBeInTheDocument();
  });

  it("renders the dashboard description", () => {
    render(<AttendeeDashboard />);

    expect(
      screen.getByText(
        "Browse workshops and manage your upcoming RSVPs."
      )
    ).toBeInTheDocument();
  });

  it("renders the Log out button", () => {
    render(<AttendeeDashboard />);

    expect(
      screen.getByRole("button", { name: "Log out" })
    ).toBeInTheDocument();
  });

  it("calls logout when the Log out button is clicked", async () => {
    const user = userEvent.setup();

    render(<AttendeeDashboard />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it("does not call logout before the button is clicked", () => {
    render(<AttendeeDashboard />);

    expect(logoutMock).not.toHaveBeenCalled();
  });
});
