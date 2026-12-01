import { describe, expect, it } from "vitest";
import { JOURNEY_FRAMES, journeyCopy } from "../src/lib/journey";
import { landingCopy, metaHarnessCopy } from "../src/lib/landing";

describe("paper v2 wording", () => {
  it("uses the paper's title on the home page", () => {
    expect(landingCopy.en.titleAccent).toBe("Scaling Medical Agents with a Co-Evolving Component Ecosystem");
    expect(landingCopy.zh.titleAccent).toBe("以协同演化的组件生态规模化构建医学智能体");
  });

  it("names the composer's steps as in Figure 1", () => {
    expect(metaHarnessCopy.en.steps.map(step => step.title)).toEqual(["Find components", "Assemble an agent", "Execute and evaluate", "Consolidate"]);
  });
});

describe("composer carousel", () => {
  it("walks through the four composer stages of Figure 3 in both languages", () => {
    expect(JOURNEY_FRAMES.map(frame => frame.en.title)).toEqual([
      "Just-in-time harness assembly", "Iterative harness evolution", "On-demand component synthesis", "Ecosystem consolidation and reuse",
    ]);
    for (const frame of JOURNEY_FRAMES) {
      expect(frame.zh.title.trim()).not.toBe("");
      expect(frame.zh.text.trim()).not.toBe("");
      expect(frame.image).toMatch(/\.jpg$/);
    }
    expect(Object.keys(journeyCopy.zh).sort()).toEqual(Object.keys(journeyCopy.en).sort());
    expect(JOURNEY_FRAMES[3].zh.title).toBe("生态沉淀与复用");
  });

  it("keeps the English copy free of Chinese", () => {
    expect(JSON.stringify([JOURNEY_FRAMES.map(frame => frame.en), journeyCopy.en])).not.toMatch(/[㐀-鿿]/);
  });
});
