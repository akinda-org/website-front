import { beforeEach, describe, expect, it } from "vitest";
import { getAccessToken, logout, setAccessToken } from "./authService";

describe("authService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns null when no token is stored", () => {
    expect(getAccessToken()).toBeNull();
  });

  it("stores and retrieves an access token", () => {
    setAccessToken("test-token");
    expect(getAccessToken()).toBe("test-token");
  });

  it("removes the token when set to null", () => {
    setAccessToken("test-token");
    setAccessToken(null);
    expect(getAccessToken()).toBeNull();
  });

  it("clears the token and user on logout", () => {
    setAccessToken("test-token");
    localStorage.setItem("user", JSON.stringify({ id: "1" }));

    logout();

    expect(getAccessToken()).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
