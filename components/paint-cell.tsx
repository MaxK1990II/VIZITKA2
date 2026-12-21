import styles from "./paint-cell.module.css";

const steel = "#d6d4ca";
const shadow = "#111318";
const edge = "#f6d2b5";
const opening = "M202 222 203 188 237 125Q241 116 251 115L323 103Q331 102 331 111L337 238Q338 245 331 246L271 257Q265 258 263 251 248 219 210 228Q202 230 202 222Z";

function DraftingPlane() {
  return (
    <>
      <defs>
        <pattern id="pc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24V0H24" stroke="#d0c3b4" opacity=".15" strokeWidth=".65" />
        </pattern>
        <clipPath id="pc-door">
          <path d={opening} />
        </clipPath>
        <linearGradient id="pc-rail-fade">
          <stop offset=".32" stopColor="#101114" />
          <stop offset="1" stopColor="#101114" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pc-shell" x2=".35" y2="1">
          <stop stopColor="#434548" />
          <stop offset=".5" stopColor="#292c30" />
          <stop offset="1" stopColor="#181b21" />
        </linearGradient>
        <linearGradient id="pc-arm" x2=".3" y2="1">
          <stop stopColor="#6c4d35" />
          <stop offset=".46" stopColor="#39291e" />
          <stop offset="1" stopColor="#241d1b" />
        </linearGradient>
        <linearGradient id="pc-spray" x1="1" x2="0">
          <stop stopColor="#fff8ec" stopOpacity=".96" />
          <stop offset=".35" stopColor="#ffc687" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffab5e" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pc-light">
          <stop stopColor="#ffad5c" stopOpacity=".3" />
          <stop offset="1" stopColor="#ffa755" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pc-fade">
          <stop offset=".62" stopColor="#101114" stopOpacity="0" />
          <stop offset="1" stopColor="#101114" />
        </radialGradient>
      </defs>
      <g stroke="none">
        <path fill="#101114" d="M0 0h620v380H0z" />
        <path fill="url(#pc-grid)" d="M0 0h620v380H0z" />
        <path fill="url(#pc-fade)" d="M0 0h620v380H0z" />
      </g>
      <g strokeWidth=".75" opacity=".34">
        <path d="M28 87H590M28 178H600M66 326H592M157 43V343M364 37V319M520 27V347" strokeDasharray="7 4 1 4" />
        <path d="M410 45A197 197 0 0 0 289 283M586 65A177 177 0 0 0 316 220" strokeDasharray="3 6" />
        <path d="M32 130 290 31M46 372 435 310M391 312 545 371M38 266l250 95" />
      </g>
      <path strokeWidth=".9" opacity=".72" d="M361 29h6m-3-3v6M74 87h8m-4-4v8M585 178h8m-4-4v8M150 340h14m-7-7v14M369 326h10m-5-5v10" />
    </>
  );
}

// The carrier tracks run parallel to the sill. The floor grid sits below them.
function Conveyor() {
  return (
    <g stroke="#a09d94" strokeWidth=".88">
      <g transform="matrix(1 -.16 0 1 0 344)">
        <path d="M26-72H352L463 0H26" stroke="none" fill={shadow} />
        <path d="M24-67H337M24-77H337L346-71H24" />
        <g strokeWidth="1.1">
          {Array.from({ length: 17 }, (_, i) => {
            const x = 36 + i * 26;
            const end = Math.max(28, x - 116);
            const top = Math.round(.62 * (end - x));
            return <path key={i} d={`M${x} 0L${end} ${top}m5 0L${x + 5} 0`} opacity=".48" />;
          })}
        </g>
        <path d="M25 9H458V-2L445-10H20" fill={shadow} />
        <path d="M20-2H458M25 6H458M21-6H448" />
        <path d="M36 2H445" strokeDasharray="1 12" strokeWidth="2" />
        <path d="M69 10v9m6-9v8M300 10v9m6-9v8" />
        <path d="M79-16H422L395-33H54Z" fill="#28292b" />
        <path d="M79-16v6h343v-6M55-33v6l24 17M94-19H408M79-27H384" fill={shadow} />
        <path d="M132-18v-26h28v26zm194 0v-29h27v29z" fill={shadow} />
        <path d="M141-23v-17m4 0v17m190 0v-19m4 0v19" />
      </g>
      <path d="M0 253H64V374H0Z" fill="url(#pc-rail-fade)" stroke="none" />
    </g>
  );
}

