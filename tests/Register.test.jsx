
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Register from "../src/pages/Register.jsx";
import { createUserWithEmailAndPassword } from "firebase/auth";

const mockNavigate = vi.fn();

vi.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../src/firebase", () => ({
  auth: {},
}));

function render(ui) {
  return rtlRender(ui, {
    wrapper: MemoryRouter,
  });
}

describe("Register", () => {
  const mockUser = {
    getIdToken: vi.fn().mockResolvedValue("test-token"),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    mockUser.getIdToken.mockResolvedValue("test-token");

    createUserWithEmailAndPassword.mockResolvedValue({
      user: mockUser,
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        email: "test@example.com",
        name: "Test User",
      }),
    });
  });

  it("renders the Create Account heading", () => {
    render(<Register />);

    expect(
      screen.getByRole("heading", { name: "Create Account" })
    ).toBeInTheDocument();
  });

  it("renders all registration inputs", () => {
    render(<Register />);

    expect(screen.getByPlaceholderText("Full Name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
  });

  it("renders the Register button", () => {
    render(<Register />);

    expect(
      screen.getByRole("button", { name: "Register" })
    ).toBeInTheDocument();
  });

  it("renders a link to the login page", () => {
    render(<Register />);

    expect(
      screen.getByRole("link", { name: "Login" })
    ).toHaveAttribute("href", "/login");
  });

  it("allows users to enter registration details", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    expect(screen.getByPlaceholderText("Full Name")).toHaveValue("Test User");
    expect(screen.getByPlaceholderText("Email")).toHaveValue("test@example.com");
    expect(screen.getByPlaceholderText("Password")).toHaveValue("password123");
  });

  it("registers a user successfully", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        {},
        "test@example.com",
        "password123"
      );

      expect(mockUser.getIdToken).toHaveBeenCalled();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/auth/register"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer test-token",
          },
          body: JSON.stringify({
            email: "test@example.com",
            name: "Test User",
          }),
        }
      );

      expect(localStorage.getItem("name")).toBe("Test User");
      expect(localStorage.getItem("role")).toBeNull();
      expect(mockNavigate).toHaveBeenCalledWith("/attendee-dashboard");
    });
  });

  it("does not send a role to the backend during registration", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      const requestOptions = global.fetch.mock.calls[0][1];
      const body = JSON.parse(requestOptions.body);

      expect(body).toEqual({
        email: "test@example.com",
        name: "Test User",
      });

      expect(body.role).toBeUndefined();
    });
  });

  it("displays an error when the email is already in use", async () => {
    const user = userEvent.setup();

    createUserWithEmailAndPassword.mockRejectedValue({
      code: "auth/email-already-in-use",
      message: "Email already exists",
    });

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("This email is already used")
    ).toBeInTheDocument();
  });

  it("displays an error when the password is weak", async () => {
    const user = userEvent.setup();

    createUserWithEmailAndPassword.mockRejectedValue({
      code: "auth/weak-password",
      message: "Weak password",
    });

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Password should be 6 characters or more")
    ).toBeInTheDocument();
  });

  it("displays other Firebase error messages", async () => {
    const user = userEvent.setup();

    createUserWithEmailAndPassword.mockRejectedValue({
      code: "auth/network-request-failed",
      message: "Network connection failed",
    });

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Network connection failed")
    ).toBeInTheDocument();
  });

  it("displays an error when the backend rejects registration", async () => {
    const user = userEvent.setup();

    global.fetch.mockResolvedValue({
      ok: false,
      json: vi.fn(),
    });

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Could not save profile")
    ).toBeInTheDocument();
  });

  it("displays an error when the backend request fails", async () => {
    const user = userEvent.setup();

    global.fetch.mockRejectedValue(new Error("Backend unavailable"));

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("Backend unavailable")
    ).toBeInTheDocument();
  });

  it("clears the previous error when another registration attempt begins", async () => {
    const user = userEvent.setup();

    createUserWithEmailAndPassword
      .mockRejectedValueOnce({
        code: "auth/email-already-in-use",
        message: "Email already exists",
      })
      .mockResolvedValueOnce({ user: mockUser });

    render(<Register />);

    await user.type(screen.getByPlaceholderText("Full Name"), "Test User");
    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      await screen.findByText("This email is already used")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(
        screen.queryByText("This email is already used")
      ).not.toBeInTheDocument();
    });
  });
});
