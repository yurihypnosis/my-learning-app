import { describe, expect, it } from "vitest";
import { isCrossSiteRequest, isUuid, readJson } from "./request-guard";

function req(headers: Record<string, string>, body?: string) {
  return new Request("https://app.example.test/api/x", { method: "POST", headers, body });
}

describe("isCrossSiteRequest", () => {
  it("allows requests without an Origin header (curl, server-to-server)", () => {
    expect(isCrossSiteRequest(req({ host: "app.example.test" }))).toBe(false);
  });

  it("allows a same-origin browser request", () => {
    expect(isCrossSiteRequest(req({ origin: "https://app.example.test", host: "app.example.test" }))).toBe(false);
  });

  it("prefers x-forwarded-host behind a proxy", () => {
    expect(
      isCrossSiteRequest(req({ origin: "https://app.example.test", host: "internal:3000", "x-forwarded-host": "app.example.test" })),
    ).toBe(false);
  });

  it("rejects a different origin", () => {
    expect(isCrossSiteRequest(req({ origin: "https://evil.example", host: "app.example.test" }))).toBe(true);
  });

  it("rejects a malformed or opaque origin", () => {
    expect(isCrossSiteRequest(req({ origin: "null", host: "app.example.test" }))).toBe(true);
  });

  it("rejects an Origin when the host is unknown", () => {
    expect(isCrossSiteRequest(req({ origin: "https://app.example.test" }))).toBe(true);
  });
});

describe("isUuid", () => {
  it("accepts a v4 UUID in either case", () => {
    expect(isUuid("3f2b8c1e-9d4a-4b7e-8a1c-2d5e6f708192")).toBe(true);
    expect(isUuid("3F2B8C1E-9D4A-4B7E-8A1C-2D5E6F708192")).toBe(true);
  });

  it.each(["", "abc", "3f2b8c1e-9d4a-4b7e-8a1c-2d5e6f70819", "3f2b8c1e9d4a4b7e8a1c2d5e6f708192", "1; drop table questions", "3f2b8c1e-9d4a-4b7e-8a1c-2d5e6f708192,x"])(
    "rejects %j",
    (value) => {
      expect(isUuid(value)).toBe(false);
    },
  );
});

describe("readJson", () => {
  it("parses valid JSON", async () => {
    expect(await readJson(req({}, '{"ids":["a"]}'))).toEqual({ ids: ["a"] });
  });

  it("returns null for broken JSON instead of throwing", async () => {
    expect(await readJson(req({}, "{broken"))).toBeNull();
  });

  it("returns null for an empty body", async () => {
    expect(await readJson(req({}))).toBeNull();
  });
});
