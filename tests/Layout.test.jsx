
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Layout from "../src/components/Layout.jsx";

vi.mock("../src/components/Navbar.jsx", () => ({
  default: () => <nav>Test Navbar</nav>,
}));

vi.mock("../src/components/Footer.jsx", () => ({
  default: () => <footer>Test Footer</footer>,
}));

describe("Layout component", () => {
  function renderLayout() {
    return render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<h1>Test Page Content</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  }

  it("renders the Navbar", () => {
    renderLayout();
    expect(screen.getByText("Test Navbar")).toBeInTheDocument();
  });

  it("renders the Footer", () => {
    renderLayout();
    expect(screen.getByText("Test Footer")).toBeInTheDocument();
  });

  it("renders the nested page content through Outlet", () => {
    renderLayout();
    expect(screen.getByRole("heading", { name: "Test Page Content" })).toBeInTheDocument();
  });

  it("renders the skip to content link", () => {
    renderLayout();
    expect(screen.getByRole("link", { name: "Skip to content" })).toBeInTheDocument();
  });

  it("links the skip link to the main section", () => {
    renderLayout();

    const skipLink = screen.getByRole("link", { name: "Skip to content" });
    expect(skipLink).toHaveAttribute("href", "#main");
    expect(document.getElementById("main")).toBeInTheDocument();
  });

  it("applies the page background styling", () => {
    const { container } = renderLayout();

    const wrapper = container.firstChild;
    expect(wrapper).toHaveStyle({ backgroundColor: "#faf7f5" });
  });

  it("renders the main content section", () => {
    renderLayout();
    expect(screen.getByRole("main")).toBeInTheDocument();
  });
});
