// components/experiments/BariumSulphateComponents.js
// Experiment 3.2 workbench: Ba(NO3)2 + Na2SO4 -> BaSO4(s) + 2NaNO3
// A real lab photo is the backdrop; apparatus is drawn photo-realistically and
// every step is animated (pouring, weighing, stirring, precipitation,
// filtration, oven drying, evaporation on a sand bath, bottling, cleaning).
import { useState, useEffect, useRef, useCallback } from "react";
import { useExperiment } from "../../app/context/ExperimentContext";
import { useTranslation } from "../../app/context/TranslationContext";
import { useAvatarGuidance } from "../../app/context/AvatarGuidanceContext";
import soundManager from "../../utils/soundEffects";
import TEXT from "../../app/context/experiments/bariumSulphateText.json";
import { SEQUENCE, MASSES, stageIndex, guidanceFor } from "../../app/context/experiments/BariumSulphateExperiment";
import {
  ASSETS, ApparatusDefs, BeakerPhoto, beakerHeight, beakerSpout, GlassRod, Balance, BALANCE_PAN_Y,
  WeighingPaper, CrystalPile, RingStand, RingFront, Funnel, FUNNEL_TOP, FilterCone, Erlenmeyer, erlenSpout,
  Oven, BunsenTripod, TRIPOD_TOP, SandBath, EvaporatingDish, ReagentJar, jarMouth, WaterBottle,
  waterBottleMouth, SampleBottle, Shelf,
} from "./bariumSulphateApparatus";

/* ─────────────── scene layout (viewBox 1000 x 560) ─────────────── */
const VB_W = 1000, VB_H = 560;
const BENCH = 462;
const X = { balance: 125, A: 320, B: 445, C: 575, stand: 800, oven: 925, burner: 400, shelf: 560 };
const W = { A: 100, B: 100, C: 132 };
const PAN_Y = BENCH + BALANCE_PAN_Y + 6;          // resting height on the balance pan
const SAND_Y = BENCH + TRIPOD_TOP - 1;            // sand bath sits on the tripod
const DISH_Y = SAND_Y - 18;                       // evaporating dish on the sand
const FUNNEL_PAPER_TIP = BENCH + FUNNEL_TOP + 61; // apex of the filter cone in the funnel
const OVEN_RACK = { x: X.oven - 12, y: BENCH - 53 };
const SHELF_Y = 175;
const BOTTLE_SPOT = { BaSO4: { x: X.shelf - 30, y: SHELF_Y }, NaNO3: { x: X.shelf + 25, y: SHELF_Y } };
const CONE_BENCH = { x: 262, y: BENCH };

/* duration (ms) of the animation played for each sub-step; others are instant */
const ANIM_MS = {
  water_a: 2600, water_b: 2600, weigh_bano3: 3600, weigh_na2so4: 3600,
  stir_a: 2800, stir_b: 2800, pour_a: 2800, pour_b: 3000, stir_mix: 3000,
  filter: 5600, place_oven: 1700, weigh_baso4: 2600, pour_filtrate: 3000,
  weigh_nano3: 2800, bottle: 3000, clean: 2400,
};
const DRYING_MS = 5000;
const EVAPORATION_MS = 7500;

/* ─────────────── math helpers ─────────────── */
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const seg = (p, a, b) => clamp01((p - a) / (b - a));       // progress of p inside [a,b]
const arc = (from, to, t, lift = 60) => ({
  x: lerp(from.x, to.x, ease(t)),
  y: lerp(from.y, to.y, ease(t)) - Math.sin(Math.PI * t) * lift,
});

/** Pose of a vessel being picked up, tilted to pour and put back. */
function pourPose(p, home, target, maxAngle) {
  if (p < 0.2) {
    const k = ease(p / 0.2);
    return { ...arc(home, target, k, 40), angle: 0, flow: 0, stream: false };
  }
  if (p < 0.32) return { ...target, angle: maxAngle * ease(seg(p, 0.2, 0.32)), flow: 0, stream: false };
  if (p < 0.8) return { ...target, angle: maxAngle, flow: seg(p, 0.32, 0.8), stream: true };
  if (p < 0.9) return { ...target, angle: maxAngle * (1 - ease(seg(p, 0.8, 0.9))), flow: 1, stream: false };
  return { ...arc(target, home, ease(seg(p, 0.9, 1)), 30), angle: 0, flow: 1, stream: false };
}
/** Fraction of liquid poured at progress p (matches pourPose timing). */
const flowOf = (p) => (p < 0.32 ? 0 : p < 0.8 ? seg(p, 0.32, 0.8) : 1);
const poseTransform = (pose, spout) =>
  `translate(${pose.x} ${pose.y}) rotate(${pose.angle}) translate(${-spout.x} ${-spout.y})`;

