import { describe, expect, it } from "vitest";
import { componentCopy } from "../src/lib/componentCopy";

describe("component detail copy", () => {
  it("has no labels for author statements, undetermined items or axis sources in either language", () => {
    for (const copy of [componentCopy.en, componentCopy.zh]) {
      expect(copy).not.toHaveProperty("authorStatements");
      expect(copy).not.toHaveProperty("undetermined");
      expect(copy).not.toHaveProperty("axisSources");
    }
  });

  it("states only the scale of the quality radar", () => {
    expect(componentCopy.en.qualityScale).toBe("Five axes, 1–5");
    expect(componentCopy.zh.qualityScale).toBe("五轴 1–5");
  });
});
