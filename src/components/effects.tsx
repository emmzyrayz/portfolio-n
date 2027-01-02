"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";

const World = lazy(() => import("./world"));
type Mode = "lite" | "full";
type Device = Navigator & {
  deviceMemory?: number;
  connection?: EventTarget & { saveData?: boolean; effectiveType?: string; downlink?: number };
};
const key = "portfolio.effects";

function automatic(motion: MediaQueryList) {
  if (motion.matches) return "reduced";
  const { connection, deviceMemory, hardwareConcurrency } = navigator as Device;
  return connection?.saveData ||
    ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "") ||
    (connection?.downlink ?? Infinity) < 1.5 ||
    (deviceMemory ?? Infinity) <= 2 || hardwareConcurrency <= 2 ? "lite" : "full";
}

function readPreference() {
  try {
    const value = localStorage.getItem(key);
    if (value === "lite" || value === "full") return value;
  } catch { /* Storage can be disabled. */ }
  return null;
}

function ActiveScene() {
  const [scene, setScene] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    function update() {
      let best: HTMLElement | null = null;
      let visible = 0;
      if (!document.hidden) {
        for (const item of scenes) {
          const { top, bottom } = item.getBoundingClientRect();
          const height = Math.min(innerHeight, bottom) - Math.max(0, top);
          if (height > visible) { visible = height; best = item; }
        }
      }
      setScene(best);
    }
    const observer = new IntersectionObserver(update, {
      threshold: Array.from({length: 41}, (_, i) => i / 40),
    });
    scenes.forEach(scene => observer.observe(scene));
    const blocks = document.querySelectorAll(".scene .copy, .scene .visual, #projects .entry");
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        // Move away from the nearest edge so a transform cannot retrigger the threshold.
        const edge = entry.boundingClientRect.top < 0 ? "above" : "below";
        entry.target.setAttribute("data-reveal", entry.intersectionRatio >= .2 ? "in" : edge);
      }
    }, { threshold: .2 });
    blocks.forEach(block => reveal.observe(block));
    document.addEventListener("visibilitychange", update);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      reveal.disconnect();
      blocks.forEach(block => block.removeAttribute("data-reveal"));
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const slot = scene?.querySelector(".slot");
  return scene && slot ? createPortal(
    <Suspense fallback={null}><World scene={scene}/></Suspense>, slot
  ) : null;
}

export function Effects() {
  const [detected, setDetected] = useState<Mode | "reduced" | null>(null);
  const [override, setOverride] = useState<Mode | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const reduced = detected === "reduced";
  const mode = reduced ? "lite" : override ?? detected ?? "lite";

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const { connection } = navigator as Device;
    const check = () => setDetected(automatic(motion));
    const sync = () => setOverride(readPreference());
    sync();
    check();
    motion.addEventListener("change", check);
    connection?.addEventListener("change", check);
    window.addEventListener("storage", sync);
    return () => {
      motion.removeEventListener("change", check);
      connection?.removeEventListener("change", check);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function choose(next: Mode | null) {
    setOverride(next);
    setDismissed(false);
    try {
      if (next) localStorage.setItem(key, next);
      else localStorage.removeItem(key);
    } catch { /* The in-memory choice still works. */ }
  }
  const full = mode === "full";
  return <div className="effects" data-mode={mode}>
    {detected && <>
      {reduced ? <span>Reduced motion enabled</span> : <button type="button" onClick={() => choose(full ? "lite" : "full")}>
        {full ? "Full effects · Switch to lite" : "Lite mode · Enable full effects"}
      </button>}
      {override && <button type="button" onClick={() => choose(null)}>Use automatic mode</button>}
      {!full && !dismissed && <div className="pill">
        {reduced ? <span>Reduced motion · Static view</span> :
          <button type="button" onClick={() => choose("full")}>Data-saving mode · <b>Enable full effects</b></button>}
        <button type="button" aria-label="Dismiss data-saving notice" onClick={() => setDismissed(true)}>×</button>
      </div>}
      {full && <>
        <button type="button" className="pause" aria-label="Pause motion and use lite mode" onClick={() => choose("lite")}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M4 2h3v14H4zm7 0h3v14h-3z"/></svg>
        </button>
        <ActiveScene/>
      </>}
    </>}
  </div>;
}
