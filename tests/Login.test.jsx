
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Login from "../src/pages/Login.jsx";
import { signInWithEmailAndPassword } from "firebase/auth";

const mockNavigate = vi.fn();

vi.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: vi.fn(),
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

describe("Login", () => {
  const mockUser = {
    getIdToken: vi.fn().mockResolvedValue("test-token"),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    mockUser.getIdToken.mockResolvedValue("test-token");

    signInWithEmailAndPassword.mockResolvedValue({
      user: mockUser,
    });

    global.fetch = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        role: "attendee",
      }),
    });
  });

  it("renders the Login heading", () => {
    render(<Login />);

    expect(
      screen.getByRole("heading", { name: "Login" })
    ).toBeInTheDocument();
  });

  it("renders email and password inputs", () => {
    render(<Login />);

    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
  });

  it("renders the Login button", () => {
    render(<Login />);

    expect(
      screen.getByRole("button", { name: "Login" })
    ).toBeInTheDocument();
  });

  it("renders a link to the registration page", () => {
    render(<Login />);

    expect(
      screen.getByRole("link", { name: "Register" })
    ).toHaveAttribute("href", "/register");
  });

  it("allows users to enter their email and password", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    expect(screen.getByPlaceholderText("Email")).toHaveValue("test@example.com");
    expect(screen.getByPlaceholderText("Password")).toHaveValue("password123");
  });

  it("logs in an attendee and navigates to the attendee dashboard", async () => {
    const user = userEvent.setup();

    global.fetch.mockResolvedValue({
      json: vi.fn().mockResolvedValue({ role: "attendee" }),
    });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        {},
        "test@example.com",
        "password123"
      );

      expect(mockUser.getIdToken).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/auth/me"),
        {
          headers: {
            Authorization: "Bearer test-token",
          },
        }
      );

      expect(localStorage.getItem("role")).toBe("attendee");
      expect(mockNavigate).toHaveBeenCalledWith("/attendee-dashboard");
    });
  });

  it("logs in an organizer and navigates to the organizer dashboard", async () => {
    const user = userEvent.setup();

    global.fetch.mockResolvedValue({
      json: vi.fn().mockResolvedValue({ role: "organizer" }),
    });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "organizer@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(localStorage.getItem("role")).toBe("organizer");
      expect(mockNavigate).toHaveBeenCalledWith("/organizer-dashboard");
    });
  });

  it("defaults to attendee when the backend does not return a role", async () => {
    const user = userEvent.setup();

    global.fetch.mockResolvedValue({
      json: vi.fn().mockResolvedValue({}),
    });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(localStorage.getItem("role")).toBe("attendee");
      expect(mockNavigate).toHaveBeenCalledWith("/attendee-dashboard");
    });
  });

  it("displays an error for invalid Firebase credentials", async () => {
    const user = userEvent.setup();

    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/invalid-credential",
      message: "Invalid credentials",
    });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "wrong@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "wrongpassword");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByText("Wrong email or password")
    ).toBeInTheDocument();
  });

  it("displays other Firebase error messages", async () => {
    const user = userEvent.setup();

    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/network-request-failed",
      message: "Network connection failed",
    });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByText("Network connection failed")
    ).toBeInTheDocument();
  });

  it("displays a fallback error when no error message is provided", async () => {
    const user = userEvent.setup();

    signInWithEmailAndPassword.mockRejectedValue({});

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByText("Something went wrong, try again")
    ).toBeInTheDocument();
  });

  it("displays an error when the backend request fails", async () => {
    const user = userEvent.setup();

    global.fetch.mockRejectedValue(new Error("Backend unavailable"));

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByText("Backend unavailable")
    ).toBeInTheDocument();
  });

  it("clears the previous error when another login attempt begins", async () => {
    const user = userEvent.setup();

    signInWithEmailAndPassword
      .mockRejectedValueOnce({
        code: "auth/invalid-credential",
        message: "Invalid credentials",
      })
      .mockResolvedValueOnce({ user: mockUser });

    render(<Login />);

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByText("Wrong email or password")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(
        screen.queryByText("Wrong email or password")
      ).not.toBeInTheDocument();
    });
  });
});