/** Liquid surface height (world y) inside a beaker photo at a given fill level. */
const beakerSurfaceY = (x, w, level) => {
  const h = beakerHeight(w);
  return BENCH - h + 0.895 * h - level * 0.565 * h;
};

/* ─────────────── animation clock ─────────────── */
function useAnimation() {
  const [anim, setAnim] = useState(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!anim) return undefined;
    let raf;
    const tick = () => {
      const t = performance.now();
      if (t - anim.t0 >= anim.dur) {
        setAnim(null);
        if (anim.onDone) anim.onDone();
        return;
      }
      setNow(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim]);

  const play = useCallback((kind, dur, onDone) => {
    const t0 = performance.now();
    setNow(t0);
    setAnim({ kind, t0, dur, onDone });
  }, []);
  const stop = useCallback(() => setAnim(null), []);
  const p = anim ? clamp01((now - anim.t0) / anim.dur) : 0;
  return { kind: anim ? anim.kind : null, p, play, stop };
}

/* ─────────────── stream of liquid ─────────────── */
const Stream = ({ x1, y1, y2, color = "rgba(214,236,248,0.9)", width = 4 }) => (
  <g pointerEvents="none">
    <path d={`M ${x1} ${y1} C ${x1 - 3} ${lerp(y1, y2, 0.4)}, ${x1 + 1} ${lerp(y1, y2, 0.7)}, ${x1} ${y2}`}
      stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />
    <path d={`M ${x1} ${y1} C ${x1 - 3} ${lerp(y1, y2, 0.4)}, ${x1 + 1} ${lerp(y1, y2, 0.7)}, ${x1} ${y2}`}
      stroke="#fff" strokeWidth={width * 0.35} fill="none" strokeLinecap="round" opacity="0.8" />
    <circle cx={x1} cy={y2} r={width * 0.9} fill={color} opacity="0.7">
      <animate attributeName="r" values={`${width * 0.6};${width * 1.4};${width * 0.6}`} dur="0.4s" repeatCount="indefinite" />
    </circle>
  </g>
);

/* ─────────────── falling crystals (jar -> balance) ─────────────── */
const FallingCrystals = ({ x, y1, y2 }) => (
  <g pointerEvents="none">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={x - 1 + (i % 3) - 1} y={y1} width="2.2" height="1.8" fill="#fff" stroke="#b9c2c9" strokeWidth="0.3">
        <animate attributeName="y" values={`${y1};${y2}`} dur="0.45s" begin={`${i * 0.075}s`} repeatCount="indefinite" />
      </rect>
    ))}
  </g>
);

