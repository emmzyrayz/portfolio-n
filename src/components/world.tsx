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
  return <div className="world" aria-hidden="true" data-world={name}>
    <Sprites/>
    {video && createPortal(<Loop src={video}/>, scene)}
  </div>;
}
