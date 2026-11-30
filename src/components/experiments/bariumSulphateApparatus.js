// components/experiments/bariumSulphateApparatus.js
// Photo-realistic laboratory apparatus for Experiment 3.2.
// Every component is drawn in LOCAL coordinates with the origin at the
// bottom-centre of the object (the point that touches the bench), so the
// workbench only has to translate it into place.
//
// Real photographs are used where available (beaker, glass rod, lab room).
// To swap any drawn item for a photo later, put the file in
// public/assets/materials/ and point ASSETS at it.

export const ASSETS = {
  lab: "/assets/materials/lab.png",
  beaker: "/assets/materials/beaker.png",
  glassRod: "/assets/materials/glass_rod.png",
};

const BEAKER_RATIO = 488 / 511; // height / width of beaker.png

/* ═══════════════════════════════════════════════════════════
   SHARED GRADIENTS / FILTERS (rendered once, referenced by id)
═══════════════════════════════════════════════════════════ */
export function ApparatusDefs() {
  return (
    <defs>
      {/* soft contact shadow */}
      <filter id="bs_blur4" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id="bs_blur2" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <filter id="bs_drop" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.35" />
      </filter>

      {/* milky BaSO4 suspension: turbulence noise tinted white */}
      <filter id="bs_cloud" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix"
          values="0 0 0 0 0.97  0 0 0 0 0.97  0 0 0 0 0.95  0 0 0 -1.1 1.25" />
      </filter>
      {/* sand texture */}
      <filter id="bs_sand" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix"
          values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 -0.9 0.9" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {/* paper fibre */}
      <filter id="bs_paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="11" result="n" />
        <feColorMatrix in="n" type="matrix"
          values="0 0 0 0 0.75  0 0 0 0 0.75  0 0 0 0 0.72  0 0 0 -0.8 0.55" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>

      {/* water: faint blue, darker at the walls (lens effect) */}
      <linearGradient id="bs_water" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7fb8d8" stopOpacity="0.55" />
        <stop offset="0.18" stopColor="#cfe8f5" stopOpacity="0.28" />
        <stop offset="0.6" stopColor="#e6f4fb" stopOpacity="0.2" />
        <stop offset="1" stopColor="#6aa7cc" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="bs_milky" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d9dcdf" stopOpacity="0.96" />
        <stop offset="0.25" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.7" stopColor="#f4f5f6" stopOpacity="0.95" />
        <stop offset="1" stopColor="#c9cdd2" stopOpacity="0.97" />
      </linearGradient>

      {/* glass body */}
      <linearGradient id="bs_glass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9fb3c2" stopOpacity="0.55" />
        <stop offset="0.12" stopColor="#ffffff" stopOpacity="0.55" />
        <stop offset="0.3" stopColor="#e9f2f7" stopOpacity="0.12" />
        <stop offset="0.75" stopColor="#e9f2f7" stopOpacity="0.1" />
        <stop offset="0.9" stopColor="#ffffff" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8aa0b0" stopOpacity="0.6" />
      </linearGradient>
      <linearGradient id="bs_glass_edge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5f7584" />
        <stop offset="0.5" stopColor="#c8d6df" />
        <stop offset="1" stopColor="#5f7584" />
      </linearGradient>

      {/* metals */}
      <linearGradient id="bs_steel_v" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6b7680" />
        <stop offset="0.3" stopColor="#f1f4f6" />
        <stop offset="0.55" stopColor="#aab4bc" />
        <stop offset="1" stopColor="#4c555d" />
      </linearGradient>
      <linearGradient id="bs_steel_h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f1f4f6" />
        <stop offset="0.45" stopColor="#a3adb5" />
        <stop offset="1" stopColor="#59636b" />
      </linearGradient>
      <linearGradient id="bs_castiron" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a5560" />
        <stop offset="0.25" stopColor="#2c343c" />
        <stop offset="1" stopColor="#14191e" />
      </linearGradient>
      <radialGradient id="bs_pan" cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.45" stopColor="#cfd6dc" />
        <stop offset="0.8" stopColor="#97a2ab" />
        <stop offset="1" stopColor="#6e7982" />
      </radialGradient>

      {/* balance plastic housing */}
      <linearGradient id="bs_plastic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f7f8f9" />
        <stop offset="0.6" stopColor="#dfe3e6" />
        <stop offset="1" stopColor="#b9c0c6" />
      </linearGradient>
      <linearGradient id="bs_lcd" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9d9b4" />
        <stop offset="1" stopColor="#a9bf92" />
      </linearGradient>

      {/* oven */}
      <linearGradient id="bs_oven_body" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b8c0c7" />
        <stop offset="0.2" stopColor="#eef1f3" />
        <stop offset="0.8" stopColor="#dde2e6" />
        <stop offset="1" stopColor="#9aa3ab" />
      </linearGradient>
      <radialGradient id="bs_oven_glow" cx="0.5" cy="0.6" r="0.7">
        <stop offset="0" stopColor="#ffb347" stopOpacity="0.9" />
        <stop offset="0.6" stopColor="#d9480f" stopOpacity="0.55" />
        <stop offset="1" stopColor="#3b1a0a" stopOpacity="0.9" />
      </radialGradient>

      {/* porcelain */}
      <linearGradient id="bs_porcelain" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c9cfd4" />
        <stop offset="0.3" stopColor="#ffffff" />
        <stop offset="0.75" stopColor="#f1f3f5" />
        <stop offset="1" stopColor="#b5bcc3" />
      </linearGradient>

      {/* flame */}
      <radialGradient id="bs_flame_outer" cx="0.5" cy="0.85" r="0.8">
        <stop offset="0" stopColor="#9ad0ff" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#4f7dff" stopOpacity="0.6" />
        <stop offset="1" stopColor="#7b3cff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="bs_flame_inner" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#e0f4ff" />
        <stop offset="1" stopColor="#38bdf8" stopOpacity="0.6" />
      </linearGradient>

      {/* brass burner */}
      <linearGradient id="bs_brass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7a5a1c" />
        <stop offset="0.35" stopColor="#f3d27a" />
        <stop offset="0.6" stopColor="#c89b3c" />
        <stop offset="1" stopColor="#5e4314" />
      </linearGradient>

      {/* wooden shelf */}
      <linearGradient id="bs_wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c08a56" />
        <stop offset="0.5" stopColor="#9c6a3c" />
        <stop offset="1" stopColor="#6e4523" />
      </linearGradient>

      {/* HDPE reagent jar */}
      <linearGradient id="bs_hdpe" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c9ced3" />
        <stop offset="0.25" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#f1f3f4" />
        <stop offset="1" stopColor="#b3b9bf" />
      </linearGradient>
      <linearGradient id="bs_amber" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5a2a05" />
        <stop offset="0.3" stopColor="#b8641a" />
        <stop offset="0.7" stopColor="#8a4510" />
        <stop offset="1" stopColor="#3e1d03" />
      </linearGradient>
    </defs>
  );
}

