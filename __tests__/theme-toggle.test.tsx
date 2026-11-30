import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ThemeToggle from "../app/theme-toggle";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("the theme button switches between dark and light", () => {
  document.documentElement.setAttribute("data-theme", "dark");
  render(<ThemeToggle />);
  const button = screen.getByRole("button", {
    name: "Switch between light and dark mode",
  });

  fireEvent.click(button);
  expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  expect(localStorage.getItem("theme")).toBe("light");

  fireEvent.click(button);
  expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  expect(localStorage.getItem("theme")).toBe("dark");
});
