import { useEffect, useRef } from "react";
import { CONSTELLATION_HUBS, arcBetween, buildConstellation, cycle, project, rotate, type PointKind } from "../lib/constellation";
import { useUiLanguage } from "../state/useUiLanguage";

const POINT_COUNT = 1800;
const LINKS_PER_HUB = 9;
const ARC_STEPS = 36;
const ARC_LIFT = 0.14;
const CAMERA_DISTANCE = 3.2;
const SPIN_SPEED = 0.00011; // radians per millisecond
const BASE_PITCH = -0.32;
const POINTER_YAW = 0.5;
const POINTER_PITCH = 0.28;
const MAX_PIXEL_RATIO = 2;
const LABEL_GAP = 12;

const CONTROL_COLORS: Record<Exclude<PointKind, "resource">, string> = {
  orchestration: "154,116,242",
  contextMemory: "34,169,159",
  permissions: "227,146,54",
  evaluationFeedback: "223,95,134",
};
const CAPABILITY_COLOR = "79,142,247";

const CONSTELLATION = buildConstellation({ count: POINT_COUNT, hubs: CONSTELLATION_HUBS.length, linksPerHub: LINKS_PER_HUB });
/** Relations between hubs: a ring through all of them plus a few chords across the sphere. */
const HUB_ARCS = CONSTELLATION.hubs.flatMap((hub, position, hubs) => {
  const partners = [(position + 1) % hubs.length, ...(position % 2 === 0 ? [(position + 3) % hubs.length] : [])];
  return partners.map(partner => ({ from: position, to: partner, points: arcBetween(CONSTELLATION.points[hub.index], CONSTELLATION.points[hubs[partner].index], ARC_STEPS, ARC_LIFT) }));
});

interface Palette { resource: string; label: string; glow: string }
const PALETTES: Record<"dark" | "light", Palette> = {
  dark: { resource: "205,224,218", label: "226,234,231", glow: "64,132,112" },
  light: { resource: "31,69,55", label: "30,36,34", glow: "122,178,158" },
};

const colorOf = (kind: PointKind, palette: Palette) => (kind === "resource" ? palette.resource : CONTROL_COLORS[kind]);
const hubColorOf = (kind: PointKind) => (kind === "resource" ? CAPABILITY_COLOR : CONTROL_COLORS[kind]);

function prefersReducedMotion(): boolean {
  const setting = document.documentElement.dataset.motion;
  if (setting === "reduced") return true;
  if (setting === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface Frame { context: CanvasRenderingContext2D; size: number; ratio: number; yaw: number; pitch: number; time: number; labels: readonly string[]; fontFamily: string }

function drawFrame({ context, size, ratio, yaw, pitch, time, labels, fontFamily }: Frame) {
  const palette = PALETTES[document.documentElement.dataset.theme === "light" ? "light" : "dark"];
  const pixels = size * ratio;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, pixels, pixels);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const halo = context.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size * 0.5);
  halo.addColorStop(0, `rgba(${palette.glow},0.20)`);
  halo.addColorStop(1, `rgba(${palette.glow},0)`);
  context.fillStyle = halo;
  context.fillRect(0, 0, size, size);

  const projected = CONSTELLATION.points.map(point => project(rotate(point, yaw, pitch), size, CAMERA_DISTANCE));

  // Floating arcs between hubs, each with a light travelling along it.
  context.lineWidth = 1;
  HUB_ARCS.forEach((arc, arcPosition) => {
    const color = hubColorOf(CONSTELLATION_HUBS[arc.from].kind);
    const path = arc.points.map(point => project(rotate(point, yaw, pitch), size, CAMERA_DISTANCE));
    for (let step = 1; step < path.length; step += 1) {
      const depth = (path[step - 1].depth + path[step].depth) / 2;
      context.strokeStyle = `rgba(${color},${0.05 + depth * 0.5})`;
      context.beginPath();
      context.moveTo(path[step - 1].x, path[step - 1].y);
      context.lineTo(path[step].x, path[step].y);
      context.stroke();
    }
    const head = path[Math.min(ARC_STEPS, Math.floor(cycle(time / 4200 + arcPosition * 0.17) * ARC_STEPS))];
    const light = context.createRadialGradient(head.x, head.y, 0, head.x, head.y, 6 * head.scale);
    light.addColorStop(0, `rgba(${color},${0.3 + head.depth * 0.7})`);
    light.addColorStop(1, `rgba(${color},0)`);
    context.fillStyle = light;
    context.beginPath();
    context.arc(head.x, head.y, 6 * head.scale, 0, Math.PI * 2);
    context.fill();
  });

  // Links from each hub, with a pulse travelling outwards.
  context.lineWidth = 0.7;
  CONSTELLATION.hubs.forEach((hub, hubPosition) => {
    const from = projected[hub.index];
    const color = hubColorOf(CONSTELLATION_HUBS[hubPosition].kind);
    hub.links.forEach((linkIndex, linkPosition) => {
      const to = projected[linkIndex];
      const depth = (from.depth + to.depth) / 2;
      context.strokeStyle = `rgba(${color},${0.08 + depth * 0.42})`;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
      const progress = cycle(time / 2600 + linkPosition / LINKS_PER_HUB + hubPosition * 0.13);
      context.fillStyle = `rgba(${color},${0.25 + depth * 0.7})`;
      context.beginPath();
      context.arc(from.x + (to.x - from.x) * progress, from.y + (to.y - from.y) * progress, 1.4 * from.scale, 0, Math.PI * 2);
      context.fill();
    });
  });

  // Dot sizes are tuned for a 600px canvas; shrink them on small screens.
  const unit = Math.min(1, Math.max(0.65, size / 600));
  CONSTELLATION.points.forEach((point, index) => {
    const spot = projected[index];
    const isControl = point.kind !== "resource";
    const alpha = (isControl ? 0.25 : 0.1) + spot.depth * (isControl ? 0.75 : 0.7);
    context.fillStyle = `rgba(${colorOf(point.kind, palette)},${alpha})`;
    context.beginPath();
    context.arc(spot.x, spot.y, point.size * spot.scale * unit * (isControl ? 1.25 : 1), 0, Math.PI * 2);
    context.fill();
  });

  context.font = `500 ${size < 420 ? 11 : 13}px ${fontFamily}`;
  context.textBaseline = "middle";
  CONSTELLATION.hubs.forEach((hub, hubPosition) => {
    const spot = projected[hub.index];
    const color = hubColorOf(CONSTELLATION_HUBS[hubPosition].kind);
    const glow = context.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, 16 * spot.scale);
    glow.addColorStop(0, `rgba(${color},${0.35 + spot.depth * 0.6})`);
    glow.addColorStop(1, `rgba(${color},0)`);
    context.fillStyle = glow;
    context.beginPath();
    context.arc(spot.x, spot.y, 16 * spot.scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = `rgba(${color},${0.5 + spot.depth * 0.5})`;
    context.beginPath();
    context.arc(spot.x, spot.y, 3.2 * spot.scale, 0, Math.PI * 2);
    context.fill();
    if (spot.depth < 0.45) return;
    const label = labels[hubPosition];
    const room = context.measureText(label).width + LABEL_GAP + 4;
    // Put the label on the outer side, unless it would run off the canvas.
    const onRight = spot.x >= size / 2 ? spot.x + room <= size : spot.x - room < 0;
    context.textAlign = onRight ? "left" : "right";
    context.fillStyle = `rgba(${palette.label},${Math.min(1, (spot.depth - 0.45) * 3)})`;
    context.fillText(label, spot.x + (onRight ? LABEL_GAP : -LABEL_GAP), spot.y);
  });
}

