
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import Navbar from "../src/components/Navbar";
import { useAuth } from "../src/context/useAuth.js";

vi.mock("../src/context/useAuth.js", () => ({
  useAuth: vi.fn(),
}));

describe("Navbar component", () => {
  const logout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    useAuth.mockReturnValue({
      user: null,
      role: null,
      logout,
    });
  });

  function renderNavbar(auth = {}) {
    useAuth.mockReturnValue({
      user: null,
      role: null,
      logout,
      ...auth,
    });

    return render(
      <MemoryRouter initialEntries={["/"]}>
        <Navbar />
        <Routes>
          <Route path="/" element={<h1>Events page</h1>} />
          <Route path="/login" element={<h1>Login page</h1>} />
          <Route path="/register" element={<h1>Register page</h1>} />
          <Route path="/attendee-dashboard" element={<h1>Attendee dashboard</h1>} />
          <Route path="/organizer-dashboard" element={<h1>Organizer dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );
  }

  it("renders the Gather brand", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: /Gather/ })).toHaveAttribute("href", "/");
  });

  it("shows login and register links when logged out", () => {
    renderNavbar();

    expect(screen.getAllByRole("link", { name: "Log in" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Register" }).length).toBeGreaterThan(0);
  });

  it("shows the Events navigation link", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Events" })).toHaveAttribute("href", "/");
  });

  it("shows My RSVPs for an attendee", () => {
    renderNavbar({
      user: { displayName: "Abdul" },
      role: "attendee",
    });

    expect(screen.getByRole("link", { name: "My RSVPs" })).toHaveAttribute(
      "href",
      "/attendee-dashboard"
    );
  });

  it("shows My events for an organizer", () => {
    renderNavbar({
      user: { displayName: "Abdul" },
      role: "organizer",
    });

    expect(screen.getByRole("link", { name: "My events" })).toHaveAttribute(
      "href",
      "/organizer-dashboard"
    );
  });

  it("does not show role-specific links for unknown roles", () => {
    renderNavbar({
      user: { displayName: "Abdul" },
      role: "unknown",
    });

    expect(screen.queryByRole("link", { name: "My RSVPs" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My events" })).not.toBeInTheDocument();
  });

  it("shows the user's display name when logged in", () => {
    renderNavbar({
      user: { displayName: "Abdullahi" },
      role: "attendee",
    });

    expect(screen.getAllByText("Abdullahi").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Log out" }).length).toBeGreaterThan(0);
  });

  it("uses the user's name when displayName is unavailable", () => {
    renderNavbar({
      user: { name: "Abdul" },
      role: "attendee",
    });

    expect(screen.getAllByText("Abdul").length).toBeGreaterThan(0);
  });

  it("uses the saved localStorage name as a fallback", () => {
    localStorage.setItem("name", "Saved User");

    renderNavbar({
      user: { email: "user@example.com" },
      role: "attendee",
    });

    expect(screen.getAllByText("Saved User").length).toBeGreaterThan(0);
  });

  it("falls back to the user's email when no name is available", () => {
    renderNavbar({
      user: { email: "user@example.com" },
      role: "attendee",
    });

    expect(screen.getAllByText("user@example.com").length).toBeGreaterThan(0);
  });

  it("falls back to Account when no user name or email is available", () => {
    renderNavbar({
      user: {},
      role: "attendee",
    });

    expect(screen.getAllByText("Account").length).toBeGreaterThan(0);
  });

  it("opens the mobile menu when its button is clicked", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
  });

  it("closes the mobile menu when its button is clicked again", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
  });

  it("closes the mobile menu after selecting a navigation link", () => {
    renderNavbar({
      user: { displayName: "Abdul" },
      role: "attendee",
    });

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    fireEvent.click(screen.getByRole("navigation", { name: "Mobile" }).querySelector('a[href="/attendee-dashboard"]'));

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
  });

  it("logs out and navigates to the home page", async () => {
    logout.mockResolvedValue(undefined);

    renderNavbar({
      user: { displayName: "Abdul" },
      role: "attendee",
    });

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => {
      expect(logout).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Events page")).toBeInTheDocument();
    });
  });
});
