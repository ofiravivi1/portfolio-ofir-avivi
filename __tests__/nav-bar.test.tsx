import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import NavBar from "../app/nav-bar";

afterEach(() => {
  cleanup();
});

test("the navigation bar links to each section", () => {
  render(<NavBar />);
  expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe(
    "#home",
  );
  expect(screen.getByRole("link", { name: "About" }).getAttribute("href")).toBe(
    "#about",
  );
  expect(
    screen.getByRole("link", { name: "Skills" }).getAttribute("href"),
  ).toBe("#skills");
  expect(
    screen.getByRole("link", { name: "Projects" }).getAttribute("href"),
  ).toBe("#projects");
  expect(screen.getByRole("link", { name: "Chat" }).getAttribute("href")).toBe(
    "#chat",
  );
  expect(
    screen.getByRole("link", { name: "Contact" }).getAttribute("href"),
  ).toBe("#contact");
});
