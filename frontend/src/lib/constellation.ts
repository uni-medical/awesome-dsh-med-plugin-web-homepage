// Geometry for the home-page "component constellation": components as points
// on a slowly turning sphere, with a few labelled hubs linked to their
// nearest neighbours (a picture of the component relation graph).

import { MECHANISM_ROLES, type MechanismRole } from "./components";

export interface Vec3 { x: number; y: number; z: number }
export type PointKind = "resource" | MechanismRole;
export interface ConstellationPoint extends Vec3 { kind: PointKind; size: number }
export interface Hub { index: number; links: number[] }
export interface Constellation { points: ConstellationPoint[]; hubs: Hub[] }

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** `count` points spread evenly over the unit sphere (Fibonacci lattice). */
export function fibonacciSphere(count: number): Vec3[] {
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - ((index + 0.5) / count) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = GOLDEN_ANGLE * index;
    return { x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius };
  });
}

/** Turn around the vertical axis (yaw), then tilt around the horizontal axis (pitch). */
export function rotate(point: Vec3, yaw: number, pitch: number): Vec3 {
  if (yaw === 0 && pitch === 0) return point;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x = point.x * cy + point.z * sy;
  const z = -point.x * sy + point.z * cy;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  return { x, y: point.y * cp - z * sp, z: point.y * sp + z * cp };
}

/** Perspective projection into a square canvas of `size` pixels; `distance` is the camera distance in sphere radii. */
export function project(point: Vec3, size: number, distance: number): { x: number; y: number; scale: number; depth: number } {
  const scale = distance / (distance - point.z);
  const radius = size * 0.42;
  return { x: size / 2 + point.x * radius * scale, y: size / 2 - point.y * radius * scale, scale, depth: (point.z + 1) / 2 };
}

/**
 * Points along the great circle from `a` to `b` (both on the unit sphere),
 * lifted off the surface by up to `lift` in the middle so the arc floats.
 */
export function arcBetween(a: Vec3, b: Vec3, steps: number, lift: number): Vec3[] {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const angle = Math.acos(dot);
  const sine = Math.sin(angle) || 1;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const t = step / steps;
    const wa = angle === 0 ? 1 - t : Math.sin((1 - t) * angle) / sine;
    const wb = angle === 0 ? t : Math.sin(t * angle) / sine;
    const radius = 1 + lift * Math.sin(Math.PI * t);
    return { x: (a.x * wa + b.x * wb) * radius, y: (a.y * wa + b.y * wb) * radius, z: (a.z * wa + b.z * wb) * radius };
  });
}

const distance = (a: Vec3, b: Vec3) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;

/** Fractional position in [0, 1), also for negative input (frame times can start slightly below zero). */
export function cycle(value: number): number {
  return ((value % 1) + 1) % 1;
}

/** Small deterministic generator, so the picture is the same on every visit. */
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Points with a kind (most are domain resources; about one in ten is a runtime
 * control, over-represented so the four classes stay visible) and `hubs`
 * spread around the sphere, each linked to its nearest points.
 */
export function buildConstellation({ count, hubs, linksPerHub, linkSpread = 6, seed = 10857 }: { count: number; hubs: number; linksPerHub: number; linkSpread?: number; seed?: number }): Constellation {
  const next = random(seed);
  const points: ConstellationPoint[] = fibonacciSphere(count).map(point => {
    const roll = next();
    const kind: PointKind = roll < 0.9 ? "resource" : MECHANISM_ROLES[Math.floor((roll - 0.9) / 0.1 * MECHANISM_ROLES.length) % MECHANISM_ROLES.length];
    // A little jitter breaks up the lattice so the sphere reads as a cloud.
    const radius = 1 + (next() - 0.5) * 0.07;
    const shift = () => (next() - 0.5) * 0.05;
    return { x: (point.x + shift()) * radius, y: (point.y + shift()) * radius, z: (point.z + shift()) * radius, kind, size: 0.7 + next() * 1.1 };
  });
  // Each hub is the point nearest to one of `hubs` evenly spread directions.
  const hubIndices = fibonacciSphere(hubs).map(target => points.reduce((best, point, index) =>
    (distance(point, target) < distance(points[best], target) ? index : best), 0));
  const result: Hub[] = hubIndices.map(hubIndex => {
    const hub = points[hubIndex];
    const nearest = points
      .map((point, index) => ({ index, distance: distance(point, hub) }))
      .filter(entry => entry.index !== hubIndex)
      .sort((a, b) => a.distance - b.distance)
      .slice(2, 2 + linksPerHub * linkSpread)
      .filter((_, position) => position % linkSpread === 0)
      .map(entry => entry.index);
    return { index: hubIndex, links: nearest };
  });
  return { points, hubs: result };
}

/** Labelled hubs: four domain areas and the four runtime-control classes. */
export const CONSTELLATION_HUBS: readonly { kind: PointKind; en: string; zh: string }[] = [
  { kind: "resource", en: "Clinical medicine", zh: "临床医学" },
  { kind: "orchestration", en: "Orchestration", zh: "执行编排" },
  { kind: "resource", en: "Genomics", zh: "基因组学" },
  { kind: "contextMemory", en: "Context and memory", zh: "上下文与记忆" },
  { kind: "resource", en: "Medical imaging", zh: "医学影像" },
  { kind: "permissions", en: "Permissions", zh: "权限控制" },
  { kind: "resource", en: "Literature", zh: "文献检索" },
  { kind: "evaluationFeedback", en: "Evaluation feedback", zh: "评估反馈" },
];
