import { describe, expect, it } from "vitest";
import snapshot from "../../data/starlink-snapshot.json";

describe("starlink snapshot", () => {
  it("contains only well-formed TLE records", () => {
    expect(snapshot.count).toBe(snapshot.satellites.length);
    expect(snapshot.satellites.length).toBeGreaterThanOrEqual(10);
    for (const s of snapshot.satellites) {
      expect(s.line1.startsWith("1 ")).toBe(true);
      expect(s.line2.startsWith("2 ")).toBe(true);
      expect(s.line1.length).toBe(69);
      expect(s.line2.length).toBe(69);
    }
  });
});