/* ═══════════════════════════════════════════════════════════
   SMALL HELPERS
═══════════════════════════════════════════════════════════ */
export const ContactShadow = ({ w, op = 0.35 }) => (
  <ellipse cx="0" cy="-1" rx={w / 2} ry={Math.max(3, w * 0.05)} fill="#000" opacity={op} filter="url(#bs_blur4)" />
);

/** Seeded pile of white crystals (deterministic so it doesn't flicker). */
export function CrystalPile({ w = 30, h = 8, n = 26, color = "#ffffff", opacity = 1, seed = 1 }) {
  const pts = [];
  let s = seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1;
    const x = u * w / 2;
    const yMax = h * (1 - u * u); // dome shape
    const y = -rnd() * yMax;
    const r = 0.9 + rnd() * 1.4;
    pts.push({ x, y, r, rot: rnd() * 90 });
  }
  return (
    <g opacity={opacity}>
      {pts.map((p, i) => (
        <rect key={i} x={p.x - p.r} y={p.y - p.r} width={p.r * 2} height={p.r * 1.6}
          fill={color} stroke="#b9c2c9" strokeWidth="0.35"
          transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
      ))}
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   BEAKER (real photograph + liquid layered behind the glass)
═══════════════════════════════════════════════════════════ */
export function BeakerPhoto({
  uid, w = 100, level = 0, milky = 0, settling = false, crystals = 0,
  label = "150 mL", scale200 = false, shadow = true,
}) {
  const h = w * BEAKER_RATIO;
  const x0 = -w / 2, y0 = -h;
  const L = x0 + 0.118 * w, R = x0 + 0.882 * w;
  const B = y0 + 0.895 * h;          // inner bottom
  const F = y0 + 0.33 * h;           // "full" (top graduation)
  const top = B - level * (B - F);
  const r = 0.08 * w;
  const shape = `M ${L} ${y0 + 0.08 * h} L ${L} ${B - r} Q ${L} ${B} ${L + r} ${B} L ${R - r} ${B} Q ${R} ${B} ${R} ${B - r} L ${R} ${y0 + 0.08 * h} Z`;
  const liquidH = B - top + 2;

  return (
    <g>
      {shadow && <ContactShadow w={w * 0.95} />}
      <clipPath id={`bs_clip_${uid}`}><path d={shape} /></clipPath>

      {level > 0.002 && (
        <g clipPath={`url(#bs_clip_${uid})`}>
          {/* clear solution */}
          <rect x={L - 2} y={top} width={R - L + 4} height={liquidH} fill="url(#bs_water)" />
          {/* milky BaSO4 suspension */}
          {milky > 0 && (
            <g opacity={milky}>
              <rect x={L - 2} y={top} width={R - L + 4} height={liquidH} fill="url(#bs_milky)"
                className={settling ? "bs-settle-cloud" : undefined} />
              <rect x={L - 2} y={top} width={R - L + 4} height={liquidH} filter="url(#bs_cloud)"
                opacity="0.55" className={settling ? "bs-settle-cloud" : undefined} />
            </g>
          )}
          {/* sediment layer that grows while settling */}
          {settling && (
            <g className="bs-sediment">
              <rect x={L - 2} y={B - liquidH * 0.16} width={R - L + 4} height={liquidH * 0.16 + 2} fill="#f8f9fa" />
              <rect x={L - 2} y={B - liquidH * 0.16} width={R - L + 4} height={liquidH * 0.16 + 2} filter="url(#bs_cloud)" opacity="0.6" />
            </g>
          )}
          {/* meniscus */}
          <ellipse cx={(L + R) / 2} cy={top} rx={(R - L) / 2} ry={Math.max(2, w * 0.03)}
            fill={milky > 0.5 ? "#ffffff" : "rgba(230,245,252,0.65)"} stroke="rgba(255,255,255,0.9)" strokeWidth="0.8" />
        </g>
      )}

      {/* undissolved crystals on the bottom */}
      {crystals > 0 && (
        <g transform={`translate(${(L + R) / 2}, ${B - 0.5})`}>
          <CrystalPile w={(R - L) * 0.55} h={w * 0.07} n={34} opacity={crystals} seed={uid.length + 3} />
        </g>
      )}

      {/* the real glass photo on top (multiply keeps the liquid visible) */}
      <image href={ASSETS.beaker} x={x0} y={y0} width={w} height={h}
        preserveAspectRatio="none" style={{ mixBlendMode: "multiply", pointerEvents: "none" }} />

      {/* relabel the printed "100 mL" capacity */}
      <rect x={x0 + 0.6 * w} y={y0 + 0.215 * h} width={0.27 * w} height={0.1 * h} fill="#fbfcfd" opacity="0.96" />
      <text x={x0 + 0.735 * w} y={y0 + 0.285 * h} textAnchor="middle" fontSize={w * 0.075}
        fontWeight="700" fill="#1f2933" fontFamily="Arial, sans-serif">{label}</text>

      {/* 250 mL beaker: re-number the graduations 40…200 */}
      {scale200 && (
        <g fontFamily="Arial, sans-serif" fontSize={w * 0.05} fill="#1f2933">
          <rect x={x0 + 0.585 * w} y={y0 + 0.315 * h} width={0.1 * w} height={0.47 * h} fill="#fbfcfd" opacity="0.92" />
          {[200, 160, 120, 80, 40].map((v, i) => (
            <text key={v} x={x0 + 0.59 * w} y={y0 + (0.352 + i * 0.104) * h}>{v}</text>
          ))}
        </g>
      )}
    </g>
  );
}
export const beakerHeight = (w) => w * BEAKER_RATIO;
/** spout point (top-left lip) of the beaker photo in local coords */
export const beakerSpout = (w) => ({ x: -w / 2 + 0.07 * w, y: -w * BEAKER_RATIO * 0.885 });

/* ═══════════════════════════════════════════════════════════
   GLASS ROD (real photograph)
═══════════════════════════════════════════════════════════ */
export function GlassRod({ length = 150 }) {
  // rod occupies ~82% of the photo's height, centred
  const size = length / 0.82;
  return (
    <image href={ASSETS.glassRod} x={-size / 2} y={-size * 0.91} width={size} height={size}
      style={{ mixBlendMode: "multiply", pointerEvents: "none" }} />
  );
}

/* ═══════════════════════════════════════════════════════════
   ELECTRONIC BALANCE (±0.01 g)
═══════════════════════════════════════════════════════════ */
export const BALANCE_PAN_Y = -66;
export function Balance({ reading = 0, on = true }) {
  const txt = reading.toFixed(2);
  return (
    <g>
      <ContactShadow w={210} op={0.45} />
      {/* feet */}
      <rect x="-92" y="-5" width="16" height="5" rx="1.5" fill="#1b1f23" />
      <rect x="76" y="-5" width="16" height="5" rx="1.5" fill="#1b1f23" />
      {/* lower housing (front sloped) */}
      <path d="M -100 -5 L 100 -5 L 96 -40 L -96 -40 Z" fill="url(#bs_plastic)" stroke="#8d969e" strokeWidth="0.8" />
      <path d="M -96 -40 L 96 -40 L 88 -50 L -88 -50 Z" fill="#f4f6f7" stroke="#a3abb2" strokeWidth="0.6" />
      {/* control strip */}
      <rect x="-92" y="-36" width="184" height="27" rx="3" fill="#2c3238" />
      {/* LCD */}
      <rect x="-40" y="-33" width="80" height="21" rx="2" fill="url(#bs_lcd)" stroke="#11161a" strokeWidth="1" />
      <text x="30" y="-17" textAnchor="end" fontFamily="'Courier New', monospace" fontWeight="700"
        fontSize="15" fill={on ? "#1d2a14" : "#9fb58a"} letterSpacing="0.5">{on ? txt : ""}</text>
      <text x="36" y="-17" fontFamily="Arial" fontSize="7" fill="#1d2a14">g</text>
      {/* buttons */}
      {[
        { x: -82, c: "#c62828", t: "ON" },
        { x: -62, c: "#455a64", t: "CAL" },
        { x: 52, c: "#455a64", t: "MODE" },
        { x: 74, c: "#1565c0", t: "TARE" },
      ].map((b) => (
        <g key={b.t}>
          <rect x={b.x - 7} y="-30" width="14" height="10" rx="2" fill={b.c} stroke="#0b0d0f" strokeWidth="0.6" />
          <text x={b.x} y="-13" textAnchor="middle" fontSize="4.5" fill="#cfd8dc" fontFamily="Arial">{b.t}</text>
        </g>
      ))}
      <text x="0" y="-42.5" textAnchor="middle" fontSize="4.2" fill="#6b747c" fontFamily="Arial" letterSpacing="0.6">
        MAX 220 g   d = 0.01 g
      </text>
      {/* pan column + stainless pan */}
      <rect x="-14" y="-58" width="28" height="9" fill="#9aa3ab" />
      <ellipse cx="0" cy="-58" rx="62" ry="10" fill="#7c868f" />
      <ellipse cx="0" cy={BALANCE_PAN_Y + 6} rx="62" ry="10" fill="url(#bs_pan)" stroke="#5f6a73" strokeWidth="0.8" />
      <ellipse cx="-14" cy={BALANCE_PAN_Y + 4} rx="26" ry="3.5" fill="#fff" opacity="0.5" />
    </g>
  );
}

/** Square weighing paper (sits on the pan) */
export const WeighingPaper = () => (
  <g>
    <path d="M -26 0 L 26 0 L 20 -6 L -20 -6 Z" fill="#fdfdfb" stroke="#c9ced3" strokeWidth="0.6" />
  </g>
);

/* ═══════════════════════════════════════════════════════════
   METAL (RETORT) STAND WITH RING – funnel axis at x = 0
═══════════════════════════════════════════════════════════ */
export const RING_Y = -222;
export function RingStand() {
  return (
    <g>
      <ContactShadow w={170} op={0.4} />
      {/* cast iron base plate (rod end at x=-90) */}
      <path d="M -150 -2 L -40 -2 L -44 -13 L -146 -13 Z" fill="url(#bs_castiron)" stroke="#0d1013" strokeWidth="0.8" />
      <rect x="-148" y="-3" width="110" height="3" fill="#0d1013" />
      {/* rod */}
      <rect x="-96" y="-310" width="9" height="300" rx="3" fill="url(#bs_steel_v)" stroke="#3c444b" strokeWidth="0.6" />
      <ellipse cx="-91.5" cy="-310" rx="4.5" ry="1.8" fill="#dfe5ea" />
      {/* boss head */}
      <rect x="-101" y={RING_Y - 9} width="19" height="20" rx="2" fill="url(#bs_castiron)" stroke="#0d1013" strokeWidth="0.8" />
      <rect x="-109" y={RING_Y - 3} width="9" height="7" rx="2" fill="url(#bs_steel_h)" />
      <circle cx="-111" cy={RING_Y + 0.5} r="4" fill="url(#bs_steel_h)" stroke="#3c444b" strokeWidth="0.6" />
      {/* arm + ring */}
      <rect x="-82" y={RING_Y - 2} width="50" height="5" rx="2" fill="url(#bs_steel_h)" stroke="#3c444b" strokeWidth="0.5" />
      <ellipse cx="0" cy={RING_Y} rx="32" ry="7" fill="none" stroke="#3c444b" strokeWidth="5" />
      <ellipse cx="0" cy={RING_Y} rx="32" ry="7" fill="none" stroke="url(#bs_steel_h)" strokeWidth="3" />
    </g>
  );
}
/* front half of the ring, drawn over the funnel so it appears to hold it */
export const RingFront = () => (
  <path d={`M -32 ${RING_Y} A 32 7 0 0 0 32 ${RING_Y}`} fill="none" stroke="#5b646c" strokeWidth="4" />
);

/* ═══════════════════════════════════════════════════════════
   GLASS FUNNEL (+ optional filter-paper cone and its contents)
   Rim at y = FUNNEL_TOP, stem tip at y = FUNNEL_TIP (local to stand)
═══════════════════════════════════════════════════════════ */
export const FUNNEL_TOP = -258;
export const FUNNEL_TIP = -112;
export function Funnel({ paper = false, liquid = 0, residue = 0, residueDry = false, drip = false }) {
  const T = FUNNEL_TOP, neck = -200;
  const cone = `M -40 ${T} L -4 ${neck} L -4 ${FUNNEL_TIP} L 4 ${FUNNEL_TIP} L 4 ${neck} L 40 ${T} Z`;
  // filter cone inside
  const pT = T + 4;
  const paperPath = `M -35 ${pT} L 0 ${neck + 3} L 35 ${pT} Z`;
  const liqTop = neck + 3 - liquid * (neck + 3 - (pT + 6));
  const halfAt = (y) => 35 * ((neck + 3 - y) / (neck + 3 - pT));
  const resTop = neck + 3 - residue * 22;
  return (
    <g>
      {/* back glass */}
      <path d={cone} fill="url(#bs_glass)" stroke="#7d93a3" strokeWidth="1.1" />
      {paper && (
        <g>
          <path d={paperPath} fill="#fbfbf8" stroke="#d4d8db" strokeWidth="0.8" />
          <path d={paperPath} fill="#fff" filter="url(#bs_paper)" opacity="0.7" />
          {/* fold line */}
          <path d={`M 12 ${pT} L 0 ${neck + 3}`} stroke="#d0d4d7" strokeWidth="0.8" />
          {liquid > 0.01 && (
            <path d={`M ${-halfAt(liqTop)} ${liqTop} L 0 ${neck + 3} L ${halfAt(liqTop)} ${liqTop} Z`}
              fill="#eef1f3" opacity="0.92" />
          )}
          {residue > 0.01 && (
            <g>
              <path d={`M ${-halfAt(resTop)} ${resTop} L 0 ${neck + 3} L ${halfAt(resTop)} ${resTop} Z`}
                fill={residueDry ? "#ffffff" : "#f2f3f4"} />
              <path d={`M ${-halfAt(resTop)} ${resTop} L 0 ${neck + 3} L ${halfAt(resTop)} ${resTop} Z`}
                filter="url(#bs_cloud)" opacity="0.5" />
            </g>
          )}
        </g>
      )}
      {/* front highlight + rim */}
      <path d={`M -33 ${T + 3} L -6 ${neck}`} stroke="#fff" strokeWidth="2.2" opacity="0.7" />
      <ellipse cx="0" cy={T} rx="40" ry="6" fill="none" stroke="#8ea3b2" strokeWidth="1.6" />
      <ellipse cx="0" cy={T} rx="40" ry="6" fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.8" />
      <rect x="-1.5" y={neck} width="2" height={FUNNEL_TIP - neck} fill="#fff" opacity="0.6" />
      {/* falling drops of filtrate */}
      {drip && (
        <g>
          {[0, 0.33, 0.66].map((d, i) => (
            <circle key={i} cx="0" cy={FUNNEL_TIP + 3} r="2" fill="#d6ecf7" stroke="#8fb8cf" strokeWidth="0.4">
              <animate attributeName="cy" values={`${FUNNEL_TIP + 3};${FUNNEL_TIP + 70}`} dur="0.7s" begin={`${d * 0.7}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0" dur="0.7s" begin={`${d * 0.7}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}
    </g>
  );
}

/** Filter-paper cone on its own (lifted out of the funnel, with BaSO4) */
export function FilterCone({ dry = false }) {
  return (
    <g>
      <path d="M -24 -30 L 0 0 L 24 -30 Z" fill="#fbfbf8" stroke="#cfd3d6" strokeWidth="0.8" />
      <path d="M -17 -21 L 0 0 L 17 -21 Z" fill={dry ? "#ffffff" : "#eef0f2"} />
      <path d="M -17 -21 L 0 0 L 17 -21 Z" filter="url(#bs_cloud)" opacity="0.45" />
      <path d="M -24 -30 Q 0 -36 24 -30" fill="none" stroke="#e2e5e7" strokeWidth="1" />
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   ERLENMEYER (CONICAL) FLASK 250 mL
═══════════════════════════════════════════════════════════ */
export const ERLEN_H = 128;
export function Erlenmeyer({ uid = "er", level = 0 }) {
  const body = "M -13 -128 L -13 -92 L -50 -10 Q -53 0 -42 0 L 42 0 Q 53 0 50 -10 L 13 -92 L 13 -128 Z";
  const top = -6 - level * 78;
  return (
    <g>
      <ContactShadow w={100} />
      <clipPath id={`bs_clip_${uid}`}><path d={body} /></clipPath>
      {level > 0.01 && (
        <g clipPath={`url(#bs_clip_${uid})`}>
          <rect x="-55" y={top} width="110" height={-top + 2} fill="url(#bs_water)" />
          <ellipse cx="0" cy={top} rx="60" ry="2.5" fill="rgba(225,242,250,0.8)" stroke="#fff" strokeWidth="0.6" />
        </g>
      )}
      <path d={body} fill="url(#bs_glass)" stroke="#7b91a1" strokeWidth="1.3" />
      {/* lip */}
      <rect x="-15.5" y="-131" width="31" height="5" rx="2" fill="url(#bs_glass_edge)" opacity="0.8" />
      {/* enamel graduations */}
      <g fill="#ffffff" opacity="0.9" fontFamily="Arial" fontSize="5.5">
        {[{ y: -22, t: "200" }, { y: -40, t: "150" }, { y: -58, t: "100" }].map((g) => (
          <g key={g.t}>
            <rect x={-12} y={g.y} width="14" height="1.3" />
            <text x={4} y={g.y + 2}>{g.t}</text>
          </g>
        ))}
        <ellipse cx="18" cy="-74" rx="10" ry="4" opacity="0.55" />
        <text x="18" y="-72.5" textAnchor="middle" fontSize="4" fill="#33424d">250 mL</text>
      </g>
      {/* highlights */}
      <path d="M -40 -14 L -10 -86" stroke="#fff" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
      <path d="M -9 -124 L -9 -96" stroke="#fff" strokeWidth="1.6" opacity="0.6" />
    </g>
  );
}
export const erlenSpout = { x: -15, y: -130 };

/* ═══════════════════════════════════════════════════════════
   DRYING OVEN (130 x 132)
═══════════════════════════════════════════════════════════ */
export function Oven({ on = false, temp = 22, timeLeft = null, children }) {
  return (
    <g>
      <ContactShadow w={140} op={0.45} />
      <rect x="-65" y="-132" width="130" height="128" rx="6" fill="url(#bs_oven_body)" stroke="#7d868e" strokeWidth="1" />
      <rect x="-60" y="-4" width="12" height="4" fill="#1f2428" />
      <rect x="48" y="-4" width="12" height="4" fill="#1f2428" />
      {/* door with window */}
      <rect x="-58" y="-112" width="92" height="100" rx="4" fill="#d5dade" stroke="#8c959d" strokeWidth="1" />
      <rect x="-50" y="-104" width="76" height="70" rx="3" fill={on ? "url(#bs_oven_glow)" : "#22292f"} stroke="#11161a" strokeWidth="1.2" />
      {/* rack */}
      <line x1="-48" y1="-52" x2="24" y2="-52" stroke="#8a949c" strokeWidth="1.4" />
      {/* contents (sample) – rendered by caller, origin at rack centre */}
      <g transform="translate(-12,-53)">{children}</g>
      {/* glass reflection */}
      <path d="M -46 -100 L -30 -100 L -46 -60 Z" fill="#fff" opacity="0.12" />
      {/* handle */}
      <rect x="27" y="-90" width="4" height="48" rx="2" fill="url(#bs_steel_v)" />
      {/* control column */}
      <rect x="38" y="-112" width="22" height="100" rx="3" fill="#2b3137" />
      <rect x="40.5" y="-106" width="17" height="11" rx="1.5" fill="#0b0f12" />
      <text x="49" y="-97.5" textAnchor="middle" fontSize="7" fontFamily="'Courier New', monospace"
        fontWeight="700" fill={on ? "#ff6b4a" : "#5a2a22"}>{Math.round(temp)}</text>
      <text x="49" y="-89" textAnchor="middle" fontSize="4" fill="#9aa4ad" fontFamily="Arial">°C</text>
      <circle cx="49" cy="-74" r="6.5" fill="url(#bs_steel_h)" stroke="#11161a" strokeWidth="0.8" />
      <line x1="49" y1="-74" x2={on ? 53 : 49} y2={on ? -78 : -80} stroke="#11161a" strokeWidth="1.4" />
      <circle cx="49" cy="-58" r="2.6" fill={on ? "#ff3d00" : "#4a1f14"} />
      {on && <circle cx="49" cy="-58" r="5" fill="#ff3d00" opacity="0.35" filter="url(#bs_blur2)" />}
      {timeLeft !== null && (
        <text x="49" y="-40" textAnchor="middle" fontSize="5.5" fill="#cfd8dc" fontFamily="Arial">{timeLeft}</text>
      )}
      <text x="-12" y="-118" textAnchor="middle" fontSize="6" fill="#56616a" fontFamily="Arial" letterSpacing="1">DRYING OVEN</text>
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   BUNSEN BURNER ON TRIPOD (with wire gauze). Tripod top at TRIPOD_TOP
═══════════════════════════════════════════════════════════ */
export const TRIPOD_TOP = -112;
export function BunsenTripod({ flame = false }) {
  return (
    <g>
      <ContactShadow w={170} op={0.4} />
      {/* back leg */}
      <line x1="0" y1={TRIPOD_TOP + 4} x2="6" y2="-2" stroke="#2a3035" strokeWidth="4" strokeLinecap="round" />
      {/* burner */}
      <g>
        <ellipse cx="0" cy="-3" rx="26" ry="5" fill="#1f2428" />
        <path d="M -26 -3 L -22 -12 L 22 -12 L 26 -3 Z" fill="url(#bs_castiron)" />
        {/* gas inlet */}
        <rect x="18" y="-14" width="34" height="5" rx="2" fill="url(#bs_brass)" />
        <path d="M 52 -12 Q 80 -10 95 -1" fill="none" stroke="#e45f2b" strokeWidth="5" strokeLinecap="round" />
        {/* barrel + air collar */}
        <rect x="-6" y="-72" width="12" height="62" rx="2" fill="url(#bs_brass)" stroke="#5e4314" strokeWidth="0.6" />
        <rect x="-8" y="-30" width="16" height="10" rx="2" fill="url(#bs_brass)" stroke="#5e4314" strokeWidth="0.6" />
        <rect x="-3" y="-28" width="6" height="5" rx="1" fill="#2d1c05" />
        <ellipse cx="0" cy="-72" rx="6" ry="1.8" fill="#3a2a0c" />
      </g>
      {flame && (
        <g className="bs-flame">
          <path d="M -9 -72 Q -12 -92 0 -112 Q 12 -92 9 -72 Z" fill="url(#bs_flame_outer)" />
          <path d="M -4.5 -72 Q -5 -84 0 -94 Q 5 -84 4.5 -72 Z" fill="url(#bs_flame_inner)" />
          <ellipse cx="0" cy="-96" rx="16" ry="16" fill="#60a5fa" opacity="0.18" filter="url(#bs_blur4)" />
        </g>
      )}
      {/* front legs */}
      <line x1="-6" y1={TRIPOD_TOP + 4} x2="-62" y2="-2" stroke="#3a4248" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="6" y1={TRIPOD_TOP + 4} x2="62" y2="-2" stroke="#3a4248" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="-6" y1={TRIPOD_TOP + 4} x2="-62" y2="-2" stroke="#7d878f" strokeWidth="1.2" strokeLinecap="round" />
      {/* top ring + gauze */}
      <ellipse cx="0" cy={TRIPOD_TOP + 2} rx="60" ry="8" fill="none" stroke="#2a3035" strokeWidth="4" />
      <rect x="-58" y={TRIPOD_TOP - 1} width="116" height="4" fill="#6f7980" />
      <rect x="-30" y={TRIPOD_TOP - 1.5} width="60" height="4.5" fill="#d6d9db" opacity="0.8" />
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   SAND BATH + EVAPORATING DISH (sits on tripod)
═══════════════════════════════════════════════════════════ */
export function SandBath({ withDish = true, dishLevel = 0, crystals = 0, steam = false }) {
  return (
    <g>
      {/* metal tray */}
      <path d="M -66 -20 L 66 -20 L 60 0 L -60 0 Z" fill="url(#bs_steel_h)" stroke="#4c555d" strokeWidth="1" />
      <ellipse cx="0" cy="-20" rx="66" ry="7" fill="#c9a36a" />
      <ellipse cx="0" cy="-20" rx="66" ry="7" fill="#c9a36a" filter="url(#bs_sand)" />
      <ellipse cx="0" cy="-20" rx="66" ry="7" fill="none" stroke="#56616a" strokeWidth="1.4" />
      {withDish && <g transform="translate(0,-18)"><EvaporatingDish level={dishLevel} crystals={crystals} steam={steam} /></g>}
    </g>
  );
}

export function EvaporatingDish({ level = 0, crystals = 0, steam = false }) {
  const ly = -4 - level * 16;
  const half = 18 + level * 16;
  return (
    <g>
      <path d="M -40 -26 Q -36 2 0 2 Q 36 2 40 -26 Z" fill="url(#bs_porcelain)" stroke="#9aa3ab" strokeWidth="0.9" />
      <ellipse cx="0" cy="-26" rx="40" ry="6" fill="#e9ecef" stroke="#a7b0b7" strokeWidth="0.8" />
      <ellipse cx="0" cy="-25.5" rx="36" ry="4.8" fill="#d8dde1" />
      {/* pouring lip */}
      <path d="M -40 -26 L -45 -28 L -39 -23" fill="#eef0f2" stroke="#a7b0b7" strokeWidth="0.6" />
      {level > 0.01 && (
        <ellipse cx="0" cy={ly - 18} rx={half} ry={Math.max(1.5, half * 0.12)} fill="rgba(205,232,246,0.85)" stroke="#fff" strokeWidth="0.5" />
      )}
      {crystals > 0.01 && (
        <g opacity={crystals}>
          <ellipse cx="0" cy="-22" rx="27" ry="3.2" fill="none" stroke="#ffffff" strokeWidth="3.5" />
          <g transform="translate(0,-21)"><CrystalPile w={34} h={4} n={30} seed={5} /></g>
        </g>
      )}
      {steam && (
        <g opacity="0.75">
          {[-14, 0, 13].map((x, i) => (
            <path key={i} d={`M ${x} -30 q -6 -10 0 -20 q 6 -10 0 -20`} fill="none" stroke="#ffffff" strokeWidth="5"
              strokeLinecap="round" filter="url(#bs_blur2)" className="bs-steam" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
        </g>
      )}
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   REAGENT CONTAINERS
═══════════════════════════════════════════════════════════ */
/** Wide-mouth HDPE jar of a solid reagent. ~44 x 70 */
export function ReagentJar({ formula, name, hazard = false }) {
  return (
    <g>
      <ContactShadow w={46} />
      <rect x="-22" y="-62" width="44" height="62" rx="6" fill="url(#bs_hdpe)" stroke="#9aa3ab" strokeWidth="0.9" />
      <rect x="-20" y="-71" width="40" height="11" rx="2.5" fill={hazard ? "#b71c1c" : "#1e5aa8"} stroke="#0d1013" strokeWidth="0.6" />
      {[...Array(9)].map((_, i) => (
        <line key={i} x1={-18 + i * 4.5} y1="-70" x2={-18 + i * 4.5} y2="-61" stroke="#000" opacity="0.18" strokeWidth="0.8" />
      ))}
      {/* label */}
      <rect x="-19" y="-50" width="38" height="38" rx="1.5" fill="#fffdf6" stroke="#c5c9cc" strokeWidth="0.5" />
      <rect x="-19" y="-50" width="38" height="6" fill={hazard ? "#b71c1c" : "#1e5aa8"} />
      <text x="0" y="-45.6" textAnchor="middle" fontSize="3.6" fill="#fff" fontFamily="Arial" fontWeight="700" letterSpacing="0.4">
        LABORATORY REAGENT
      </text>
      <text x="0" y="-34" textAnchor="middle" fontSize="8" fontWeight="700" fill="#111" fontFamily="Arial">{formula}</text>
      <text x="0" y="-27" textAnchor="middle" fontSize="4.3" fill="#333" fontFamily="Arial">{name}</text>
      <text x="0" y="-21.5" textAnchor="middle" fontSize="3.4" fill="#666" fontFamily="Arial">500 g · ≥99%</text>
      {hazard && (
        <g transform="translate(0,-15.5)">
          {[-6, 6].map((x) => (
            <g key={x} transform={`translate(${x},0) rotate(45)`}>
              <rect x="-3" y="-3" width="6" height="6" fill="#fff" stroke="#d32f2f" strokeWidth="0.9" />
            </g>
          ))}
          <text x="-6" y="1.4" textAnchor="middle" fontSize="4" fontWeight="700">!</text>
          <circle cx="6" cy="0" r="1.6" fill="none" stroke="#111" strokeWidth="0.6" />
        </g>
      )}
      <path d="M -17 -58 L -17 -6" stroke="#fff" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}
export const jarMouth = { x: 0, y: -72 };

/** Glass bottle of distilled water with blue screw cap. ~40 x 96 */
export function WaterBottle() {
  return (
    <g>
      <ContactShadow w={44} />
      <path d="M -20 -60 Q -20 -70 -9 -74 L -9 -86 L 9 -86 L 9 -74 Q 20 -70 20 -60 L 20 -4 Q 20 0 16 0 L -16 0 Q -20 0 -20 -4 Z"
        fill="url(#bs_glass)" stroke="#7b91a1" strokeWidth="1.1" />
      <rect x="-19" y="-56" width="38" height="54" rx="3" fill="url(#bs_water)" />
      <rect x="-10" y="-96" width="20" height="11" rx="2" fill="#1565c0" stroke="#0b2f63" strokeWidth="0.6" />
      <rect x="-16" y="-44" width="32" height="26" rx="1.5" fill="#fffdf6" stroke="#c5c9cc" strokeWidth="0.5" />
      <text x="0" y="-33" textAnchor="middle" fontSize="7" fontWeight="700" fill="#0b2f63" fontFamily="Arial">H₂O</text>
      <text x="0" y="-25" textAnchor="middle" fontSize="3.8" fill="#333" fontFamily="Arial">Distilled water</text>
      <path d="M -15 -58 L -15 -6" stroke="#fff" strokeWidth="2.4" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}
export const waterBottleMouth = { x: 0, y: -96 };

/** Small labelled sample bottle (amber glass) ~26 x 46 */
export function SampleBottle({ formula, mass }) {
  return (
    <g>
      <ContactShadow w={28} />
      <path d="M -13 -32 Q -13 -38 -7 -40 L -7 -44 L 7 -44 L 7 -40 Q 13 -38 13 -32 L 13 -2 Q 13 0 11 0 L -11 0 Q -13 0 -13 -2 Z"
        fill="url(#bs_amber)" stroke="#2b1302" strokeWidth="0.7" />
      <rect x="-8" y="-52" width="16" height="9" rx="1.5" fill="#1c1f22" />
      <rect x="-11" y="-29" width="22" height="18" rx="1" fill="#fffdf6" />
      <text x="0" y="-21" textAnchor="middle" fontSize="5.4" fontWeight="700" fill="#111" fontFamily="Arial">{formula}</text>
      <text x="0" y="-14.5" textAnchor="middle" fontSize="4" fill="#333" fontFamily="Arial">{mass}</text>
      <path d="M -10 -30 L -10 -4" stroke="#fff" strokeWidth="1.4" opacity="0.35" />
    </g>
  );
}

/** Wooden wall shelf (chemical shelf) */
export function Shelf({ w = 190, label = "Chemical shelf" }) {
  return (
    <g>
      <rect x={-w / 2} y="0" width={w} height="9" rx="1.5" fill="url(#bs_wood)" stroke="#4e2f14" strokeWidth="0.6" />
      <rect x={-w / 2} y="9" width={w} height="6" fill="#000" opacity="0.18" filter="url(#bs_blur2)" />
      <path d={`M ${-w / 2 + 14} 9 L ${-w / 2 + 14} 28 L ${-w / 2 + 32} 9`} fill="none" stroke="#3b4248" strokeWidth="2.5" />
      <path d={`M ${w / 2 - 14} 9 L ${w / 2 - 14} 28 L ${w / 2 - 32} 9`} fill="none" stroke="#3b4248" strokeWidth="2.5" />
      <rect x={-34} y="11" width="68" height="10" rx="1.5" fill="#fffdf6" stroke="#b9bec3" strokeWidth="0.5" />
      <text x="0" y="18.5" textAnchor="middle" fontSize="6" fill="#333" fontFamily="Arial" fontWeight="700">{label}</text>
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════
   MATERIALS PANEL ITEMS
═══════════════════════════════════════════════════════════ */
/** Fits a local-coordinate apparatus drawing into a small icon. */
function Icon({ vb, size = 52, children }) {
  return (
    <svg width={size} height={size} viewBox={vb} style={{ display: "block", overflow: "visible" }}>
      <g>{children}</g>
    </svg>
  );
}

const ICONS = {
  beaker150: (s) => <img src={ASSETS.beaker} alt="" style={{ width: 40 * s, height: 40 * s, objectFit: "contain" }} />,
  beaker250: (s) => <img src={ASSETS.beaker} alt="" style={{ width: 50 * s, height: 50 * s, objectFit: "contain" }} />,
  glassRod: (s) => <img src={ASSETS.glassRod} alt="" style={{ width: 50 * s, height: 50 * s, objectFit: "contain", transform: "rotate(35deg)" }} />,
  balance: (s) => <Icon size={56 * s} vb="-105 -80 210 85"><Balance reading={0} /></Icon>,
  ringStand: (s) => <Icon size={52 * s} vb="-160 -315 210 320"><RingStand /></Icon>,
  funnel: (s) => <Icon size={50 * s} vb="-45 -262 90 152"><Funnel /></Icon>,
  filterPaper: (s) => (
    <Icon size={46 * s} vb="-30 -30 60 60">
      <circle r="26" fill="#fbfbf8" stroke="#cfd3d6" strokeWidth="1" />
      <circle r="26" fill="#fff" filter="url(#bs_paper)" opacity="0.8" />
      <line x1="-26" y1="0" x2="26" y2="0" stroke="#e1e4e6" />
      <line x1="0" y1="-26" x2="0" y2="26" stroke="#e1e4e6" />
    </Icon>
  ),
  erlenmeyer: (s) => <Icon size={48 * s} vb="-56 -134 112 138"><Erlenmeyer uid="icon_er" /></Icon>,
  oven: (s) => <Icon size={50 * s} vb="-68 -136 136 138"><Oven /></Icon>,
  bunsen: (s) => <Icon size={54 * s} vb="-70 -118 170 120"><BunsenTripod flame /></Icon>,
  sandBath: (s) => <Icon size={54 * s} vb="-70 -50 140 52"><SandBath dishLevel={0} /></Icon>,
  sampleBottles: (s) => (
    <Icon size={48 * s} vb="-32 -56 64 58">
      <g transform="translate(-14,0)"><SampleBottle formula="BaSO₄" mass="" /></g>
      <g transform="translate(14,0)"><SampleBottle formula="NaNO₃" mass="" /></g>
    </Icon>
  ),
  baNO3: (s) => <Icon size={46 * s} vb="-26 -74 52 76"><ReagentJar formula="Ba(NO₃)₂" name="Barium nitrate" hazard /></Icon>,
  na2SO4: (s) => <Icon size={46 * s} vb="-26 -74 52 76"><ReagentJar formula="Na₂SO₄" name="Sodium sulphate" /></Icon>,
  distH2O: (s) => <Icon size={48 * s} vb="-24 -98 48 100"><WaterBottle /></Icon>,
};

const EQUIPMENT = ["beaker150", "beaker250", "glassRod", "balance", "ringStand", "funnel", "filterPaper",
  "erlenmeyer", "oven", "bunsen", "sandBath", "sampleBottles"];
const SOLUTIONS = ["baNO3", "na2SO4", "distH2O"];

/** Builds the Materials-panel item lists. `tr(key)` returns translated text. */
export function getBariumSulphatePanelItems(tr, scale = 1) {
  const make = (t) => ({
    itemType: t,
    action: `drop:${t}`,
    label: tr(`bs_mat_${t}`),
    sub: tr(`bs_mat_${t}_sub`),
    icon: ICONS[t](scale),
    usageInfo: tr(`bs_use_${t}`),
  });
  return { equipment: EQUIPMENT.map(make), solutions: SOLUTIONS.map(make) };
}
