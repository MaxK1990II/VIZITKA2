const graphite = "#111113";

// Project the same perforated unit cells onto the three visible faces.
const lattice = Array.from({ length: 9 }, (_, i) => {
  const x = (i % 3) * 20 + 10;
  const y = Math.floor(i / 3) * 20 + 10;
  return {
    rim: `M${x - 7} ${y - 2}q0 -5 5 -5h4q5 0 5 5v4q0 5 -5 5h-4q-5 0 -5 -5z`,
    bore: `M${x - 7} ${y + 3}l4 -5q1 -2 4 -2h5m-9 2 6 9`,
  };
});

function Lattice() {
  return (
    <>
      {[".88 .47 -.88 .47 78 4", ".88 .47 0 .94 25.2 32.2", "-.88 .47 0 .94 130.8 32.2"].map((matrix, i) => (
        <g key={matrix} transform={`matrix(${matrix})`} strokeOpacity={[1, 0.87, 0.7][i]}>
          <path d="M0 0H60V60H0Z" fill="currentColor" fillOpacity={i === 0 ? 0.12 : 0.04} />
          <path d={lattice.map(({ rim }) => rim).join("")} />
          <path d={lattice.map(({ bore }) => bore).join("")} strokeWidth={0.85} opacity={0.64} />
          <path d="M20 20h0m20 0h0m0 20h0m-20 0h0" strokeWidth={4} />
        </g>
      ))}
      <path d="M25.2 32.2 78 60.4l52.8-28.2M78 60.4v56.4" strokeWidth={1.6} />
    </>
  );
}

function Joint({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.89 1) rotate(18)`} fill={graphite}>
      <circle r={radius} />
      <circle r={radius * 0.7} strokeWidth={0.85} />
      <circle r={radius * 0.32} fill="currentColor" fillOpacity={0.24} />
    </g>
  );
}

function Robot() {
  return (
    <g fill={graphite}>
      <ellipse cx="43" cy="103" rx="30" ry="10.5" fill="none" strokeDasharray="3 4" opacity={0.45} />
      <path d="M19 97v6a24 8 0 0 0 48 0v-6Z" />
      <ellipse cx="43" cy="97" rx="24" ry="8" />
      <path d="M23 96q1-15 11-23l19-1q10 10 10 24a20 6.5 0 0 1-40 0Z" />
      <path d="M25 88q16 10 36 1M30 92l-1 5m4-4-1 5m4-4-1 5" strokeWidth={0.85} />
      <path d="M33 67 56 21 70 30 49 80Z" />
      <path d="M29 70 48 27q3-7 12-9l10 5-22 52Z" />
      <path d="M32 69 52 27l6-4M36 62l6 2 10-22-6-2Z" opacity={0.65} />
      <path d="M35 80 56 27l17 6-21 50Z" />
      <path d="M48 65 60 39l6 2-12 27Z" fill="currentColor" fillOpacity={0.15} />
      <path d="M42 70c-2-20 6-63 24-60 17 3 28 16 42 27m-69 33C36 48 45 3 66 7 85 11 94 21 111 36" fill="none" />
      <path d="M38 88q-14-4-13-15t13-12l10 6-8 22Z" />
      <Joint x={45} y={78} radius={13} />
      <path d="M62 39q-14-4-12-17 3-12 15-8l49 19 9 8-7 16Z" />
      <path d="M62 41 72 19l51 22-7 16Z" />
      <path d="m78 26 28 12-3 8-29-10Z" fill="currentColor" fillOpacity={0.13} />
      <path d="m85 29-3 9m6-8-3 9m6-8-3 9m6-7-3 8M105 30l-5 2" strokeWidth={0.85} />
      <Joint x={66} y={30} radius={13} />
      <path d="m109 51 2 13q8 5 17 0V48Z" />
      <path d="M111 61q9 4 17 0m-12 2v3" />
      <Joint x={119} y={47} radius={10} />
      <path d="m115 66 1 5q4 2 9 0l1-5m-18 5 8-2m-9 2 21 3 6-3-9-2" />
      <path d="m107 71 21 3v6l-21-3Zm21 3 6-3v6l-6 3Z" />
      <path d="m109 77-5 7 6 11 4-1-5-10 5-6Zm17 3 5 7-6 10 4 1 7-11-5-9Z" />
      <path d="m110 95 5 1m10 1-4-1" />
    </g>
  );
}

// Interpolate the control points of a pair of cubic splines to twist the surface.
const back = [19, 49, 46, -3, 63, -2, 84, 34, 103, 67, 121, 60, 148, 30];
const front = [8, 91, 32, 71, 44, 38, 66, 77, 90, 120, 109, 126, 138, 70];
const waves = Array.from({ length: 18 }, (_, i) => {
  const controls = back.map((n, j) => Math.round(n + (front[j] - n) * i / 17));
  return `M${controls[0]} ${controls[1]}C${controls.slice(2).join(" ")}`;
});

function Wave() {
  return (
    <>
      <path d={waves.join("")} opacity={0.52} strokeWidth={0.75} />
      <path d={waves.join("")} strokeDasharray="0.1 4.8" strokeWidth={1.85} />
    </>
  );
}

function ProductionStack() {
  return (
    <>
      {[54, 27, 0].map((offset) => (
        <g key={offset} transform={`translate(0 ${offset})`}>
          <path d="M20 31v5l58 26 58-26v-5Z" fill={graphite} />
          <path d="M20 31 78 5l58 26-58 26Z" fill={graphite} />
          <path d="M20 31v5l58 26v-5Z" fill="currentColor" fillOpacity={0.15} stroke="none" />
          <path d="M78 57v5" />
          {offset > 0 && (
            <>
              <path d="M29 35h11l35-16m52 16h-11L81 19M53 46l25-11 25 11M78 47V35" opacity={0.68} />
              <path d="M29 35V10m24 36V21m50 25V21m24 14V10" strokeDasharray="2 3" opacity={0.84} />
            </>
          )}
          <path d="M29 35h0m24 11h0m25 1h0m25-1h0m24-11h0" strokeWidth={3.5} />
        </g>
      ))}
      <path d="M48 31 78 17l30 14-30 14Z" fill={graphite} />
      <path d="M59 31 78 22l19 9-19 9Z" fill="currentColor" fillOpacity={0.21} />
      <path d="M48 31H37l-8 4m79-4h11l8 4M78 17v-5m0 33v5M53 46l13-6m24 0 13 6" />
      <path d="M54 28l-6-3m12 0-6-3m12 0-6-3M96 37l6 3m0-6 6 3M90 23l8-4M102 28l6-3M54 34l-6 3" />
    </>
  );
}

const illustrations = [Lattice, Robot, Wave, ProductionStack];

export function EngineeringArt({ index }: { index: number }) {
  const Illustration = illustrations[index] ?? Lattice;
  return (
    <svg
      viewBox="0 0 156 120"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Illustration />
    </svg>
  );
}
