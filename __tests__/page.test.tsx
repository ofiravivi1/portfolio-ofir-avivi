import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import Page from "../app/page";

test("the home page shows my name and role", () => {
  render(<Page />);
  const title = screen.getByRole("heading", { level: 1 });
  expect(title.textContent).toBe("Ofir Avivi");
  expect(screen.getByText("Computer Science Student")).toBeDefined();
});
