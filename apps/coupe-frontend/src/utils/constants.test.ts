import { describe, expect, it } from "vitest";
import { Sports } from "../store/interfaces/user.interface";
import { getRelevantStats, toCamelCase } from "./constants";

describe("frontend utility constants", () => {
  it("capitalizes and lowercases the remaining text", () => {
    expect(toCamelCase("cOuPe")).toBe("Coupe");
  });

  it("returns sport-specific relevant stats", () => {
    expect(getRelevantStats(Sports.Football)).toEqual([
      "goals",
      "assists",
      "yellowCards",
      "redCards",
      "mvp",
    ]);
  });

  it("returns no relevant stats for unknown sports", () => {
    expect(getRelevantStats(undefined)).toEqual([]);
  });
});
