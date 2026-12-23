import { afterEach, describe, expect, it, vi } from "vitest";
import { createOrder, isPractice, isTestMode } from "./razorpay";

afterEach(() => vi.unstubAllEnvs());

function given(environment: string, key = "") {
  vi.stubEnv("VERCEL_ENV", environment);
  vi.stubEnv("RAZORPAY_KEY_ID", key);
  vi.stubEnv("RAZORPAY_KEY_SECRET", key && "secret");
}

describe("the practice payment", () => {
  it("stands in for Razorpay on a preview without keys", async () => {
    given("preview");
    expect(isPractice()).toBe(true);
    expect(isTestMode()).toBe(true);
    expect((await createOrder(100, "FL-TEST")).id).toMatch(/^practice_order_/);
  });

  it.each([
    ["production", ""],
    ["production", "rzp_live_x"],
    ["development", ""],
    ["", ""],
    ["preview", "rzp_test_x"],
  ])("is never used on %o with the key %o", (environment, key) => {
    given(environment, key);
    expect(isPractice()).toBe(false);
  });

  it("can't start a booking on the live site without keys", async () => {
    given("production");
    await expect(createOrder(100, "FL-TEST")).rejects.toThrow();
  });
});
