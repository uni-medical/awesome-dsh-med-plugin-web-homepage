import type { QualityAxis } from "../lib/components";
import { RADAR_MAX, radarPoint, radarPolygon } from "../lib/radar";

// Wider than tall, so side labels such as "Interface consistency" stay inside the box.
const WIDTH = 340;
const HEIGHT = 250;
const CENTER = { x: WIDTH / 2, y: HEIGHT / 2 + 6 };
const RADIUS = 72;
const LABEL_CHARS = 14;
const LINE_HEIGHT_EM = 1.15;
const LABEL_GAP = 12;

/** Label lines broken at spaces (never inside a word), with the score on the last line. */
export function labelLines(label: string, score: string): string[] {
  const words = `${label} ${score}`.split(/\s+/).filter(Boolean);
  return words.reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    return last !== undefined && `${last} ${word}`.length <= LABEL_CHARS
      ? [...lines.slice(0, -1), `${last} ${word}`]
      : [...lines, word];
  }, []);
}

export function QualityRadar({ axes, notReviewed }: { axes: QualityAxis[]; notReviewed: string }) {
  if (!axes.length) return null;
  const rings = Array.from({ length: RADAR_MAX }, (_, index) => index + 1);
  const scores = axes.map(axis => axis.score);
  const summary = axes.map(axis => `${axis.label} ${axis.score ?? notReviewed}`).join("，");
  return <svg className="quality-radar" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary}>
    {rings.map(ring => <polygon key={ring} className="radar-ring" points={radarPolygon(axes.map(() => ring), RADIUS, CENTER)}/>)}
    {axes.map((axis, index) => {
      const end = radarPoint(index, axes.length, RADAR_MAX, RADIUS, CENTER);
      return <line key={axis.key} className="radar-axis" x1={CENTER.x} y1={CENTER.y} x2={end.x} y2={end.y}/>;
    })}
    <polygon className="radar-shape" points={radarPolygon(scores, RADIUS, CENTER)}/>
    {axes.map((axis, index) => {
      const label = radarPoint(index, axes.length, RADAR_MAX, RADIUS + LABEL_GAP, CENTER);
      const anchor = Math.abs(label.x - CENTER.x) < 8 ? "middle" : label.x > CENTER.x ? "start" : "end";
      const lines = labelLines(axis.label, String(axis.score ?? notReviewed));
      const isTop = label.y < CENTER.y - RADIUS + 1;
      // Top labels grow upwards from the point; the others are centred on it.
      const firstDy = isTop ? -(lines.length - 1) * LINE_HEIGHT_EM : -((lines.length - 1) / 2) * LINE_HEIGHT_EM;
      return <text key={axis.key} className={`radar-label${axis.score === null ? " is-missing" : ""}`} x={label.x} y={label.y} textAnchor={anchor} dominantBaseline="middle">
        {lines.map((line, lineIndex) => <tspan key={line} x={label.x} dy={`${lineIndex === 0 ? firstDy : LINE_HEIGHT_EM}em`}>{line}</tspan>)}
      </text>;
    })}
  </svg>;
}