/* ═══════════════════════════════════════════════════════════
   MAIN WORKBENCH
═══════════════════════════════════════════════════════════ */
export default function BariumSulphateComponents() {
  const { currentExperiment, handleUserAction, resetKey } = useExperiment();
  const { translate } = useTranslation();
  const { updateGuidance, hideGuidance } = useAvatarGuidance();
  const { kind, p, play, stop } = useAnimation();
  const svgRef = useRef(null);

  const tr = useCallback((k) => {
    const v = translate(k);
    return v && v !== k ? v : TEXT[k] || k;
  }, [translate]);

  // always call the latest context action (animation callbacks fire later)
  const actRef = useRef(handleUserAction);
  actRef.current = handleUserAction;
  const act = useCallback((trigger) => actRef.current(trigger), []);

  const state = currentExperiment?.state || {};
  const stage = state.stage || 0;
  const done = (id) => stage > stageIndex(id);
  const now = (id) => kind === id;

  /* reset: stop any running animation */
  useEffect(() => { stop(); }, [resetKey, stop]);

  /* ── perform a trigger (drop or click) ── */
  const perform = useCallback((trigger) => {
    if (!currentExperiment || kind) return;                 // busy animating
    const expected = currentExperiment.expectedTrigger();
    if (trigger !== expected) { act(trigger); return; }     // -> wrong-step modal
    const step = SEQUENCE[currentExperiment.state.stage];
    const after = () => {
      if (step.id === "place_oven") play("dried", DRYING_MS, () => act("auto:dried"));
      if (step.id === "ignite") play("evaporated", EVAPORATION_MS, () => act("auto:evaporated"));
    };
    const dur = ANIM_MS[step.id];
    if (dur) {
      if (/^(water|pour)/.test(step.id) && soundManager.playLiquidPour) soundManager.playLiquidPour();
      else if (soundManager.playClick) soundManager.playClick();
      play(step.id, dur, () => { act(trigger); after(); });
    } else {
      if (step.id === "ignite" && soundManager.playIgnite) soundManager.playIgnite();
      else if (soundManager.playClick) soundManager.playClick();
      act(trigger);
      after();
    }
  }, [currentExperiment, kind, act, play]);

  const handleDrop = (e) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("text/plain") || "{}");
      const item = data.itemType || String(data.action || "").replace(/^drop:/, "");
      if (item) perform(`drop:${item}`);
    } catch (err) {
      console.error("Drop error:", err);
    }
  };
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; };
  const click = (target) => (e) => { e.stopPropagation(); perform(`click:${target}`); };

  /* ── avatar guidance ── */
  useEffect(() => {
    const step = SEQUENCE[stage];
    if (!step) { hideGuidance(); return; }
    const g = guidanceFor(step);
    updateGuidance({ ...g, message: tr(`bs_inst_${step.id}`) });
  }, [stage, tr, updateGuidance, hideGuidance]);
  useEffect(() => () => hideGuidance(), [hideGuidance]);

  /* ════════════════ derive the scene from stage + animation ════════════════ */
  // Beaker A / B
  const showAB = !done("place_burner");
  const levelA = now("water_a") ? 0.62 * ease(seg(p, 0.32, 0.8))
    : now("pour_a") ? 0.62 * (1 - flowOf(p)) : done("water_a") && !done("pour_a") ? 0.62 : 0;
  const levelB = now("water_b") ? 0.62 * ease(seg(p, 0.32, 0.8))
    : now("pour_b") ? 0.62 * (1 - flowOf(p)) : done("water_b") && !done("pour_b") ? 0.62 : 0;
  const crystalsA = now("weigh_bano3") ? seg(p, 0.86, 0.96) : now("stir_a") ? 1 - seg(p, 0.15, 0.85)
    : done("weigh_bano3") && !done("stir_a") ? 1 : 0;
  const crystalsB = now("weigh_na2so4") ? seg(p, 0.86, 0.96) : now("stir_b") ? 1 - seg(p, 0.15, 0.85)
    : done("weigh_na2so4") && !done("stir_b") ? 1 : 0;

  // Beaker C (250 mL, level 1 = 200 mL)
  const flowA = now("pour_a") ? flowOf(p) : 0;
  const flowB = now("pour_b") ? flowOf(p) : 0;
  const flowC = now("filter") ? flowOf(p) : 0;
  let levelC = 0;
  if (now("pour_a")) levelC = 0.5 * flowA;
  else if (now("pour_b")) levelC = 0.5 + 0.5 * flowB;
  else if (now("filter")) levelC = 1 - flowC;
  else if (done("pour_a") && !done("pour_b")) levelC = 0.5;
  else if (done("pour_b") && !done("filter")) levelC = 1;
  const milkyC = now("pour_b") ? clamp01(flowB * 3) : done("pour_b") ? 1 : 0;
  const settling = done("stir_mix") && !now("filter");
  const showC = done("place_beaker_c") && !done("clean");

  // Filtration
  const funnelLiquid = now("filter") ? (p < 0.34 ? 0 : p < 0.8 ? Math.min(0.85, (p - 0.34) * 5) : 0.85 * clamp01(1 - (p - 0.8) / 0.18)) : 0;
  const residue = now("filter") ? seg(p, 0.36, 0.95) : done("filter") ? 1 : 0;
  const paperInFunnel = done("place_filter") && !done("place_oven") && !now("place_oven");
  const levelErl = now("filter") ? 0.5 * seg(p, 0.4, 1) : now("pour_filtrate") ? 0.5 * (1 - flowOf(p))
    : done("filter") && !done("pour_filtrate") ? 0.5 : 0;

  // Filter cone with BaSO4 travels: funnel -> oven -> balance -> bench -> bottle
  let cone = null;
  if (now("place_oven")) cone = { ...arc({ x: X.stand, y: FUNNEL_PAPER_TIP }, OVEN_RACK, ease(p), 70), dry: false };
  else if (now("dried") || (done("place_oven") && !done("dried"))) cone = { ...OVEN_RACK, dry: now("dried") && p > 0.6 };
  else if (done("dried") && !done("weigh_baso4") && !now("weigh_baso4")) cone = { ...OVEN_RACK, dry: true };
  else if (now("weigh_baso4")) cone = { ...arc(OVEN_RACK, { x: X.balance, y: PAN_Y }, ease(seg(p, 0.05, 0.65)), 80), dry: true };
  else if (now("weigh_nano3")) cone = { ...arc({ x: X.balance, y: PAN_Y }, CONE_BENCH, ease(seg(p, 0, 0.3)), 40), dry: true };
  else if (done("weigh_baso4") && !done("weigh_nano3")) cone = { x: X.balance, y: PAN_Y, dry: true };
  else if (now("bottle")) cone = { ...CONE_BENCH, dry: true, op: 1 - seg(p, 0.2, 0.45) };
  else if (done("weigh_nano3") && !done("bottle")) cone = { ...CONE_BENCH, dry: true };
  const coneInOven = cone && cone.x === OVEN_RACK.x && cone.y === OVEN_RACK.y;

  // Evaporation
  const flowF = now("pour_filtrate") ? flowOf(p) : 0;
  let dishLevel = 0, dishCrystals = 0;
  if (now("pour_filtrate")) dishLevel = 0.8 * flowF;
  else if (now("evaporated")) { dishLevel = 0.8 - 0.74 * ease(p); dishCrystals = seg(p, 0.45, 0.95); }
  else if (done("pour_filtrate") && !done("ignite")) dishLevel = 0.8;
  else if (done("evaporated")) { dishLevel = 0.06; dishCrystals = 1; }
  else if (done("ignite")) dishLevel = 0.8;
  const flame = (done("ignite") && !done("burner_off")) || now("evaporated");
  const steam = flame && dishLevel > 0.05;
  let dish = null; // dish travelling to the balance
  if (now("weigh_nano3")) dish = arc({ x: X.burner, y: DISH_Y }, { x: X.balance, y: PAN_Y }, ease(seg(p, 0.3, 0.75)), 70);
  else if (now("bottle")) dish = { x: X.balance, y: PAN_Y, op: 1 - seg(p, 0.2, 0.45) };
  else if (done("weigh_nano3") && !done("bottle")) dish = { x: X.balance, y: PAN_Y };
  const dishOnSand = done("place_sandbath") && !now("weigh_nano3") && !done("weigh_nano3");

  // Balance reading
  let reading = 0;
  const weighing = (mass, a, b) => {
    const k = seg(p, a, b);
    return k >= 1 ? mass : Math.round(mass * ease(k) * 100) / 100;
  };
  if (now("weigh_bano3")) reading = p < 0.62 ? weighing(MASSES.baNO3, 0.15, 0.48) : 0;
  else if (now("weigh_na2so4")) reading = p < 0.62 ? weighing(MASSES.na2SO4, 0.15, 0.48) : 0;
  else if (now("weigh_baso4")) reading = weighing(MASSES.baSO4, 0.68, 0.95);
  else if (done("weigh_baso4") && !done("weigh_nano3") && !now("weigh_nano3")) reading = MASSES.baSO4;
  else if (now("weigh_nano3")) reading = p < 0.3 ? MASSES.baSO4 * (1 - seg(p, 0.05, 0.25)) : weighing(MASSES.naNO3, 0.75, 0.95);
  else if (now("bottle")) reading = p < 0.3 ? MASSES.naNO3 : 0;
  else if (done("weigh_nano3") && !done("bottle")) reading = MASSES.naNO3;
  reading = Math.max(0, reading);

  // Oven
  const ovenOn = now("dried");
  const ovenTemp = ovenOn ? 22 + 18 * clamp01(p * 4) : done("dried") && !done("weigh_baso4") ? 40 : 22;
  const ovenTime = ovenOn ? `${Math.ceil((1 - p) * 120)} min` : null;

  // Clean-up: glassware slides down into the cupboard
  const cleanK = now("clean") ? ease(p) : 0;
  const glassOff = { transform: `translate(0px, ${cleanK * 120}px)`, opacity: 1 - cleanK };
  const showGlass = !done("clean");

  // Bottles
  let bottles = null;
  if (now("bottle")) {
    const k = seg(p, 0.5, 0.95);
    bottles = {
      op: seg(p, 0, 0.15),
      BaSO4: arc({ x: 230, y: BENCH }, BOTTLE_SPOT.BaSO4, k, 50),
      NaNO3: arc({ x: 292, y: BENCH }, BOTTLE_SPOT.NaNO3, k, 50),
    };
  } else if (done("bottle")) bottles = { op: 1, ...BOTTLE_SPOT };

  /* ── moving vessels (pouring / weighing) ── */
  const pouring = [];
  const surfaceC = (lvl) => beakerSurfaceY(X.C, W.C, Math.max(lvl, 0.03));
  const targetOverC = { x: X.C - 26, y: BENCH - beakerHeight(W.C) * 0.9 - 26 };

  if (now("water_a") || now("water_b")) {
    const bx = now("water_a") ? X.A : X.B;
    const target = { x: bx - 14, y: BENCH - beakerHeight(W.A) * 0.9 - 34 };
    const home = { x: bx + 90, y: target.y - 50 };
    const pose = pourPose(p, home, target, -118);
    const op = Math.min(seg(p, 0, 0.1), 1 - seg(p, 0.9, 1));
    pouring.push(
      <g key="wb" opacity={op}>
        {pose.stream && <Stream x1={pose.x} y1={pose.y + 2} y2={beakerSurfaceY(bx, W.A, now("water_a") ? levelA : levelB)} />}
        <g transform={poseTransform(pose, waterBottleMouth)}><WaterBottle /></g>
      </g>
    );
  }
  if (now("weigh_bano3") || now("weigh_na2so4")) {
    const isBa = now("weigh_bano3");
    const target = { x: X.balance - 6, y: PAN_Y - 42 };
    const home = { x: X.balance + 70, y: PAN_Y - 90 };
    const jp = clamp01(p / 0.6); // jar visible during first 60 %
    const pose = pourPose(jp, home, target, -120);
    const op = Math.min(seg(jp, 0, 0.1), 1 - seg(jp, 0.9, 1));
    if (p < 0.6) {
      pouring.push(
        <g key="jar" opacity={op}>
          {pose.stream && <FallingCrystals x={pose.x} y1={pose.y + 2} y2={PAN_Y - 6} />}
          <g transform={poseTransform(pose, jarMouth)}>
            <ReagentJar formula={isBa ? "Ba(NO₃)₂" : "Na₂SO₄"} name={isBa ? "Barium nitrate" : "Sodium sulphate"} hazard={isBa} />
          </g>
        </g>
      );
    }
  }
  if (now("pour_a") || now("pour_b")) {
    const isA = now("pour_a");
    const bx = isA ? X.A : X.B;
    const sp = beakerSpout(W.A);
    const home = { x: bx + sp.x, y: BENCH + sp.y };
    const pose = pourPose(p, home, targetOverC, -100);
    pouring.push(
      <g key="pourAB">
        {pose.stream && <Stream x1={pose.x} y1={pose.y} y2={surfaceC(levelC)} width={5} />}
        <g transform={poseTransform(pose, sp)}>
          <BeakerPhoto uid={isA ? "pA" : "pB"} w={W.A} level={isA ? levelA : levelB} label="150 mL" shadow={false} />
        </g>
      </g>
    );
  }
  if (now("filter")) {
    const sp = beakerSpout(W.C);
    const home = { x: X.C + sp.x, y: BENCH + sp.y };
    const target = { x: X.stand - 22, y: BENCH + FUNNEL_TOP - 24 };
    const pose = pourPose(p, home, target, -98);
    pouring.push(
      <g key="pourC">
        {pose.stream && <Stream x1={pose.x} y1={pose.y} y2={FUNNEL_PAPER_TIP - 20} color="rgba(246,247,248,0.97)" width={5} />}
        <g transform={poseTransform(pose, sp)}>
          <BeakerPhoto uid="pC" w={W.C} level={levelC} milky={1} label="250 mL" scale200 shadow={false} />
        </g>
      </g>
    );
  }
  if (now("pour_filtrate")) {
    const home = { x: X.stand + erlenSpout.x, y: BENCH + erlenSpout.y };
    const target = { x: X.burner - 18, y: DISH_Y - 58 };
    const pose = pourPose(p, home, target, -112);
    pouring.push(
      <g key="pourErl">
        {pose.stream && <Stream x1={pose.x} y1={pose.y} y2={DISH_Y - 22} />}
        <g transform={poseTransform(pose, erlenSpout)}><Erlenmeyer uid="pErl" level={levelErl} /></g>
      </g>
    );
  }

  // Weighing paper + crystals on the balance pan / travelling to the beaker
  let paperPile = null;
  if (now("weigh_bano3") || now("weigh_na2so4")) {
    const isBa = now("weigh_bano3");
    const pile = seg(p, 0.15, 0.48);
    const dest = { x: isBa ? X.A : X.B, y: BENCH - beakerHeight(W.A) - 10 };
    const k = seg(p, 0.62, 0.86);
    const pos = k > 0 ? arc({ x: X.balance, y: PAN_Y }, dest, k, 70) : { x: X.balance, y: PAN_Y };
    const tip = k >= 1 ? -55 * seg(p, 0.86, 0.94) : 0;
    const pileOp = 1 - seg(p, 0.88, 0.96);
    paperPile = (
      <g transform={`translate(${pos.x} ${pos.y}) rotate(${tip})`} opacity={1 - seg(p, 0.94, 1)}>
        <WeighingPaper />
        {pile > 0 && <g transform="translate(0,-5)"><CrystalPile w={26 * pile + 4} h={7 * pile + 1} n={30} opacity={pileOp} seed={isBa ? 2 : 4} /></g>}
      </g>
    );
  } else if (done("place_balance") && !done("weigh_baso4") && !now("weigh_baso4")) {
    paperPile = <g transform={`translate(${X.balance} ${PAN_Y})`}><WeighingPaper /></g>;
  }

  // Glass rod while stirring
  let rod = null;
  const stirTarget = now("stir_a") ? { x: X.A, w: W.A } : now("stir_b") ? { x: X.B, w: W.B } : now("stir_mix") ? { x: X.C, w: W.C } : null;
  if (stirTarget) {
    const osc = Math.sin(p * Math.PI * 2 * 5);
    const op = Math.min(seg(p, 0, 0.08), 1 - seg(p, 0.92, 1));
    const len = stirTarget.w * 1.45;
    rod = (
      <g opacity={op} transform={`translate(${stirTarget.x + osc * stirTarget.w * 0.2} ${BENCH - beakerHeight(stirTarget.w) * 0.14}) rotate(${14 + osc * 7})`}>
        <GlassRod length={len} />
      </g>
    );
  }

  /* ── instruction text ── */
  const instructionKey = state.instructionKey || "bs_inst_place_beaker_a";
  const instruction = tr(instructionKey);
  const procNo = Math.min(7, (SEQUENCE[stage]?.proc) || 7);

  return (
    <div
      className="select-none"
      style={{
        display: "flex", flexDirection: "column", height: "100%", overflow: "hidden",
        background: "#1f2933", borderRadius: 12, position: "relative",
      }}
    >
      {/* shared gradients for the bench AND the materials-panel icons */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><ApparatusDefs /></svg>

      {/* ── instruction bar ── */}
      <div style={{ background: "linear-gradient(90deg, #1565c0, #283593)", color: "white", padding: "6px 10px", borderRadius: "12px 12px 0 0", flexShrink: 0 }}
        className="shadow-md z-20">
        <div className="flex items-center justify-center relative w-full">
          <span className="absolute left-0 text-[10px] sm:text-xs font-bold bg-white/20 rounded-full px-2 py-0.5 whitespace-nowrap">
            {state.experimentComplete ? "✓" : `${procNo}/7`}
          </span>
          <div className="text-center font-semibold text-white tracking-wide text-xs sm:text-sm px-12">{instruction}</div>
          {state.experimentComplete && (
            <span className="absolute right-0 bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full animate-bounce shadow">
              {translate("complete_badge") !== "complete_badge" ? translate("complete_badge") : "Complete!"}
            </span>
          )}
        </div>
      </div>

      {/* ── workbench ── */}
      <div
        data-workbench="true"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        style={{ flex: 1, position: "relative", minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: "0 0 12px 12px" }}
      >
        {/* blurred photo fills any letterbox space */}
        <div style={{
          position: "absolute", inset: -20, backgroundImage: `url(${ASSETS.lab})`, backgroundSize: "cover",
          backgroundPosition: "center bottom", filter: "blur(14px) brightness(0.75)",
        }} />

        <svg ref={svgRef} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet"
          style={{ position: "relative", width: "100%", height: "100%", zIndex: 1 }}>
          {/* real laboratory photograph (slightly defocused = depth of field) */}
          <image href={ASSETS.lab} x="0" y={VB_H - 667} width={VB_W} height="667" preserveAspectRatio="xMidYMax slice"
            style={{ filter: "blur(0.8px) saturate(0.95)" }} />
          {/* subtle vignette */}
          <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#bs_vignette)" pointerEvents="none" />
          <defs>
            <radialGradient id="bs_vignette" cx="0.5" cy="0.6" r="0.75">
              <stop offset="0.6" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.35" />
            </radialGradient>
          </defs>

          {/* chemical shelf */}
          {(done("weigh_nano3") || bottles) && (
            <g transform={`translate(${X.shelf} ${SHELF_Y})`} className="bs-fade-in">
              <Shelf label={tr("bs_shelf_label")} />
            </g>
          )}

          {/* ── balance ── */}
          {done("place_balance") && (
            <g transform={`translate(${X.balance} ${BENCH})`} data-wbitem="balance" onClick={click("balance")} style={{ cursor: "pointer" }}>
              <g className="bs-appear"><Balance reading={reading} /></g>
            </g>
          )}
          {paperPile}

          {/* ── metal stand, funnel, Erlenmeyer ── */}
          {done("place_stand") && (
            <g transform={`translate(${X.stand} ${BENCH})`}>
              <g className="bs-appear"><RingStand /></g>
            </g>
          )}
          {done("place_erlenmeyer") && showGlass && !now("pour_filtrate") && (
            <g transform={`translate(${X.stand} ${BENCH})`} data-wbitem="erlenmeyer" onClick={click("erlenmeyer")} style={{ cursor: "pointer" }}>
              <g style={glassOff}><g className="bs-appear"><Erlenmeyer uid="erl" level={levelErl} /></g></g>
            </g>
          )}
          {done("place_funnel") && showGlass && (
            <g transform={`translate(${X.stand} ${BENCH})`}>
              <g style={glassOff}><g className="bs-appear">
                <Funnel paper={paperInFunnel} liquid={funnelLiquid} residue={paperInFunnel ? residue : 0}
                  drip={now("filter") && p > 0.38 && p < 0.97} />
              </g></g>
            </g>
          )}
          {done("place_stand") && <g transform={`translate(${X.stand} ${BENCH})`}><RingFront /></g>}

          {/* ── drying oven ── */}
          {done("place_oven") || now("place_oven") ? (
            <g transform={`translate(${X.oven} ${BENCH})`} data-wbitem="oven">
              <g className="bs-appear">
                <Oven on={ovenOn} temp={ovenTemp} timeLeft={ovenTime} />
              </g>
            </g>
          ) : null}

          {/* filter cone with BaSO4 (in oven / travelling / on balance) */}
          {cone && (
            <g transform={`translate(${cone.x} ${cone.y})`} opacity={cone.op ?? 1}>
              <g opacity={coneInOven && ovenOn ? 0.9 : 1}><FilterCone dry={cone.dry} /></g>
            </g>
          )}

          {/* ── Bunsen burner, tripod, sand bath ── */}
          {done("place_burner") && (
            <g transform={`translate(${X.burner} ${BENCH})`} data-wbitem="bunsen" onClick={click("bunsen")} style={{ cursor: "pointer" }}>
              <g className="bs-appear"><BunsenTripod flame={flame} /></g>
            </g>
          )}
          {done("place_sandbath") && (
            <g transform={`translate(${X.burner} ${SAND_Y})`} data-wbitem="sandBath">
              <g className="bs-appear">
                <SandBath withDish={dishOnSand} dishLevel={dishLevel} crystals={dishCrystals} steam={steam} />
              </g>
            </g>
          )}
          {dish && (
            <g transform={`translate(${dish.x} ${dish.y})`} opacity={dish.op ?? 1}>
              <EvaporatingDish level={dishLevel} crystals={dishCrystals} />
            </g>
          )}

          {/* ── beakers ── (rod first so the liquid/glass covers it) */}
          {rod}
          {showAB && done("place_beaker_a") && !now("pour_a") && (
            <g transform={`translate(${X.A} ${BENCH})`} data-wbitem="beakerA" onClick={click("beakerA")} style={{ cursor: "pointer" }}>
              <g className="bs-appear"><BeakerPhoto uid="A" w={W.A} level={levelA} crystals={crystalsA} label="150 mL" /></g>
              <text x="0" y="16" textAnchor="middle" className="bs-tag">A · Ba(NO₃)₂</text>
            </g>
          )}
          {showAB && done("place_beaker_b") && !now("pour_b") && (
            <g transform={`translate(${X.B} ${BENCH})`} data-wbitem="beakerB" onClick={click("beakerB")} style={{ cursor: "pointer" }}>
              <g className="bs-appear"><BeakerPhoto uid="B" w={W.B} level={levelB} crystals={crystalsB} label="150 mL" /></g>
              <text x="0" y="16" textAnchor="middle" className="bs-tag">B · Na₂SO₄</text>
            </g>
          )}
          {showC && !now("filter") && (
            <g transform={`translate(${X.C} ${BENCH})`} data-wbitem="beakerC" onClick={click("beakerC")} style={{ cursor: "pointer" }}>
              <g style={glassOff}><g className="bs-appear">
                <BeakerPhoto uid="C" w={W.C} level={levelC} milky={milkyC} settling={settling} label="250 mL" scale200 />
              </g></g>
              {levelC > 0 && <text x="0" y="16" textAnchor="middle" className="bs-tag">C · mixture</text>}
            </g>
          )}

          {/* moving / pouring vessels on top */}
          {pouring}

          {/* sample bottles */}
          {bottles && (
            <g opacity={bottles.op}>
              <g transform={`translate(${bottles.BaSO4.x} ${bottles.BaSO4.y})`}><SampleBottle formula="BaSO₄" mass={`${MASSES.baSO4.toFixed(2)} g`} /></g>
              <g transform={`translate(${bottles.NaNO3.x} ${bottles.NaNO3.y})`}><SampleBottle formula="NaNO₃" mass={`${MASSES.naNO3.toFixed(2)} g`} /></g>
            </g>
          )}

          {/* clean & store button */}
          {SEQUENCE[stage]?.id === "clean" && !kind && (
            <g transform={`translate(${X.C} 235)`} data-wbitem="cleanBtn" onClick={click("cleanBtn")} style={{ cursor: "pointer" }} className="bs-fade-in">
              <rect x="-70" y="-17" width="140" height="34" rx="17" fill="#0f766e" stroke="#fff" strokeWidth="2" filter="url(#bs_drop)" />
              <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700" fontFamily="Poppins, Arial">
                🧽 {tr("bs_clean_btn")}
              </text>
            </g>
          )}

          {/* status chip for timed processes */}
          {(now("dried") || now("evaporated")) && (
            <g transform="translate(500 30)" pointerEvents="none">
              <rect x="-110" y="-15" width="220" height="30" rx="15" fill="rgba(15,23,42,0.78)" />
              <rect x="-96" y="4" width="192" height="4" rx="2" fill="rgba(255,255,255,0.2)" />
              <rect x="-96" y="4" width={192 * p} height="4" rx="2" fill={now("dried") ? "#fb923c" : "#38bdf8"} />
              <text x="0" y="-1" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Arial">
                {now("dried") ? `${tr("bs_drying")} · 40 °C` : `${tr("bs_evaporating")} · ${Math.round(p * 100)}%`}
              </text>
            </g>
          )}
        </svg>
      </div>

      <style>{`
        .bs-tag { font: 600 11px Arial, sans-serif; fill: #f8fafc; paint-order: stroke; stroke: rgba(15,23,42,0.75); stroke-width: 3px; pointer-events: none; }
        .bs-appear { animation: bsAppear 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2) both; }
        .bs-fade-in { animation: bsFade 0.6s ease both; }
        @keyframes bsAppear { from { opacity: 0; transform: translateY(-18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bsFade { from { opacity: 0; } to { opacity: 1; } }
        .bs-settle-cloud { animation: bsSettle 7s ease-out forwards; }
        @keyframes bsSettle { from { opacity: 1; } to { opacity: 0.18; } }
        .bs-sediment { transform-box: fill-box; transform-origin: bottom; animation: bsSediment 7s ease-out forwards; }
        @keyframes bsSediment { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        .bs-steam { animation: bsSteam 1.8s ease-out infinite; }
        @keyframes bsSteam { 0% { opacity: 0; transform: translateY(0); } 25% { opacity: 0.8; } 100% { opacity: 0; transform: translateY(-16px); } }
        .bs-flame { transform-box: fill-box; transform-origin: bottom center; animation: bsFlicker 0.12s ease-in-out infinite alternate; }
        @keyframes bsFlicker { from { transform: scale(0.96, 0.93); } to { transform: scale(1.03, 1.06); } }
        [data-wbitem]:hover > .bs-appear { filter: brightness(1.06) drop-shadow(0 0 6px rgba(96,165,250,0.8)); }
      `}</style>
    </div>
  );
}
