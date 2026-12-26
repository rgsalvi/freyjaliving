import { afterEach, describe, expect, it, vi } from "vitest";
import { isAutomated } from "./human";

const check = vi.hoisted(() => vi.fn());
vi.mock("botid/server", () => ({ checkBotId: check }));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the bot check", () => {
  it("follows BotID’s answer", async () => {
    check.mockResolvedValueOnce({ isBot: true });
    expect(await isAutomated()).toBe(true);
    check.mockResolvedValueOnce({ isBot: false });
    expect(await isAutomated()).toBe(false);
  });

  it("lets the form through if BotID fails or never answers", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    check.mockRejectedValueOnce(new Error("down"));
    expect(await isAutomated()).toBe(false);

    vi.useFakeTimers();
    check.mockReturnValueOnce(new Promise(() => {}));
    const answer = isAutomated();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(await answer).toBe(false);
  });
});
