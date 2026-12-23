import { afterEach, describe, expect, it, vi } from "vitest";
import { createOrder, isPractice, isTestMode } from "./razorpay";

afterEach(() => vi.unstubAllEnvs());

function given(environment: string, key = "") {
  vi.stubEnv("VERCEL_ENV", environment);
  vi.stubEnv("RAZORPAY_KEY_ID", key);
  vi.stubEnv("RAZORPAY_KEY_SECRET", key && "secret");
}

describe("the practice payment", () => {
  it.each(["production", "preview"])(
    "stands in for Razorpay on %s without keys, as a test",
    async (environment) => {
      given(environment);
      expect(isPractice()).toBe(true);
      expect(isTestMode()).toBe(true);
      expect((await createOrder(100, "FL-TEST")).id).toMatch(
        /^practice_order_/,
      );
    },
  );

  it.each([
    ["production", "rzp_live_x"],
    ["preview", "rzp_test_x"],
  ])("is never used on %s with the key %s", (environment, key) => {
    given(environment, key);
    expect(isPractice()).toBe(false);
  });
});
