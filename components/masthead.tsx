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

const photos = ["tulips", "garden", "puppy", "mountain", "cherries", "print"] as const;

function FloatingGallery() {
  return <div className={`floating-gallery ${styles.gallery}`} aria-hidden="true">
    {photos.map(photo => <span key={photo} className={`floating-photo ${styles.photo} ${styles[photo]}`}/>)}
  </div>;
}

export default function Masthead({ title, subtitle, home = false }: { title?: string; subtitle?: string; home?: boolean }) {
  return <header className={`masthead ${home ? "masthead-home" : "masthead-inner"}`}>
    {home && <>
      <div className={styles.sky} aria-hidden="true"/>
      <FloatingGallery/>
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
