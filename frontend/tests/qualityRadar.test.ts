import { describe, expect, it } from "vitest";
import { labelLines } from "../src/components/QualityRadar";

describe("quality radar labels", () => {
  it("wraps at spaces and never splits a word", () => {
    expect(labelLines("Documentation", "3")).toEqual(["Documentation", "3"]);
    expect(labelLines("Interface consistency", "4")).toEqual(["Interface", "consistency 4"]);
    expect(labelLines("Risk disclosure", "3")).toEqual(["Risk", "disclosure 3"]);
  });

  it("keeps short and Chinese labels on one line", () => {
    expect(labelLines("文档质量", "4")).toEqual(["文档质量 4"]);
  });
});
