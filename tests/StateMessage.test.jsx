
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import StateMessage from "../src/components/StateMessage";

describe("StateMessage component", () => {
  it("renders the title", () => {
    render(<StateMessage title="No events found" />);

    expect(screen.getByRole("heading", {
      name: "No events found",
    })).toBeInTheDocument();
  });

  it("renders an optional message", () => {
    render(
      <StateMessage
        title="No events found"
        message="Try again later."
      />
    );

    expect(screen.getByText("Try again later.")).toBeInTheDocument();
  });

  it("uses the status role by default", () => {
    render(<StateMessage title="No events found" />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("uses the alert role for error tone", () => {
    render(
      <StateMessage
        title="Something went wrong"
        tone="error"
      />
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("applies error styling when tone is error", () => {
    render(
      <StateMessage
        title="Error"
        tone="error"
      />
    );

    expect(screen.getByRole("alert")).toHaveClass("border-red-400/60");
  });

  it("applies neutral styling by default", () => {
    render(<StateMessage title="Information" />);

    expect(screen.getByRole("status")).toHaveClass("border-slate-600");
  });

  it("renders an action button when label and callback are provided", () => {
    const onAction = vi.fn();

    render(
      <StateMessage
        title="Something went wrong"
        actionLabel="Try again"
        onAction={onAction}
      />
    );

    expect(screen.getByRole("button", {
      name: "Try again",
    })).toBeInTheDocument();
  });

  it("calls the action callback when clicked", () => {
    const onAction = vi.fn();

    render(
      <StateMessage
        title="Error"
        actionLabel="Retry"
        onAction={onAction}
      />
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Retry",
    }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("does not render an action button without an action label", () => {
    render(
      <StateMessage
        title="Error"
        onAction={vi.fn()}
      />
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("does not render an action button without a callback", () => {
    render(
      <StateMessage
        title="Error"
        actionLabel="Retry"
      />
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("does not render an empty message", () => {
    render(
      <StateMessage
        title="Nothing here"
        message=""
      />
    );

    expect(screen.queryByText("Try again later.")).not.toBeInTheDocument();
  });
});