/** Hero animation: components on a turning sphere, with labelled hubs linked to nearby components. */
export function ComponentConstellation() {
  const { locale } = useUiLanguage();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<readonly string[]>([]);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    labelsRef.current = CONSTELLATION_HUBS.map(hub => hub[locale]);
    redrawRef.current();
  }, [locale]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!wrapper || !canvas || !context) return;

    let size = 0;
    let ratio = 1;
    let frameId = 0;
    let isVisible = true;
    const fontFamily = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    let startedAt = performance.now();
    let elapsed = 0;
    const pointer = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };

    const render = (time: number) => {
      tilt.x += (pointer.x - tilt.x) * 0.05;
      tilt.y += (pointer.y - tilt.y) * 0.05;
      drawFrame({ context, size, ratio, yaw: time * SPIN_SPEED + tilt.x * POINTER_YAW, pitch: BASE_PITCH + tilt.y * POINTER_PITCH, time, labels: labelsRef.current, fontFamily });
    };
    const loop = (now: number) => {
      elapsed = Math.max(0, now - startedAt);
      render(elapsed);
      frameId = requestAnimationFrame(loop);
    };
    const stop = () => { cancelAnimationFrame(frameId); frameId = 0; };
    const start = () => {
      if (frameId || !isVisible || document.hidden || prefersReducedMotion()) { render(elapsed); return; }
      startedAt = performance.now() - elapsed;
      frameId = requestAnimationFrame(loop);
    };
    const restart = () => { stop(); start(); };
    redrawRef.current = () => { if (!frameId) render(elapsed); };

    const resize = () => {
      size = Math.max(1, Math.round(wrapper.clientWidth));
      ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      canvas.width = size * ratio;
      canvas.height = size * ratio;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      if (!frameId) render(elapsed);
    };
    const onPointerMove = (event: PointerEvent) => {
      const box = wrapper.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      pointer.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    };
    const onPointerLeave = () => { pointer.x = 0; pointer.y = 0; };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);
    const visibilityObserver = new IntersectionObserver(entries => {
      isVisible = entries.some(entry => entry.isIntersecting);
      if (isVisible) start(); else stop();
    });
    visibilityObserver.observe(wrapper);
    const settingsObserver = new MutationObserver(restart);
    settingsObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    wrapper.addEventListener("pointermove", onPointerMove);
    wrapper.addEventListener("pointerleave", onPointerLeave);

    resize();
    start();
    return () => {
      stop();
      redrawRef.current = () => {};
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      settingsObserver.disconnect();
      motionQuery.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
      wrapper.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return <div ref={wrapperRef} className="component-constellation" aria-hidden="true">
    <canvas ref={canvasRef}/>
  </div>;
}
