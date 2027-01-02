import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { worlds } from "./sprites";
import "./motion.css";

function Loop({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    video.src = src;
    video.play().catch(() => video.classList.remove("playing"));
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src]);
  return <video ref={ref} muted playsInline loop preload="none" aria-hidden="true"
    onPlaying={event => event.currentTarget.classList.add("playing")}
    onError={event => event.currentTarget.classList.remove("playing")}/>;
}

export default function World({scene}: {scene: HTMLElement}) {
  const {scene: name, video} = scene.dataset;
  const Sprites = worlds[name as keyof typeof worlds];
  useEffect(() => {
    const preview = scene.querySelector<HTMLElement>(".visual");
    if (!preview) return;
    const mouse = matchMedia("(min-width: 48rem) and (hover: hover) and (pointer: fine)");
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      preview.style.removeProperty("--tilt-x");
      preview.style.removeProperty("--tilt-y");
      preview.removeAttribute("data-tilt");
    };
    const angle = (fraction: number) => Math.max(-6, Math.min(6, 12 * fraction - 6));
    const track = (event: PointerEvent) => {
      if (!mouse.matches || event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = preview.getBoundingClientRect();
        preview.style.setProperty("--tilt-x", -angle((event.clientY - top) / height) + "deg");
        preview.style.setProperty("--tilt-y", angle((event.clientX - left) / width) + "deg");
        preview.setAttribute("data-tilt", "");
      });
    };
    mouse.addEventListener("change", reset);
    preview.addEventListener("pointermove", track);
    preview.addEventListener("pointerleave", reset);
    preview.addEventListener("pointercancel", reset);
    return () => {
      reset();
      mouse.removeEventListener("change", reset);
      preview.removeEventListener("pointermove", track);
      preview.removeEventListener("pointerleave", reset);
      preview.removeEventListener("pointercancel", reset);
    };
  }, [scene]);
  return <div className="world" aria-hidden="true" data-world={name}>
    <Sprites/>
    {video && createPortal(<Loop src={video}/>, scene)}
  </div>;
}
