"use client";

import { useState } from "react";
import type { OfflineCopy } from "@/lib/i18n/offline";
import styles from "./offline-coverage.module.css";

// An illustrative flat panel. Every band and its centreline share one path,
// so changing the pass also changes the uncovered area of the diagram.
const edge = "M20 0H182L195 10H266L279 0H442L462 20V225L442 245H20L0 225V20Z";
const centre = "M12 123H116C169 123 181 94 231 94S293 123 346 123H450";
const passes = [43, 83, 123, 163, 203];
const fasteners = [[17,17], [445,17], [445,228], [17,228], [13,122], [449,122]];
function CoverageDiagram({ corrected }: { corrected: boolean }) {
  const paths = passes.map(y => y === 123 && !corrected ? centre : "M12 " + y + "H450");
  const height = corrected ? 123 : 94;
  const tipX = 27 + .92 * 231 + .656 * height;
  const tipY = 163 - .265 * 231 + .50 * height;

  return <svg viewBox="0 0 640 314" aria-hidden="true" focusable="false" className={styles.diagram}>
    <defs>
      <pattern id="ol-grid" width="36" height="36" patternUnits="userSpaceOnUse">
        <path d="M36 0H0V36" fill="none" stroke="#f2ceb0" opacity=".09" />
        <circle r="1.2" fill="#b59a81" opacity=".3" />
      </pattern>
      <linearGradient id="ol-metal" x1="0" x2="1" y1=".15" y2=".65">
        <stop stopColor="#393836"/><stop offset=".55" stopColor="#1e1d1d"/><stop offset="1" stopColor="#4b4640"/>
      </linearGradient>
      <linearGradient id="ol-band" x1="22" x2="440" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8c5c39"/><stop offset=".5" stopColor="#e6ae76"/><stop offset="1" stopColor="#875635"/>
      </linearGradient>
      <linearGradient id="ol-cone" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fff3db" stopOpacity=".92"/><stop offset="1" stopColor="#e9b87e" stopOpacity=".08"/>
      </linearGradient>
      <clipPath id="ol-field"><rect x="29" y="23" width="404" height="200" rx="14"/></clipPath>
      <pattern id="ol-miss" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0L8 8" stroke="#fa9d71" strokeWidth="3"/>
      </pattern>
    </defs>
    <rect width="640" height="314" fill="url(#ol-grid)"/>
    <g fill="none" stroke="#e7bb96" strokeWidth="1" opacity=".38">
      <path d="M21 131v-11h11M608 22h11v11M619 263v12h-11M32 285H21v-11"/>
      <path d="M12 166L536 15M87 315L615 163M419 15L628 174M12 171L190 307" opacity=".42" />
    </g>
    <g transform="matrix(.92 -.265 .656 .5 27 163)">
      <path d={edge} transform="translate(-12 17)" fill="#101012" stroke="#826a56" strokeWidth="1.5"/>
      <path d="M0 225L20 245H442L462 225V20L450 37V242L430 262H8L-12 242Z" fill="#292524" stroke="#bd9c7c"/>
      <path d="M20 245L8 262M442 245L430 262M462 225L450 242" stroke="#ba9878"/>
      <path d={edge} fill="url(#ol-metal)" stroke="#d8c1a9" strokeWidth="1.6" />
      {fasteners.map(([x,y])=><circle key={x+"-"+y} cx={x} cy={y} r="5" fill="#0c0d0f" stroke="#b79e85"/>)}
      <rect x="24" y="18" width="414" height="210" rx="18" fill="#141518" stroke="#7f766d" />
      <g clipPath="url(#ol-field)">
        {paths.map((d,i) => <path key={i} d={d} fill="none" stroke="url(#ol-band)" strokeWidth="43" opacity={i===2?".68":".4"}/>)}
        {!corrected && <path d="M116 144C169 144 181 115 231 115S293 144 346 144Z" fill="url(#ol-miss)" />}
        {paths.map((d,i)=><g key={i}>
          <path d={d} fill="none" stroke={i===2?"#fff5df":"#e7bb96"} strokeWidth={i===2?2.4:1.5} strokeDasharray={i===2?undefined:"8 4"}/>
          {[51,116,231,346,411].map(x => <circle key={x} cx={x} cy={i===2 && x===231 ? height : passes[i]} r={i===2 ? 4.5 : 3} fill="#30241b" stroke="#ffebca" strokeWidth="1.8" />)}
        </g>)}
      </g>
      <rect x="29" y="23" width="404" height="200" rx="14" fill="none" stroke="#d1ae8d" />
      <ellipse cx="231" cy={height} rx="12" ry="21.5" fill="#ffdfab" fillOpacity=".27" stroke="#ffebcf"/>
    </g>
    <g transform={"translate(" + tipX + " " + tipY + ")"} stroke="#eed1af" strokeLinejoin="round">
      <path d="M-2 -50L-16 -10Q-6 8 16 10L2 -50Z" fill="url(#ol-cone)" strokeOpacity=".5"/>
      <path d="M0 -45V0M-2 -45L-10 -7M2 -45L10 7" strokeDasharray="1 4" opacity=".85"/>
      <path d="M-8 -69V-61L-4 -56V-50H4V-56L8 -61V-69M-3 -50H3V-47H-3Z" fill="#423328" />
      <path d="M-14 -100H14V-72L9 -65H-9L-14 -72ZM-8 -99V-73M9 -99V-73M-14 -73H14" fill="#272425"/>
      <ellipse cy="-100" rx="14" ry="5" fill="#433d36"/>
      <path d="M-7 -101V-116L5 -122H32V-110H8V-101Z" fill="#1f1e20"/>
      <path d="M30 -126H63V-106H30ZM39 -126V-106M55 -126V-106M31 -121H62M31 -111H62" fill="#282629"/>
    </g>
  </svg>;
}

export function OfflineCoverage({ copy }: { copy: OfflineCopy }) {
  const [corrected, setCorrected] = useState(false);
  return <figure className={styles.example}>
    <CoverageDiagram corrected={corrected} />
    <figcaption className={styles.caption}>
      <span className={styles.label}>{copy.example}</span>
      <p aria-live="polite">{corrected ? copy.covered : copy.gap}</p>
      <div className={styles.switcher} role="group" aria-label={copy.example}>
        {[copy.before, copy.after].map((label, i) =>
          <button key={label} type="button" aria-pressed={corrected === (i===1)}
            onClick={() => setCorrected(i===1)}>{label}</button>)}
      </div>
    </figcaption>
  </figure>;
}
