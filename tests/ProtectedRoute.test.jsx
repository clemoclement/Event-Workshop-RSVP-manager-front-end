
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "../src/components/ProtectedRoute";
import { useAuth } from "../src/context/useAuth";

vi.mock("../src/context/useAuth", () => ({
  useAuth: vi.fn(),
}));

describe("ProtectedRoute component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderProtectedRoute(auth, requiredRole) {
    useAuth.mockReturnValue(auth);

    return render(
      <MemoryRouter initialEntries={["/protected"]}>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute requiredRole={requiredRole}>
                <h1>Protected content</h1>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<h1>Login page</h1>} />
          <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
        </Routes>
      </MemoryRouter>
    );
  }

  it("shows loading while authentication is being checked", () => {
    renderProtectedRoute({
      user: null,
      role: null,
      loading: true,
    });

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    renderProtectedRoute({
      user: null,
      role: null,
      loading: false,
    });

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("allows authenticated users to access protected content", () => {
    renderProtectedRoute({
      user: { uid: "user-1" },
      role: "attendee",
      loading: false,
    });

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });

  it("redirects users who do not have the required role", () => {
    renderProtectedRoute(
      {
        user: { uid: "user-1" },
        role: "attendee",
        loading: false,
      },
      "organizer"
    );

    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });

  it("allows users with the required role", () => {
    renderProtectedRoute(
      {
        user: { uid: "user-1" },
        role: "organizer",
        loading: false,
      },
      "organizer"
    );

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });

  it("allows authenticated users when no specific role is required", () => {
    renderProtectedRoute({
      user: { uid: "user-1" },
      role: "attendee",
      loading: false,
    });

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });
});
