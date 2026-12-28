import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import CopyAddress from "../app/copy-address";

const address = "https://example.com/api/mcp";

function mockClipboard(writeText: () => Promise<void>) {
  const mock = vi.fn(writeText);
  vi.stubGlobal("navigator", { clipboard: { writeText: mock } });
  return mock;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("the button copies the address and says so", async () => {
  const writeText = mockClipboard(() => Promise.resolve());
  render(<CopyAddress address={address} />);
  fireEvent.click(screen.getByRole("button", { name: /copy/i }));
  expect(await screen.findByText("Address copied")).toBeDefined();
  expect(writeText).toHaveBeenCalledWith(address);
});

test("when copying is blocked, the address is selected instead", async () => {
  mockClipboard(() => Promise.reject(new Error("blocked")));
  render(<CopyAddress address={address} />);
  fireEvent.click(screen.getByRole("button", { name: /copy/i }));
  expect(await screen.findByText(/could not copy/i)).toBeDefined();
  expect(window.getSelection()?.toString()).toBe(address);
});
