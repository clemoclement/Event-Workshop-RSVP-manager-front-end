
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Loading from "../src/components/Loading";

describe("Loading component", () => {
  it("renders the default loading label", () => {
    render(<Loading />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading events…")).toBeInTheDocument();
  });

  it("renders a custom loading label", () => {
    render(<Loading label="Loading workshops" />);

    expect(screen.getByText("Loading workshops…")).toBeInTheDocument();
  });

  it("renders three skeleton cards by default", () => {
    const { container } = render(<Loading />);

    const cards = container.querySelectorAll(
      ".grid > div"
    );

    expect(cards).toHaveLength(3);
  });

  it("renders the requested number of skeleton cards", () => {
    const { container } = render(<Loading count={5} />);

    const cards = container.querySelectorAll(
      ".grid > div"
    );

    expect(cards).toHaveLength(5);
  });

  it("renders no skeleton cards when count is zero", () => {
    const { container } = render(<Loading count={0} />);

    const cards = container.querySelectorAll(
      ".grid > div"
    );

    expect(cards).toHaveLength(0);
  });

  it("marks decorative skeleton content as hidden from assistive technology", () => {
    const { container } = render(<Loading />);

    const grid = container.querySelector(".grid");

    expect(grid).toHaveAttribute("aria-hidden", "true");
  });

  it("uses a polite live region for loading announcements", () => {
    render(<Loading />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-live",
      "polite"
    );
  });
});
