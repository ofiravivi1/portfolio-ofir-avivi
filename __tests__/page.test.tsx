import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Page from "../app/page";

afterEach(() => {
  cleanup();
});

test("the home page shows my name and role", () => {
  render(<Page />);
  const title = screen.getByRole("heading", { level: 1 });
  expect(title.textContent).toBe("Ofir Avivi");
  expect(screen.getByText("Computer Science Student")).toBeDefined();
});

test("the home page has an About Me section", () => {
  render(<Page />);
  const about = screen.getByRole("heading", { level: 2, name: "About Me" });
  expect(about).toBeDefined();
});

test("the home page lists my skills", () => {
  render(<Page />);
  const skills = screen.getByRole("heading", { level: 2, name: "Skills" });
  expect(skills).toBeDefined();
  expect(screen.getByText("Python")).toBeDefined();
  expect(screen.getByText("C++")).toBeDefined();
});

test("the home page has a chat button and no chat section", () => {
  render(<Page />);
  expect(screen.getByRole("button", { name: "Open chat" })).toBeDefined();
  expect(screen.queryByLabelText("Your question")).toBeNull();
});
