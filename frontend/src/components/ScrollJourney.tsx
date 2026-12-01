import { useEffect, useRef, useState } from "react";
import { JOURNEY_FRAMES, journeyCopy } from "../lib/journey";
import { useWorkspace } from "../state/WorkspaceContext";

const frames = JOURNEY_FRAMES;

export function ScrollJourney({ language }: { language: "en" | "zh" }) {
  const { preferences } = useWorkspace();
  const [systemReduced, setSystemReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const copy = journeyCopy[language];
  const reduced = preferences.motion === "reduced" || (preferences.motion === "system" && systemReduced);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const imageBase = `${import.meta.env.BASE_URL}images/journey/`;
  const direction = useRef(1);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const move = (delta: number) => {
    setPaused(true);
    setStep(current => (current + delta + frames.length) % frames.length);
  };
  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setInterval(() => {
      if (step === frames.length - 1) direction.current = -1;
      if (step === 0) direction.current = 1;
      setStep(step + direction.current);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused, step, reduced]);

  return (
    <section className="journey" aria-labelledby="journey-title">
      <div className="journey-pin">
        <div className="journey-heading">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h2 id="journey-title">{copy.title}</h2>
          <p>{copy.hint}</p>
        </div>
        <div className="journey-stage" tabIndex={0}
          aria-label={copy.stageLabel}
          onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); } }}
          onPointerDown={event => { gesture.current = { x: event.clientX, y: event.clientY }; }}
          onPointerCancel={() => { gesture.current = null; }}
          onPointerUp={event => {
            const start = gesture.current;
            gesture.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y)) move(dx < 0 ? 1 : -1);
          }}>
          <div className="journey-track" style={{ transform: `translateX(-${step * 100}%)` }}>
          {frames.map((frame, index) => {
            return (
              <article
                className={`journey-frame ${index === step ? "is-active" : ""}`}
                key={frame.index}
                style={{ backgroundImage: `url(${imageBase}${frame.image})` }}
                aria-hidden={index !== step}
              >
                <div className="journey-frame-scrim" />
                <div className="journey-copy">
                  <span>{frame.index} / {frames.length.toString().padStart(2, "0")} · {frame[language].keyword}</span>
                  <h3>{frame[language].title}</h3>
                  <p>{frame[language].text}</p>
                </div>
              </article>
            );
          })}
          </div>
        </div>
        <div className="journey-controls">
          <div className="journey-playback">
            <button onClick={() => move(-1)} aria-label={copy.previous}>←</button>
            {!reduced && <button onClick={() => setPaused(!paused)}>{paused ? copy.play : copy.pause}</button>}
            <button onClick={() => move(1)} aria-label={copy.next}>→</button>
          </div>
          <div aria-label={copy.steps}>
            {frames.map((frame, index) => (
                <button key={frame.index} type="button" className={index === step ? "is-active" : ""} onClick={() => { setPaused(true); setStep(index); }} aria-label={`${copy.show} ${frame[language].title}`} aria-pressed={index === step}>
                <i />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