// Oblique projection of an untrimmed body shell, with both wheel arches and
// the far door frame visible through the unglazed openings.
function BodyShell() {
  return (
    <g stroke={steel} strokeWidth="1.25">
      <g stroke="#77797d" strokeWidth=".95" fill={shadow}>
        <path d="M34 246 151 293 370 258 252 215 248 49 125 65 72 136 37 174Z" />
        <path d="M69 132 117 66 245 49 351 89 245 106 191 177Z" fill="#202328" />
        <path d="M73 146 79 134 193 178 182 191ZM97 135l28-47 6-4 66-10q8-1 8 8l2 86-75 14-33-13z" />
        <path d="M111 140l1-10 20-39 67-11 2 77M222 69l3 93m8-94 3 91M225 81l12-2"/>
        <path d="m241 196 1-126 100 39 4 118z" fill="#232428" />
        <path d="m251 131-1-48 79 29 1 47zM256 126l-1-34 69 25 1 34zM251 144l85 31m-80-23v32l73 28v-33m-79-20 82 30M262 199v-27m58 50v-28" />
        <path d="m149 269 218-36-115-43-89 12z" fill="#1d2025" />
        <path d="m206 224 52-8 65 24m-105-12 41-7 55 21m-85-9 31-5 44 16m-56-7 12-2 32 12M227 207l95 36m-3-29-41 6" />
        <path d="M171 285q0-52 39-52 44-2 44 42l-28-11-40-4-8 23Z" fill="#24272b" />
        <path d="M205 280q6-40 31-36M205 257l34 13M251 272l-12-28" />
      </g>

      {/* Roof and windscreen reveal. */}
      <path d="M105 76Q113 58 131 55L242 38Q254 36 266 42L355 75Q361 77 364 84L247 105Q232 106 226 120Z" fill="url(#pc-shell)" />
      <g strokeWidth=".9" strokeOpacity=".76">
        <path d="m112 78q6-14 24-17l107-16q9-2 17 1l87 33" />
        <path d="m125 61 115 44m-123-38 113 43m-110-47 114 43m-99-47 70 26 20 12 17 5" />
        {[0, 1, 2, 3].map(i => (
          <path key={i} transform={`translate(${i * 23} ${i * -3.6})`} d="M156 62l8-1 80 30-9 2z" />
        ))}
      </g>
      <path fill="url(#pc-shell)" fillRule="evenodd" d="M70 136 103 75Q109 62 121 60L239 104Q229 108 224 120L192 181ZM83 132 110 82Q113 76 121 78L214 114Q220 116 216 123L191 169Q189 173 183 170L86 135Q83 134 83 132Z" />
      <path d="M89 135 115 87Q117 82 124 84l91 35M78 135l30-57q5-7 13-5l96 37M91 141l82 31" strokeWidth=".8" opacity=".68" />

      {/* Front valance with apertures for the grille and headlamps. */}
      <path d="M33 182Q33 159 49 147L71 134 195 179 164 202Q155 208 153 226Z" fill="url(#pc-shell)" />
      <path d="m43 177 10-18 14-10 103 39-9 8-12 20zm4 1 9-15 14-9 95 36M55 154l108 41" strokeWidth=".95" />
      <g transform="matrix(1 .38 0 1 34 181)">
        <path d="M0 0H120V67H4Q0 65 0 61Z" fill="#282b2f" />
        <path d="M2 4H118M4 51H114M4 61H114" opacity=".8" strokeWidth=".84" />
        <path d="M27 10H91L86 45H33ZM4 8H20L25 27H4ZM99 9H114V28H94Z" fill="#111317" />
        <path d="M31 14H86L82 40H36ZM7 13H17L20 23H7ZM101 13H110V23H98Z" strokeWidth=".8" opacity=".75" />
        <path d="M58 15V40M43 16l1 23m28-23-1 23M11 32V46H26V33ZM96 34V46H110V34Z" opacity=".6" />
        <path d="M14 56H107" strokeDasharray="1 9" strokeWidth="2.2" />
      </g>

      {/* Near side. The subpath cuts the entire doorway out of the front panel. */}
      <path fill="url(#pc-shell)" fillRule="evenodd" strokeWidth="1.55" d={"M153 293V226Q153 209 166 198L191 178 224 118Q231 104 245 102L354 83Q363 82 365 90L373 258 254 278Q253 237 215 241 181 243 174 290Z" + opening} />
      <g strokeWidth=".95">
        <path d="M197 225 198 187 233 122Q238 112 250 110L327 98Q335 96 336 107L342 240Q343 249 333 251L269 262Q264 263 260 257 248 223 208 233Q197 236 197 225Z" />
        <path d="M207 223 208 190 242 127Q245 121 253 120L326 108M207 193l55-10M214 211l40-6M330 110l-6 4 6 124-64 12" opacity=".65" />
        <path d="M159 285V225Q160 213 172 206L196 190M163 234l30-5M162 230l30-5M166 280Q174 242 202 238M265 268l103-17-7-156-7 1 7 144-13 2-7-141M345 133l13-2m-12 15 13-2M347 166l12-2m-11 6 12-2M343 213l17-3" />
        <path d="M174 290l-20-8M255 278l-15-6m-64-6-20-8M269 271l95-16M157 216l34-6m1-5-32 5M233 109l122-21" opacity=".64" />
        <path d="M177 218l13-3v6l-13 3ZM181 198l13-10v9l-13 5ZM344 185l10-2v18l-9 1Z" fill={shadow} />
        <path d="m337 128 4-1m-3 5 4-1m0 95 4-1m-4 5 4-1M181 245l0 0m5-5h0M224 112h0" strokeWidth="2.2" />
      </g>
    </g>
  );
}

