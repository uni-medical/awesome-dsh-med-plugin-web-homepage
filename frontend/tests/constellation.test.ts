import { describe, expect, it } from "vitest";
import { arcBetween, buildConstellation, cycle, fibonacciSphere, project, rotate } from "../src/lib/constellation";

const length = (p: { x: number; y: number; z: number }) => Math.hypot(p.x, p.y, p.z);

describe("component constellation geometry", () => {
  it("spreads points evenly on the unit sphere", () => {
    const points = fibonacciSphere(500);
    expect(points).toHaveLength(500);
    for (const point of points) expect(length(point)).toBeCloseTo(1, 6);
    // Both hemispheres get about half of the points.
    const north = points.filter(point => point.y > 0).length;
    expect(Math.abs(north - 250)).toBeLessThan(5);
  });

  it("rotates without changing distance from the centre", () => {
    const point = { x: 0.3, y: -0.5, z: 0.81 };
    const turned = rotate(point, 1.2, -0.4);
    expect(length(turned)).toBeCloseTo(length(point), 9);
    expect(rotate(point, 0, 0)).toEqual(point);
  });

  it("projects the centre to the middle and nearer points larger", () => {
    const centre = project({ x: 0, y: 0, z: 0 }, 400, 3);
    expect(centre.x).toBeCloseTo(200);
    expect(centre.y).toBeCloseTo(200);
    expect(project({ x: 0, y: 0, z: 1 }, 400, 3).scale).toBeGreaterThan(project({ x: 0, y: 0, z: -1 }, 400, 3).scale);
  });

  it("builds a deterministic constellation with runtime controls sprinkled in and linked hubs", () => {
    const a = buildConstellation({ count: 800, hubs: 6, linksPerHub: 5 });
    const b = buildConstellation({ count: 800, hubs: 6, linksPerHub: 5 });
    expect(a).toEqual(b);
    expect(a.points).toHaveLength(800);
    const controls = a.points.filter(point => point.kind !== "resource").length;
    expect(controls).toBeGreaterThan(40);
    expect(controls).toBeLessThan(200);
    expect(a.hubs).toHaveLength(6);
    // Hubs are spread around the sphere, not bunched on one side.
    expect(new Set(a.hubs.map(hub => hub.index)).size).toBe(6);
    const centre = a.hubs.reduce((sum, hub) => ({ x: sum.x + a.points[hub.index].x / 6, y: sum.y + a.points[hub.index].y / 6, z: sum.z + a.points[hub.index].z / 6 }), { x: 0, y: 0, z: 0 });
    expect(length(centre)).toBeLessThan(0.25);
    for (const hub of a.hubs) {
      expect(hub.links).toHaveLength(5);
      expect(new Set(hub.links).size).toBe(5);
      expect(hub.links).not.toContain(hub.index);
    }
  });
});

describe("animation cycle", () => {
  it("stays in [0, 1) for negative and positive times", () => {
    for (const value of [-0.004, -1.25, 0, 0.5, 3.75]) {
      expect(cycle(value)).toBeGreaterThanOrEqual(0);
      expect(cycle(value)).toBeLessThan(1);
    }
    expect(cycle(-0.25)).toBeCloseTo(0.75);
  });
});

describe("constellation arcs", () => {
  it("runs from one hub to the other and floats above the surface in the middle", () => {
    const a = { x: 1, y: 0, z: 0 };
    const b = { x: 0, y: 1, z: 0 };
    const arc = arcBetween(a, b, 20, 0.1);
    expect(arc).toHaveLength(21);
    expect(arc[0].x).toBeCloseTo(1); expect(arc[0].y).toBeCloseTo(0);
    expect(arc[20].x).toBeCloseTo(0); expect(arc[20].y).toBeCloseTo(1);
    expect(length(arc[10])).toBeCloseTo(1.1);
  });
});

describe("constellation hub labels", () => {
  it("names every hub in both languages, with no Chinese in English", async () => {
    const { CONSTELLATION_HUBS } = await import("../src/lib/constellation");
    expect(CONSTELLATION_HUBS).toHaveLength(8);
    for (const hub of CONSTELLATION_HUBS) {
      expect(hub.en).not.toMatch(/[㐀-鿿]/);
      expect(hub.zh).toMatch(/[㐀-鿿]/);
    }
  });
});
