import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import NavBar from "../app/nav-bar";

afterEach(() => {
  cleanup();
});

test("the navigation bar links to each section", () => {
  render(<NavBar />);
  expect(
    screen.getByRole("link", { name: "Ofir A." }).getAttribute("href"),
  ).toBe("#home");
  expect(screen.getByRole("link", { name: "About" }).getAttribute("href")).toBe(
    "#about",
  );
  expect(
    screen.getByRole("link", { name: "Skills" }).getAttribute("href"),
  ).toBe("#skills");
  expect(
    screen.getByRole("link", { name: "Projects" }).getAttribute("href"),
  ).toBe("#projects");
  expect(screen.getByRole("link", { name: "MCP" }).getAttribute("href")).toBe(
    "#ask-your-ai",
  );
  expect(
    screen.getByRole("link", { name: "Contact" }).getAttribute("href"),
  ).toBe("#contact");
});

test("the link of the section I clicked is marked as current", () => {
  render(<NavBar />);
  const projects = screen.getByRole("link", { name: "Projects" });
  expect(projects.getAttribute("aria-current")).toBeNull();
  fireEvent.click(projects);
  expect(projects.getAttribute("aria-current")).toBe("location");
  expect(
    screen.getByRole("link", { name: "Ofir A." }).getAttribute("aria-current"),
  ).toBeNull();
});
