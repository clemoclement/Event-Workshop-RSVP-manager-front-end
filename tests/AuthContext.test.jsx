
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import { onAuthStateChanged } from "firebase/auth";

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: vi.fn(),
}));

vi.mock("../src/firebase", () => ({
  auth: {},
}));

function TestConsumer() {
  const { useAuth } = requireUseAuth;
  const { user, role, loading } = useAuth();

  return (
    <div>
      <p>User: {user?.email || "None"}</p>
      <p>Role: {role || "None"}</p>
      <p>Loading: {String(loading)}</p>
    </div>
  );
}

import { useAuth } from "../src/context/useAuth.js";

const requireUseAuth = { useAuth };

describe("AuthProvider", () => {
  let authCallback;
  let unsubscribe;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    unsubscribe = vi.fn();

    onAuthStateChanged.mockImplementation((auth, callback) => {
      authCallback = callback;
      return unsubscribe;
    });

    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        role: "attendee",
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function renderProvider() {
    return render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );
  }

  it("starts with loading enabled", () => {
    renderProvider();

    expect(screen.getByText("Loading: true")).toBeInTheDocument();
  });

  it("subscribes to Firebase authentication changes", () => {
    renderProvider();

    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);
    expect(onAuthStateChanged).toHaveBeenCalledWith(
      {},
      expect.any(Function)
    );
  });

  it("loads an authenticated user and their attendee role", async () => {
    const firebaseUser = {
      email: "attendee@example.com",
      getIdToken: vi.fn().mockResolvedValue("test-token"),
    };

    renderProvider();

    await authCallback(firebaseUser);

    expect(await screen.findByText("User: attendee@example.com")).toBeInTheDocument();
    expect(screen.getByText("Role: attendee")).toBeInTheDocument();
    expect(screen.getByText("Loading: false")).toBeInTheDocument();

    expect(localStorage.getItem("token")).toBe("test-token");
  });

  it("loads an organizer role from the backend", async () => {
    global.fetch.mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        role: "organizer",
      }),
    });

    const firebaseUser = {
      email: "organizer@example.com",
      getIdToken: vi.fn().mockResolvedValue("organizer-token"),
    };

    renderProvider();

    await authCallback(firebaseUser);

    expect(await screen.findByText("Role: organizer")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("organizer-token");
  });

  it("sends the Firebase token to the backend", async () => {
    const firebaseUser = {
      email: "test@example.com",
      getIdToken: vi.fn().mockResolvedValue("test-token"),
    };

    renderProvider();

    await authCallback(firebaseUser);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/auth/me"),
        {
          headers: {
            Authorization: "Bearer test-token",
          },
        }
      );
    });
  });

  it("defaults to attendee when the backend returns no role", async () => {
    global.fetch.mockResolvedValue({
      json: vi.fn().mockResolvedValue({}),
    });

    const firebaseUser = {
      email: "test@example.com",
      getIdToken: vi.fn().mockResolvedValue("test-token"),
    };

    renderProvider();

    await authCallback(firebaseUser);

    expect(await screen.findByText("Role: attendee")).toBeInTheDocument();
  });

  it("defaults to attendee when the backend request fails", async () => {
    global.fetch.mockRejectedValue(new Error("Backend unavailable"));

    const firebaseUser = {
      email: "test@example.com",
      getIdToken: vi.fn().mockResolvedValue("test-token"),
    };

    renderProvider();

    await authCallback(firebaseUser);

    expect(await screen.findByText("Role: attendee")).toBeInTheDocument();
    expect(screen.getByText("Loading: false")).toBeInTheDocument();
  });

  it("clears the user, role and token when nobody is authenticated", async () => {
    localStorage.setItem("token", "old-token");

    renderProvider();

    await authCallback(null);

    expect(await screen.findByText("User: None")).toBeInTheDocument();
    expect(screen.getByText("Role: None")).toBeInTheDocument();
    expect(screen.getByText("Loading: false")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("unsubscribes from Firebase authentication changes on unmount", () => {
    const { unmount } = renderProvider();

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
