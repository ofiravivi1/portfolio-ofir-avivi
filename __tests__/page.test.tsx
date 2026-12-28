import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Page from "../app/page";

afterEach(() => {
  cleanup();
});

test("the home page shows my name and role", () => {
  render(<Page />);
  const title = screen.getByRole("heading", { level: 1 });
  expect(title.textContent).toBe("Ofir Avivi");
  expect(screen.getByRole("img", { name: "Ofir Avivi" })).toBeDefined();
  expect(screen.getByText("Computer Science Student")).toBeDefined();
});

test("the home page has an About Me section", () => {
  render(<Page />);
  const about = screen.getByRole("heading", { level: 2, name: "About me" });
  expect(about).toBeDefined();
});

test("the home page lists my skills", () => {
  render(<Page />);
  const skills = screen.getByRole("heading", {
    level: 2,
    name: "Skills & tools",
  });
  const section = within(skills.closest("section")!);
  expect(section.getByText("Python")).toBeDefined();
  expect(section.getByText("C++")).toBeDefined();
});

test("the home page has a chat button and no chat section", () => {
  render(<Page />);
  expect(screen.getByRole("button", { name: "Open chat" })).toBeDefined();
  expect(screen.queryByLabelText("Your question")).toBeNull();
});

test("the home page lists my projects with links to GitHub", () => {
  render(<Page />);
  const projects = screen.getByRole("heading", { level: 2, name: "Projects" });
  expect(projects.closest("section")?.id).toBe("projects");
  const chat = screen.getByRole("heading", { level: 3, name: "TCP Chat App" });
  expect(chat).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: "TCP Chat App on GitHub" })
      .getAttribute("href"),
  ).toBe("https://github.com/ofiravivi1/client-server-project-");
});

test("only projects with a demo show a Link", () => {
  render(<Page />);
  const links = screen.getAllByRole("link", { name: /^Link to the/ });
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "https://ofiravivi1.github.io/client-server-project-/demo/demo.mp4",
    "https://ofiravivi1.github.io/Machine_Learning_Project/demo/",
  ]);
  expect(links[0].textContent).toContain("Link");
  expect(links[0].closest("article")?.textContent).toContain("TCP Chat App");
  expect(links[1].closest("article")?.textContent).toContain(
    "Fashion MNIST Classifier",
  );
});

test("the home page has contact links", () => {
  render(<Page />);
  const contact = screen.getByRole("heading", { level: 2, name: "Contact me" });
  expect(contact.closest("section")?.id).toBe("contact");
  expect(
    screen
      .getByRole("link", { name: /ofiravivi1@gmail\.com/ })
      .getAttribute("href"),
  ).toBe("mailto:ofiravivi1@gmail.com");
  expect(
    screen.getByRole("link", { name: /LinkedIn/ }).getAttribute("href"),
  ).toBe("https://www.linkedin.com/in/ofir-avivi-843171280/");
});

test("the home page shows how to connect an AI to the site", () => {
  render(<Page />);
  const heading = screen.getByRole("heading", {
    level: 2,
    name: "Ask your AI",
  });
  expect(heading.closest("section")?.id).toBe("ask-your-ai");
  const section = within(heading.closest("section")!);
  expect(
    section.getByText("https://portfolio-ofir-avivi.vercel.app/api/mcp"),
  ).toBeDefined();
  expect(section.getByRole("button", { name: /copy/i })).toBeDefined();
  expect(
    section.getByRole("link", { name: /Connectors/ }).getAttribute("href"),
  ).toBe("https://claude.ai/settings/connectors");
});
