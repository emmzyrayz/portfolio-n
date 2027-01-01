import type { ReactNode } from "react";
import type { Slug } from "@/data/portfolio";

type Motion = "drift" | "pulse" | "orbit" | "rise" | "walk" | "packet";
type SpriteProps = {
  at: [number, number, number]; depth?: 1 | 2 | 3; motion?: Motion;
  delay?: number; box?: string; children: ReactNode;
};

function Sprite({at: [x,y,w], depth = 2, motion = "drift", delay = 0, box = "0 0 48 48", children}: SpriteProps) {
  return <svg className={"sprite "+motion} data-depth={depth} viewBox={box}
    style={{left: x+"%", top: y+"%", width: w+"%", zIndex: depth, animationDelay: -delay+"s"}}
    fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    {children}
  </svg>;
}

function Swap({frames}: {frames: string[]}) {
  return frames.map(d => <path key={d} d={d} className="frame"/>);
}

function Label({text}: {text:string}) {
  return <text x="24" y="35" textAnchor="middle" fontFamily="monospace" fontSize={text.length > 1 ? 24 : 34} stroke="none" fill="currentColor">{text}</text>;
}

function Study() {
  return <>
    <Sprite at={[5,3,11]} depth={3}>
      <path d="M3 13q11-3 21 3 10-6 21-3v25q-11-3-21 3-10-6-21-3ZM24 16v25"/>
      <Swap frames={["M24 16Q31 8 41 7v25q-10 1-17 9Z","M24 16 29 3v26l-5 12Z","M24 16Q17 8 7 7v25q10 1 17 9Z"]}/>
    </Sprite>
    <Sprite at={[27,-3,6]} depth={1} delay={1}><Label text="∫"/></Sprite>
    <Sprite at={[70,-3,6]} delay={3}><Label text="Σ"/></Sprite>
    <Sprite at={[93,59,7]} depth={3} delay={4}><Label text="π"/></Sprite>
    <Sprite at={[16,85,6]} delay={2}><Label text="Δ"/></Sprite>
    <Sprite at={[84,87,10]} delay={2.7}>
      <path d="m2 18 22-10 22 10-22 10ZM11 23v10q13 9 26 0V23m8-5v15"/>
    </Sprite>
    <Sprite at={[45,91,7]} box="0 0 40 64" motion="walk" depth={1} delay={4}>
      <circle cx="20" cy="9" r="6" fill="currentColor"/>
      <path fill="currentColor" d="M13 17q9-5 12 1l-1 21H11Zm-4 3-2 14H3l2-13Z"/>
      <path strokeWidth="3" d="m18 20 5 10h11m-7-9h9m-9 4h9"/>
      <g strokeWidth="4"><Swap frames={["M14 39 9 50 3 58h5m13-19 6 10 5 10h4","M15 39l5 11-8 4m10-15-2 20h5","M21 39l-7 12-8 7h5m4-19 11 9 3 10h5"]}/></g>
    </Sprite>
  </>;
}

function Milestones() {
  return <>
    <Sprite at={[0,4,100]} box="0 0 600 410" motion="pulse" depth={1}>
      <path d="M12 333 88 239 56 133 169 48 445 350 552 270 506 159 584 59M56 133l103 62-71 44m418-80 46-95 32-5" />
      {[[12,333],[88,239],[56,133],[169,48],[445,350],[552,270],[506,159],[584,59],[159,195],[552,64]].map(([x,y]) =>
        <circle key={x+"-"+y} cx={x} cy={y} r="6" fill="currentColor"/>)}
    </Sprite>
    <Sprite at={[4,12,12]} depth={3}>
      <path d="m2 39 14-23 6 10 8-15 16 28ZM30 11V2l11 4-11 3M11 24l5 3 4-4"/>
    </Sprite>
    <Sprite at={[84,73,10]} delay={3}>
      <circle cx="24" cy="18" r="14"/><path d="M15 29 9 45l9-3 4 4 2-13 4 13 4-4 8 3-7-16"/>
      <Swap frames={["m17 18 5 5 9-10","m16 18 6 6 10-11","m17 18 5 5 10-10"]}/>
    </Sprite>
    {[12,78,95].map((x,i)=><Sprite key={x} at={[x,i===1?17:56,6]} motion="rise" delay={i*1.4}>
      <path d="M24 43V6M10 20 24 6l14 14m-28 9 14-14 14 14"/>
    </Sprite>)}
  </>;
}

function Solar() {
  return <>
    <Sprite at={[3,-12,89]} box="0 0 480 480" depth={1} motion="orbit">
      <circle cx="240" cy="240" r="224" strokeDasharray="250 40 90 100"/>
      <path d="M240 31a209 209 0 0 1 209 209M240 449A209 209 0 0 1 31 240"/>
      <circle cx="240" cy="16" r="7" fill="currentColor"/>
    </Sprite>
    <Sprite at={[81,4,14]} motion="pulse" depth={3}>
      <circle cx="24" cy="24" r="9"/>
      {Array.from({length:12},(_,i)=><path key={i} transform={"rotate("+i*30+" 24 24)"} d="M24 3v6"/>)}
    </Sprite>
    <Sprite at={[12,5,10]} delay={1}>
      <circle cx="24" cy="34" r="2" fill="currentColor"/>
      <path d="M17 27q7-7 14 0"/>
      <Swap frames={["M12 22q12-12 24 0","M12 22q12-12 24 0M7 17q17-17 34 0","M12 22q12-12 24 0M7 17q17-17 34 0M2 12q22-22 44 0"]}/>
    </Sprite>
    <Sprite at={[4,70,9]} delay={2}><path d="M4 10h40v25H4ZM15 42h18m-9-7v7M18 17l-6 6 6 5m12-11 6 6-6 5"/></Sprite>
    <Sprite at={[87,56,8]} delay={4}><path d="M30 3 9 27h13l-4 18 21-26H26Z"/></Sprite>
    <Sprite at={[40,84,10]} depth={1}><Label text="&lt;/&gt;"/></Sprite>
  </>;
}

function Bridge() {
  return <>
    <Sprite at={[1,18,98]} box="0 0 600 400" motion="pulse" depth={1}>
      <path d="M10 306H590M50 360V65m0 160Q300-145 550 225M50 225v81m500-81v81"/>
      {Array.from({length:27},(_,i)=><path key={i} d={"M"+(30+i*20)+" 306v"+(i%5?6:15)}/>)}
      {[50,150,250,350,450,550].map(x=><circle key={x} cx={x} cy="306" r="5" fill="currentColor"/>)}
    </Sprite>
    {[0,2,4].map(delay => <Sprite key={delay} at={[8,82.8,4]} motion="packet" depth={3} delay={delay}>
      <rect x="10" y="10" width="28" height="28" rx="5" fill="currentColor"/>
    </Sprite>)}
    <Sprite at={[10,3,12]}><Label text="{}"/></Sprite>
    <Sprite at={[79,4,13]} delay={1.7}><Label text="&lt;/&gt;"/></Sprite>
    <Sprite at={[69,89,9]} delay={2}>
      <path d="m5 11 12 12L5 35" strokeWidth="3"/>
      <Swap frames={["M23 35h5","M23 35h12","M23 35h20"]}/>
    </Sprite>
  </>;
}

export const worlds: Record<Slug, React.ComponentType> = {
  uniarchive: Study, diuscadi: Milestones, "tas-hub": Solar, techbridge: Bridge
};
