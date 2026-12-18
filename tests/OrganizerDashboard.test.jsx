
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrganizerDashboard from "../src/pages/OrganizerDashboard.jsx";
import { signOut } from "firebase/auth";

const mockUseAuth = vi.fn();

vi.mock("../src/context/useAuth.js", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("firebase/auth", () => ({
  signOut: vi.fn(),
}));

vi.mock("../src/firebase", () => ({
  auth: { currentUser: null },
}));

describe("OrganizerDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: {
        displayName: "Abdullahi",
        email: "abdullahi@example.com",
      },
      role: "organizer",
    });

    signOut.mockResolvedValue();
  });

  it("renders the Organizer Dashboard heading", () => {
    render(<OrganizerDashboard />);

    expect(
      screen.getByRole("heading", { name: "Organizer Dashboard" })
    ).toBeInTheDocument();
  });

  it("displays the user's display name", () => {
    render(<OrganizerDashboard />);

    expect(screen.getByText(/Welcome Abdullahi/)).toBeInTheDocument();
  });

  it("displays the user's role", () => {
    render(<OrganizerDashboard />);

    expect(screen.getByText(/Role: organizer/)).toBeInTheDocument();
  });

  it("uses the email when the display name is unavailable", () => {
    mockUseAuth.mockReturnValue({
      user: {
        email: "abdullahi@example.com",
      },
      role: "organizer",
    });

    render(<OrganizerDashboard />);

    expect(
      screen.getByText(/Welcome abdullahi@example.com/)
    ).toBeInTheDocument();
  });

  it("displays the Logout button", () => {
    render(<OrganizerDashboard />);

    expect(
      screen.getByRole("button", { name: "Logout" })
    ).toBeInTheDocument();
  });

  it("calls Firebase signOut when Logout is clicked", async () => {
    const user = userEvent.setup();

    render(<OrganizerDashboard />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith({ currentUser: null });
  });

  it("displays undefined when there is no user", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      role: "organizer",
    });

    render(<OrganizerDashboard />);

    expect(screen.getByText("Welcome - Role: organizer")).toBeInTheDocument();
  });
});
