import { site } from "../data/site";
import styles from "./masthead.module.css";

// Two identical 1440-unit segments with horizontal tangents give each wave a seamless loop.
const waves = [
  { name: "distant", y: 39, curve: "c135 0 205 -30 345 -30 s260 44 406 44 s180 -33 350 -33 s243 19 339 19" },
  { name: "middle", y: 44, curve: "c190 0 220 27 393 27 s285 -52 460 -52 s380 25 587 25" },
  { name: "near", y: 68, curve: "c217 0 274 -32 478 -32 s310 44 532 44 s260 -12 430 -12" },
] as const;

function Ocean() {
  return <div className={`masthead-home-waves ${styles.waves}`} aria-hidden="true">
    {waves.map(({ name, y, curve }) => {
      const line = `M0 ${y} ${curve} ${curve}`;
      return <svg key={name} className={`${styles.waveTrack} ${styles[name]}`} viewBox="0 0 2880 100" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={`water-${name}`} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor"/>
            <stop offset="1" stopColor="var(--bg)"/>
          </linearGradient>
        </defs>
        <path d={`${line} V110 H0 Z`} fill={`url(#water-${name})`}/>
        <path className={styles.crest} d={line} vectorEffect="non-scaling-stroke"/>
      </svg>;
    })}
  </div>;
}

function PaperPlane() {
  return <svg className={styles.flight} aria-hidden="true" viewBox="0 0 340 166" fill="none">
    <path className={styles.trail} d="M3 151C73 119 119 136 141 110C160 87 129 69 119 96C102 146 213 115 257 55"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 7"/>
    <g className={styles.plane}>
      <path d="M230 32 329 6 264 47Z" fill="url(#wing)"/>
      <path d="m264 47 65-41-59 49-3 22Z" fill="#6da6ea"/>
      <path d="m267 77 3-22 18 9Z" fill="#4983d2"/>
      <path d="M270 55 329 6 304 75Z" fill="url(#wing)"/>
      <path d="m230 32 99-26-25 69" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round"/>
    </g>
    <defs>
      <linearGradient id="wing" x1="292" y1="16" x2="308" y2="73" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff"/><stop offset="1" stopColor="#b6d7ff"/>
      </linearGradient>
    </defs>
  </svg>;
}

export default function Masthead({ title, subtitle, home = false }: { title?: string; subtitle?: string; home?: boolean }) {
  return <header className={`masthead ${home ? "masthead-home" : "masthead-inner"}`}>
    {home && <>
      <div className={styles.sky} aria-hidden="true"/>
      <svg className={styles.gulls} aria-hidden="true" viewBox="0 0 210 100" fill="currentColor">
        <path d="M1 43q18-5 28 6 6-13 27-15-19 5-26 22Q18 43 1 43Z"/>
        <path d="M67 13q9-1 18 4 6-10 20-10-13 3-19 15-8-7-19-9Z"/>
        <path d="M106 73q21-4 35 10 19-19 46-13-28-1-46 20-12-14-35-17Z"/>
      </svg>
      <PaperPlane/>
      <Ocean/>
    </>}
    <div className="masthead-copy">
      {home ? <>
        <p className="masthead-eyebrow">PAPERS, THOUGHTS &amp; A LITTLE CURIOSITY</p>
        <h1>{site.name}</h1>
        <p className="masthead-tagline">{site.tagline}</p>
      </> : <><h1>{title}</h1><p className="masthead-subtitle">{subtitle}</p></>}
    </div>
  </header>;
}