function Axis({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} strokeWidth="1.35">
      <circle r="24" fill="url(#pc-arm)" />
      <circle r="19" fill="#211b1a" />
      <circle r="13.5" fill="#372a22" />
      <circle r="10.5" strokeWidth=".8" />
      <circle r="6.5" fill="#151618" />
      <circle r="16.5" strokeWidth="2" strokeDasharray=".3 12.66" />
      <path d="M-3 0H3M0-3V3" strokeWidth=".8" />
    </g>
  );
}

function PaintRobot() {
  return (
    <g strokeWidth="1.45">
      {/* Anchored turntable and mounting flange. */}
      <ellipse cx="510" cy="313" rx="87" ry="34" opacity=".5" strokeWidth=".8" strokeDasharray="3 6" />
      <path d="M438 307v10l61 26 79-13v-10l-64-26Z" fill={shadow} />
      <path d="M438 307l61 26 79-13M499 333v10m-54-32v5l45 18m19 1 61-10" strokeWidth="1" />
      <path d="M458 294v14a50 17 0 0 0 100 0v-14" fill="#231d1b" />
      <ellipse cx="508" cy="294" rx="50" ry="17" fill="url(#pc-arm)" />
      <path d="M458 300a50 17 0 0 0 100 0M470 310v8m5-6v8m54-5v8m5-10v9" strokeWidth="1" />
      <path d="M468 295 477 267 480 241 531 242 551 294A42 14 0 0 1 468 295Z" fill="url(#pc-arm)" />
      <path d="M470 287a40 14 0 0 0 78 0M473 280a39 13 0 0 0 72-1M531 277l-13-21 5 25m-46-13q8 11 39 11M511 294v6m-4-6v6m-4-7v6" strokeWidth="1.1" />

      {/* Cable bundle and the back cheek of the shoulder link. */}
      <path d="M539 283C597 250 591 112 568 73Q558 50 525 51L397 66Q371 70 357 117" stroke="#33271f" strokeWidth="8" />
      <path d="M538 279C592 244 588 117 565 75Q556 53 525 54L397 69Q375 72 359 120M540 286C603 249 595 109 571 71Q559 47 525 48L396 63Q366 68 354 116" strokeWidth="1.15" />
      <path d="M542 259 557 252 572 266 554 278ZM567 219l13 3-3 10-13-4ZM577 146h11l1 10h-12Z" fill="#31251d" />
      <path d="M470 231 504 80Q512 57 537 63L551 71Q566 77 560 102L531 226Q523 253 504 262L475 251Z" fill="#221d1b" />
      <path d="M478 234 516 86Q518 70 538 69Q566 70 558 101L531 237Q520 268 498 262Z" fill="url(#pc-arm)" />
      <path d="M489 218 517 106 546 114 525 223 517 227Z" fill="#211b1a" />
      <path d="M495 214 520 113 541 118 521 218ZM538 103l-8 27m-2 8-13 62M477 215 505 104M549 129l-15 74" strokeWidth=".95" />
      <path d="M506 180 520 126 534 130 520 185Z" fill="#443126" />
      <path d="M513 173l9-36m-5 37 9-36m-5 37 9-36" strokeWidth=".94" />
      <path d="M476 266Q452 258 456 233 462 210 485 213L502 217 494 271Z" fill="#2d211b" />
      <Axis x={495} y={245} size={1.15} />

      {/* Elbow, forearm casting and fine wrist axes. */}
      <path d="M531 114 407 126 382 120 376 88 510 65 537 68Z" fill="#2a211d" />
      <path d="M403 98 509 79 541 92 531 113 401 130Z" fill="url(#pc-arm)" />
      <path d="M414 101 496 87 508 92 503 109 415 120Z" fill="#241b19" />
      <path d="M423 106 493 95M423 111l73-10M442 103l1 12m5-13 1 13m5-14 1 13m21-30 28-6m-100 12 52-9" strokeWidth="1.05" />
      <path d="M426 81l-2-17 9-1 4 16zm53-9-2-14 10-2 4 14z" fill="#3b2b20" />
      <Axis x={534} y={91} size={1} />
      <path d="M416 126 375 174 338 161 378 95Q390 82 408 93Z" fill="#211c1b" />
      <path d="M418 125 379 178 352 157 389 104Z" fill="url(#pc-arm)" />
      <path d="M389 130 370 156 379 162 398 134ZM356 143l16-25m-21 30 16-25M389 152l10-13" strokeWidth=".95" />
      <Axis x={402} y={110} size={.87} />
      <path d="M366 155 337 159 339 183 365 186Z" fill="url(#pc-arm)" />
      <Axis x={368} y={170} size={.67} />
      <g transform="translate(297 179) rotate(-7)">
        <path d="M44-13H28V13H44Q49 0 44-13Z" fill="#372820" />
        <path d="M28-9H19L8-5V5L19 9H28ZM8-3H0V3H8Z" fill="#211c18" />
        <path d="M38-13V13M33-13V13M19-9V9M14-7V7M0-4V4" stroke={edge} />
      </g>
    </g>
  );
}

function Atomizer() {
  return (
    <g className={styles.mist} stroke={edge}>
      <ellipse cx="246" cy="185" rx="68" ry="82" stroke="none" fill="url(#pc-light)" />
      <path d="M297 177 211 144Q201 180 218 229L297 181Z" fill="url(#pc-spray)" stroke="none" />
      <path d="M297 177 214 149M297 181 222 224M296 179 217 191" strokeWidth=".85" opacity=".65" />
      <path className={styles.jets} d="M294 178 211 158M294 178 210 170M294 179 213 181M294 180 215 201M294 181 221 210M294 181 222 218" strokeWidth="1.3" strokeDasharray=".5 5 .5 10 .5 4.5" />
      <path d="M225 147q-9 38 9 75" strokeWidth="1.1" strokeDasharray="2 4" />
    </g>
  );
}

export function PaintCell() {
  return (
    <svg
      className={styles.cell}
      viewBox="0 0 620 380"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <DraftingPlane />
      <Conveyor />
      <BodyShell />
      <g clipPath="url(#pc-door)">
        <Atomizer />
      </g>
      <PaintRobot />
    </svg>
  );
}
