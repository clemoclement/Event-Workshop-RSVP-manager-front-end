
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthContext } from "../src/context/authContext.js";
import { useAuth } from "../src/context/useAuth.js";

function TestComponent() {
  const auth = useAuth();

  return (
    <div>
      <p>User: {auth?.user?.email || "None"}</p>
      <p>Role: {auth?.role || "None"}</p>
      <p>Loading: {String(auth?.loading ?? "undefined")}</p>
    </div>
  );
}

describe("useAuth", () => {
  it("returns the default context value when no provider is present", () => {
    render(<TestComponent />);

    expect(screen.getByText("User: None")).toBeInTheDocument();
    expect(screen.getByText("Role: None")).toBeInTheDocument();
    expect(screen.getByText("Loading: undefined")).toBeInTheDocument();
  });

  it("returns the authentication data provided by AuthContext", () => {
    const user = { email: "test@example.com" };

    render(
      <AuthContext.Provider value={{ user, role: "organizer", loading: false }}>
        <TestComponent />
      </AuthContext.Provider>
    );

    expect(screen.getByText("User: test@example.com")).toBeInTheDocument();
    expect(screen.getByText("Role: organizer")).toBeInTheDocument();
    expect(screen.getByText("Loading: false")).toBeInTheDocument();
  });

  it("returns updated context values when the provider changes", () => {
    const { rerender } = render(
      <AuthContext.Provider value={{ user: null, role: "attendee", loading: true }}>
        <TestComponent />
      </AuthContext.Provider>
    );

    expect(screen.getByText("Loading: true")).toBeInTheDocument();

    rerender(
      <AuthContext.Provider
        value={{
          user: { email: "organizer@example.com" },
          role: "organizer",
          loading: false,
        }}
      >
        <TestComponent />
      </AuthContext.Provider>
    );

    expect(screen.getByText("User: organizer@example.com")).toBeInTheDocument();
    expect(screen.getByText("Role: organizer")).toBeInTheDocument();
    expect(screen.getByText("Loading: false")).toBeInTheDocument();
  });
});
