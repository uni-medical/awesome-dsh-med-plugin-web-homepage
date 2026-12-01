import { describe, expect, it } from "vitest";
import summary from "../src/data/componentSummary.json";
import { getLandingEvidence, landingCopy, metaHarnessCopy } from "../src/lib/landing";

describe("landing evidence", () => {
  it("derives every metric from the generated catalogue summary", () => {
    const evidence = getLandingEvidence(summary);
    // The paper's count: domain resources plus runtime control plugins; base harness controls are not components.
    expect(evidence.total).toBe(summary.layers.domainResources + summary.layers.runtimeControls);
    expect(evidence.total).toBe(10857);
    expect(evidence.domainResources).toBe(10425);
    expect(evidence.evaluated).toBe(summary.evaluated);
    expect(evidence.evaluated).toBeLessThanOrEqual(evidence.total);
    expect(evidence.types).toEqual(Object.keys(summary.byType).sort());
    expect(evidence.mechanisms).toEqual(["orchestration", "contextMemory", "permissions", "evaluationFeedback"]);
    expect(evidence.mechanismTotal).toBe(Object.values(summary.byMechanism).reduce((sum, value) => sum + value, 0));
    expect(evidence.mechanismTotal).toBe(summary.layers.runtimeControls);
    expect(evidence.snapshotAt).toBe(Object.values(summary.upstream).map(source => source.committedAt).sort().at(-1));
  });

  it("handles an empty summary", () => {
    expect(getLandingEvidence({ total: 0, evaluated: 0, byType: {}, upstream: {} })).toEqual({ total: 0, domainResources: 0, evaluated: 0, types: [], mechanisms: [], mechanismTotal: 0, snapshotAt: "" });
  });

  it("offers the same information in both interface languages", () => {
    expect(Object.keys(landingCopy.zh).sort()).toEqual(Object.keys(landingCopy.en).sort());
    expect(landingCopy.zh.browse).toBe("浏览组件生态");
  });
});

describe("Meta-Harness section copy", () => {
  it("has the same structure in both languages, with four composer steps", () => {
    expect(Object.keys(metaHarnessCopy.zh).sort()).toEqual(Object.keys(metaHarnessCopy.en).sort());
    expect(metaHarnessCopy.en.steps).toHaveLength(4);
    for (const locale of ["en", "zh"] as const) expect(metaHarnessCopy[locale]).not.toHaveProperty("intro");
    expect(metaHarnessCopy.zh.steps).toHaveLength(4);
    expect(metaHarnessCopy.en.formula.map(part => part.term)).toEqual(["Medical agent", "LLM", "Base harness", "Medical components"]);
  });

  it("keeps English free of Chinese", () => {
    expect(JSON.stringify(metaHarnessCopy.en)).not.toMatch(/[㐀-鿿]/);
  });
});
