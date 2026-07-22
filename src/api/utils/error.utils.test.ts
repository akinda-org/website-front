import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { getApiErrorMessage, is402Error } from "./error.utils";

function makeAxiosError(status: number, data: unknown): AxiosError {
  const error = new AxiosError("Request failed");
  error.response = {
    status,
    data,
    statusText: "",
    headers: {},
    config: {} as never,
  };
  return error;
}

describe("getApiErrorMessage", () => {
  it("prefers response.data.message", () => {
    const error = makeAxiosError(400, { message: "Invalid login" });
    expect(getApiErrorMessage(error)).toBe("Invalid login");
  });

  it("falls back to response.data.data.message", () => {
    const error = makeAxiosError(400, { data: { message: "Nested message" } });
    expect(getApiErrorMessage(error)).toBe("Nested message");
  });

  it("falls back to response.data.error", () => {
    const error = makeAxiosError(400, { error: "Bad request" });
    expect(getApiErrorMessage(error)).toBe("Bad request");
  });

  it("falls back to the provided fallback for non-axios errors without a message", () => {
    expect(getApiErrorMessage({}, "Something went wrong")).toBe(
      "Something went wrong",
    );
  });

  it("uses Error.message for plain errors", () => {
    expect(getApiErrorMessage(new Error("boom"))).toBe("boom");
  });
});

describe("is402Error", () => {
  it("returns true for HTTP 402 axios errors", () => {
    expect(is402Error(makeAxiosError(402, {}))).toBe(true);
  });

  it("returns false for other statuses or non-axios errors", () => {
    expect(is402Error(makeAxiosError(400, {}))).toBe(false);
    expect(is402Error(new Error("nope"))).toBe(false);
  });
});
