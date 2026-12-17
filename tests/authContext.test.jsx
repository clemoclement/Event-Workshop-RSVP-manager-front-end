
import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthContext } from "../src/context/authContext.js";

describe("AuthContext", () => {
  it("creates an authentication context", () => {
    expect(AuthContext).toBeDefined();
    expect(AuthContext.Provider).toBeDefined();
  });

  it("provides its default value when no provider value is supplied", () => {
    function TestComponent() {
      const value = React.useContext(AuthContext);

      return <p>{String(value)}</p>;
    }

    render(<TestComponent />);

    expect(screen.getByText("undefined")).toBeInTheDocument();
  });

  it("provides a supplied value to its consumers", () => {
    function TestComponent() {
      const value = React.useContext(AuthContext);

      return <p>{value.role}</p>;
    }

    render(
      <AuthContext.Provider value={{ role: "organizer" }}>
        <TestComponent />
      </AuthContext.Provider>
    );

    expect(screen.getByText("organizer")).toBeInTheDocument();
  });
});
