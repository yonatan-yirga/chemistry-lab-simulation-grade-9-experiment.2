import { useState, useEffect, useRef, useCallback } from "react";
import { useExperiment } from "../../app/context/ExperimentContext";
import { useTranslation } from "../../app/context/TranslationContext";
import { useAvatarGuidance } from "../../app/context/AvatarGuidanceContext";
import soundManager from "../../utils/soundEffects";
import MolecularViewer3D from "./MolecularViewer3D";

/* ═══════════════════════════════════════════════
   SMOOTH DYNAMIC REACTION COLOR FLOW INTERPOLATOR
   Cu(s) + 4HNO3(conc) -> Cu(NO3)2(aq) + 2NO2(g) + 2H2O
   Real Reaction: Pale Straw -> Green Bloom at Bottom -> Deep Emerald -> Teal -> Glowing Electric Blue (Photo Match)
═══════════════════════════════════════════════ */
function interpolateKeyframes(keyframes, t) {
  if (t <= keyframes[0][0]) {
    const c = keyframes[0][1];
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;
  }
  if (t >= keyframes[keyframes.length - 1][0]) {
    const c = keyframes[keyframes.length - 1][1];
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const k1 = keyframes[i];
    const k2 = keyframes[i + 1];
    if (t >= k1[0] && t <= k2[0]) {
      const f = (t - k1[0]) / (k2[0] - k1[0]);
      const c1 = k1[1];
      const c2 = k2[1];
      const r = Math.round(c1[0] + (c2[0] - c1[0]) * f);
      const g = Math.round(c1[1] + (c2[1] - c1[1]) * f);
      const b = Math.round(c1[2] + (c2[2] - c1[2]) * f);
      const a = +(c1[3] + (c2[3] - c1[3]) * f).toFixed(2);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
  }
  return `rgba(${keyframes[0][1].join(",")})`;
}

export function getLiquidReactionColors(time, hasNitricAcid, reactionStarted) {
  if (!reactionStarted) {
    return {
      top: "rgba(254, 252, 232, 0.75)",
      mid: "rgba(254, 249, 195, 0.85)",
      bot: "rgba(254, 240, 138, 0.95)",
    };
  }

  const t = Math.max(0, Math.min(80, time));

  // Top Meniscus: Straw -> Light Green -> Emerald -> Oceanic Teal -> Rich Cerulean/Azure Blue
  const topKeyframes = [
    [0,  [254, 252, 232, 0.55]], // Initial pale straw acid
    [6,  [230, 248, 200, 0.68]], // Slight greenish tint
    [15, [132, 204, 22,  0.84]], // Bright chartreuse/yellow-green
    [26, [16,  185, 129, 0.90]], // Emerald green
    [42, [13,  148, 136, 0.94]], // Deep teal
    [58, [2,   132, 199, 0.96]], // Cerulean blue
    [80, [30,  64,  175, 0.98]], // Deep royal blue
  ];

  // Middle Core: Straw -> Lime -> Grass Green -> Dark Emerald -> Vibrant Cyan-Blue -> Glowing Electric Blue
  const midKeyframes = [
    [0,  [254, 249, 195, 0.60]], // Clear straw
    [6,  [163, 230, 53,  0.78]], // Lime green
    [15, [34,  197, 94,  0.88]], // Grass green
    [26, [5,   150, 105, 0.94]], // Dark emerald green
    [42, [8,   145, 178, 0.96]], // Teal-cyan
    [58, [14,  165, 233, 0.97]], // Glowing cyan-blue (from photo)
    [80, [29,  78,  216, 0.98]], // Radiant electric blue (from photo)
  ];

  // Bottom Layer (starts reacting around copper first):
  // Straw -> Immediate Green Bloom -> Deep Dark Emerald -> Teal -> Bright Electric Blue Base
  const botKeyframes = [
    [0,  [254, 240, 138, 0.65]], // Straw base
    [4,  [101, 163, 13,  0.88]], // Immediate green blooming around copper at bottom
    [12, [21,  128, 61,  0.94]], // Forest green
    [24, [4,   120, 87,  0.96]], // Deep emerald
    [38, [15,  118, 110, 0.97]], // Teal starts turning at bottom
    [52, [2,   132, 199, 0.98]], // Bright blue appears first at bottom!
    [80, [37,  99,  235, 0.99]], // Pure vibrant electric blue base (from photo)
  ];

  return {
    top: interpolateKeyframes(topKeyframes, t),
    mid: interpolateKeyframes(midKeyframes, t),
    bot: interpolateKeyframes(botKeyframes, t),
  };
}

export function getSmoothLiquidColor(time, nitricAcidAdded, reactionStarted) {
  const colors = getLiquidReactionColors(time, nitricAcidAdded, reactionStarted);
  return colors.mid;
}

/* ═══════════════════════════════════════════════
   CHEMICAL BOTTLE SVG (Left Panel & Pouring)
═══════════════════════════════════════════════ */
export function ChemicalBottleSVG({ type, size = "normal", scale = 1 }) {
  let capColor = "#1e293b";
  let liquidColor = "transparent";
  let formula = "";
  let name = "";
  let concentration = "";
  let hazards = [];

  switch (type) {
    case "concHNO3":
      capColor = "#dc2626";
      liquidColor = "rgba(254, 240, 138, 0.55)";
      formula = "HNO₃";
      name = "Nitric Acid";
      concentration = "Conc. (68%)";
      hazards = ["corrosive", "oxidizer"];
      break;
    case "copperTurnings":
      capColor = "#78350f";
      liquidColor = "#b45309";
      formula = "Cu (s)";
      name = "Copper Metal";
      concentration = "5 g Turnings";
      hazards = [];
      break;
    case "distH2O":
      capColor = "#0284c7";
      liquidColor = "rgba(186, 230, 253, 0.75)";
      formula = "H₂O";
      name = "Distilled Water";
      concentration = "Pure";
      hazards = [];
      break;
    case "glassWool":
      capColor = "#64748b";
      liquidColor = "#e2e8f0";
      formula = "SiO₂";
      name = "Glass Wool";
      concentration = "Borosilicate";
      hazards = [];
      break;
    default:
      formula = type;
      name = type;
      break;
  }

  const baseW = size === "mini" ? 38 : size === "large" ? 84 : 64;
  const baseH = size === "mini" ? 58 : size === "large" ? 120 : 96;
  const width = Math.max(20, baseW * scale);
  const height = Math.max(30, baseH * scale);

  return (
    <svg width={width} height={height} viewBox="0 0 60 96"
      style={{ display: "block", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.15))" }}>
      <defs>
        <linearGradient id={"bg_" + type + "_" + size} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95"/>
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.85"/>
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.9"/>
        </linearGradient>
      </defs>
      <rect x="8" y="38" width="44" height="48" rx="4" fill={liquidColor}/>
      <path d="M22 18 L38 18 C40 18,42 20,43 23 L43 28 C49 29,54 34,54 42 L54 85 C54 88,50 90,46 90 L14 90 C10 90,6 88,6 85 L6 42 C6 34,11 29,17 28 L17 23 C18 20,20 18,22 18Z"
        fill={"url(#bg_" + type + "_" + size + ")"} stroke="#334155" strokeWidth="1.8"/>
      <rect x="19" y="5" width="22" height="13" rx="2" fill={capColor} stroke="#0f172a" strokeWidth="1.2"/>
      <rect x="11" y="40" width="38" height="40" rx="2" fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/>
      <rect x="11" y="40" width="38" height="4.5" rx="1" fill={hazards.includes("corrosive") ? "#dc2626" : "#2563eb"}/>
      <text x="30" y="53" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0f172a">{formula}</text>
      <text x="30" y="61" textAnchor="middle" fontSize="4.2" fontWeight="600" fill="#334155">{name}</text>
      <text x="30" y="68" textAnchor="middle" fontSize="3.8" fill="#64748b">{concentration}</text>
      {hazards.length > 0 && (
        <text x="30" y="76" textAnchor="middle" fontSize="4" fill="#dc2626" fontWeight="bold">DANGER</text>
      )}
    </svg>
  );
}

function useWorkbenchScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const BASE_WIDTH = 1200;
      const BASE_HEIGHT = 700;
      const widthScale = w / BASE_WIDTH;
      const heightScale = h / BASE_HEIGHT;
      let nextScale = Math.min(widthScale, heightScale);
      if (w >= 1024) nextScale = 1;
      else if (w >= 768) nextScale = Math.min(0.85, nextScale);
      nextScale = Math.max(0.35, Math.min(1, nextScale));
      setScale(nextScale);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return scale;
}

/* ═══════════════════════════════════════════════
   MAIN WORKBENCH COMPONENT
═══════════════════════════════════════════════ */
export default function ChlorousAcidComponents() {
  const { currentExperiment, handleUserAction } = useExperiment();
  const { translate } = useTranslation();
  const { updateGuidance, hideGuidance } = useAvatarGuidance();

  const scale = useWorkbenchScale();

  const [showMoleculeViewer, setShowMoleculeViewer] = useState(false);
  
  // Unified Pouring State Machine: tilting (0->500ms) -> pouring (500->2200ms) -> resetting (2200->2800ms) -> null
  const [pouring, setPouring] = useState(null);

  // Connection state: Flask connected to clamp
  const [isClamped, setIsClamped] = useState(false);

  // Freeform Drag Positions
  const [standPos, setStandPos] = useState({ x: 180, y: 60 });
  const [flaskPos, setFlaskPos] = useState({ x: 380, y: 340 });
  const [testTubePos, setTestTubePos] = useState({ x: 640, y: 190 });
  const [draggingTarget, setDraggingTarget] = useState(null); // "stand" | "flask" | "testTube"
  const [dragStartOffset, setDragStartOffset] = useState({ x: 0, y: 0 });

  const svgRef = useRef(null);

  const state = currentExperiment?.state || {};
  const {
    standPlaced = false,
    flaskPlaced = false,
    testTubePlaced = false,
    waterInTestTube = false,
    nitricAcidAdded = false,
    deliveryTubeConnected = false,
    glassWoolAdded = false,
    copperAdded = false,
    reactionStarted = false,
    reactionActive = false,
    reactionTime = 0,
    reactionComplete = false,
    gasIntensity = 0,
    temperature = 22,
    copperRemaining = 5.0,
    currentStep = 0,
    experimentComplete = false,
  } = state;

  // Clamped vs Independent Flask Positions
  const isFlaskClamped = isClamped && standPlaced && flaskPlaced;
  const flaskCenterX = isFlaskClamped ? standPos.x + 180 : flaskPos.x;
  const flaskCenterY = isFlaskClamped ? standPos.y + 270 : flaskPos.y;
  const flaskNeckTopY = flaskCenterY - 162;

  const tubeStartX = flaskCenterX;
  const tubeStartY = flaskNeckTopY + 12;
  const tubeEndX = testTubePos.x + 18;
  const tubeEndY = testTubePos.y + 160;

  // Pouring Animation Controller
  const startPouringAnimation = useCallback((type, onComplete) => {
    // Phase 1: Tilting (0 → 500ms)
    setPouring({ type, phase: "tilting", progress: 0 });

    // Phase 2: Pouring (500ms → 2200ms)
    const pourTimer = setTimeout(() => {
      setPouring(prev => (prev ? { ...prev, phase: "pouring", progress: 0 } : null));
      if (type === "copperTurnings") {
        if (soundManager.playBubble) soundManager.playBubble();
      } else {
        if (soundManager.playLiquidPour) soundManager.playLiquidPour();
      }

      const startTime = Date.now();
      const POUR_DURATION = 1700;

      const animFrame = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / POUR_DURATION);
        setPouring(prev => (prev && prev.phase === "pouring" ? { ...prev, progress } : prev));
        if (progress < 1) {
          requestAnimationFrame(animFrame);
        }
      };
      requestAnimationFrame(animFrame);
    }, 500);

    // Phase 3: Resetting (2200ms → 2800ms)
    const resetTimer = setTimeout(() => {
      setPouring(prev => (prev ? { ...prev, phase: "resetting", progress: 1 } : null));
    }, 2200);

    // Phase 4: Null / Done (2800ms)
    const doneTimer = setTimeout(() => {
      setPouring(null);
      if (onComplete) onComplete();
    }, 2800);

    return () => {
      clearTimeout(pourTimer);
      clearTimeout(resetTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  // Reset local interactive positioning and clamping on experiment reset
  useEffect(() => {
    if (!standPlaced && !flaskPlaced) {
      setIsClamped(false);
      setPouring(null);
    }
  }, [standPlaced, flaskPlaced]);

  // Reaction timer loop (0 to 80s)
  useEffect(() => {
    let timer = null;
    if (reactionActive && !reactionComplete) {
      timer = setInterval(() => {
        handleUserAction("tick_reaction");
      }, 800);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [reactionActive, reactionComplete, handleUserAction]);

  // ── Avatar Guidance Broadcast for Experiment 3.4 ──
  useEffect(() => {
    const currentInstructionText =
      state.instructionKey && translate(state.instructionKey) && translate(state.instructionKey) !== state.instructionKey
        ? translate(state.instructionKey)
        : (state.currentInstruction || "Follow the instructions to complete the experiment.");

    if (experimentComplete || reactionComplete) {
      hideGuidance();
      return;
    }

    // Step 1: Retort Stand not yet placed
    if (!standPlaced) {
      updateGuidance({
        targetItemType: "stand",
        phase: "panel",
        section: "equipment",
        message: currentInstructionText,
      });
      return;
    }

    // Step 2: Flask not yet placed
    if (!flaskPlaced) {
      updateGuidance({
        targetItemType: "flask",
        phase: "panel",
        section: "equipment",
        message: currentInstructionText,
      });
      return;
    }

    // Step 2.5: Flask placed on workbench but not clamped to the stand
    if (!isFlaskClamped) {
      updateGuidance({
        targetItemType: "flask",
        phase: "workspace",
        section: "workspace",
        message: currentInstructionText,
      });
      return;
    }

    // Step 3: Test Tube not yet placed
    if (!testTubePlaced) {
      updateGuidance({
        targetItemType: "test_tube",
        phase: "panel",
        section: "equipment",
        message: currentInstructionText,
      });
      return;
    }

    // Step 4: Distilled Water not yet added to Test Tube
    if (!waterInTestTube) {
      updateGuidance({
        targetItemType: "distH2O",
        phase: "panel",
        section: "solutions",
        message: currentInstructionText,
      });
      return;
    }

    // Step 5: Nitric Acid not yet added to Flask
    if (!nitricAcidAdded) {
      updateGuidance({
        targetItemType: "concHNO3",
        phase: "panel",
        section: "solutions",
        message: currentInstructionText,
      });
      return;
    }

    // Step 6: Delivery Tube not yet connected
    if (!deliveryTubeConnected) {
      updateGuidance({
        targetItemType: "delivery_tube",
        phase: "panel",
        section: "equipment",
        message: currentInstructionText,
      });
      return;
    }

    // Step 7: Glass Wool not yet placed at top of Test Tube
    if (!glassWoolAdded) {
      updateGuidance({
        targetItemType: "glass_wool",
        phase: "panel",
        section: "equipment",
        message: currentInstructionText,
      });
      return;
    }

    // Step 8: Copper Turnings not yet added into Flask
    if (!copperAdded) {
      updateGuidance({
        targetItemType: "copperTurnings",
        phase: "panel",
        section: "solutions",
        message: currentInstructionText,
      });
      return;
    }

    // Step 9: Reaction in progress – observe in workspace
    if (copperAdded && !reactionComplete) {
      updateGuidance({
        targetItemType: "flask",
        phase: "workspace",
        section: "workspace",
        message: currentInstructionText,
      });
      return;
    }

    hideGuidance();
  }, [
    standPlaced,
    flaskPlaced,
    isFlaskClamped,
    testTubePlaced,
    waterInTestTube,
    nitricAcidAdded,
    deliveryTubeConnected,
    glassWoolAdded,
    copperAdded,
    reactionComplete,
    experimentComplete,
    state.instructionKey,
    state.currentInstruction,
    translate,
    updateGuidance,
    hideGuidance,
  ]);

  // Clean up guidance on unmount
  useEffect(() => {
    return () => hideGuidance();
  }, [hideGuidance]);

  // Convert client coordinates to SVG canvas coordinates (0..900, 0..560)
  const getSVGCoords = useCallback((clientX, clientY) => {
    if (!svgRef.current) return { x: 300, y: 200 };
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 900;
    const y = ((clientY - rect.top) / rect.height) * 560;
    return { x, y };
  }, []);

  // Drop zone handler
  const handleDrop = (e) => {
    e.preventDefault();
    try {
      const raw = e.dataTransfer.getData("text/plain");
      if (!raw) return;
      const data = JSON.parse(raw);
      const action = data.action;
      const coords = getSVGCoords(e.clientX, e.clientY);

      if (action === "place_stand" || action === "stand") {
        setStandPos({ x: Math.max(30, Math.min(560, coords.x - 80)), y: Math.max(10, Math.min(140, coords.y - 220)) });
        handleUserAction("place_stand");
        if (soundManager.playClick) soundManager.playClick();
      } else if (action === "attach_clamp" || action === "clamp") {
        handleUserAction("attach_clamp");
        if (soundManager.playClick) soundManager.playClick();
      } else if (action === "place_flask" || action === "flask") {
        // Check if dropped near the clamp jaw
        const clampTargetX = standPos.x + 180;
        const clampTargetY = standPos.y + 270;
        const dist = Math.hypot(coords.x - clampTargetX, coords.y - clampTargetY);

        if (standPlaced && dist < 120) {
          setIsClamped(true);
          setFlaskPos({ x: clampTargetX, y: clampTargetY });
        } else {
          setIsClamped(false);
          setFlaskPos({ x: Math.max(100, Math.min(780, coords.x)), y: Math.max(180, Math.min(440, coords.y)) });
        }
        handleUserAction("place_flask");
        if (soundManager.playClick) soundManager.playClick();
      } else if (action === "place_test_tube" || action === "test_tube") {
        setTestTubePos({ x: Math.max(280, Math.min(820, coords.x - 20)), y: Math.max(80, Math.min(300, coords.y - 100)) });
        handleUserAction("place_test_tube");
        if (soundManager.playClick) soundManager.playClick();
      } else if (action === "add_water" || action === "distH2O") {
        if (!testTubePlaced) {
          handleUserAction("add_water");
          return;
        }
        startPouringAnimation("distH2O", () => {
          handleUserAction("add_water");
        });
      } else if (action === "add_glass_wool" || action === "glass_wool") {
        if (!testTubePlaced || !waterInTestTube || !deliveryTubeConnected) {
          handleUserAction("add_glass_wool");
          return;
        }
        handleUserAction("add_glass_wool");
        if (soundManager.playClick) soundManager.playClick();
      } else if (action === "add_nitric_acid" || action === "concHNO3") {
        if (!flaskPlaced) {
          handleUserAction("add_nitric_acid");
          return;
        }
        startPouringAnimation("concHNO3", () => {
          handleUserAction("add_nitric_acid");
        });
      } else if (action === "add_copper" || action === "copper_turnings" || action === "copperTurnings") {
        // Strict safety check before running copper pouring animation
        if (!flaskPlaced || !standPlaced || !nitricAcidAdded || !waterInTestTube || !deliveryTubeConnected || !glassWoolAdded) {
          handleUserAction("add_copper");
          return;
        }
        startPouringAnimation("copperTurnings", () => {
          handleUserAction("add_copper");
        });
      } else {
        handleUserAction(action);
        if (soundManager.playClick) soundManager.playClick();
      }
    } catch (err) {
      console.error("Drop error:", err);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  // Pointer dragging on workbench for Stand, Flask, and Test Tube
  const handlePointerDown = (target, e) => {
    e.stopPropagation();
    const coords = getSVGCoords(e.clientX, e.clientY);
    setDraggingTarget(target);
    if (target === "stand") {
      setDragStartOffset({ x: coords.x - standPos.x, y: coords.y - standPos.y });
    } else if (target === "flask") {
      setDragStartOffset({ x: coords.x - flaskCenterX, y: coords.y - flaskCenterY });
    } else if (target === "testTube") {
      setDragStartOffset({ x: coords.x - testTubePos.x, y: coords.y - testTubePos.y });
    }
  };

  const handlePointerMove = (e) => {
    if (!draggingTarget) return;
    const coords = getSVGCoords(e.clientX, e.clientY);

    if (draggingTarget === "stand") {
      const newX = Math.max(20, Math.min(560, coords.x - dragStartOffset.x));
      const newY = Math.max(10, Math.min(140, coords.y - dragStartOffset.y));
      const deltaX = newX - standPos.x;
      const deltaY = newY - standPos.y;
      setStandPos({ x: newX, y: newY });
      if (isFlaskClamped) {
        setFlaskPos({ x: newX + 180, y: newY + 270 });
      }
      if (deliveryTubeConnected) {
        setTestTubePos(prev => ({
          x: Math.max(newX + 250, Math.min(840, prev.x + deltaX)),
          y: Math.max(60, Math.min(300, prev.y + deltaY))
        }));
      }
    } else if (draggingTarget === "flask") {
      const newX = Math.max(80, Math.min(800, coords.x - dragStartOffset.x));
      const newY = Math.max(160, Math.min(460, coords.y - dragStartOffset.y));
      if (isFlaskClamped) {
        const newStandX = newX - 180;
        const newStandY = newY - 270;
        setStandPos({ x: Math.max(20, Math.min(560, newStandX)), y: Math.max(10, Math.min(140, newStandY)) });
        setFlaskPos({ x: newX, y: newY });
      } else {
        setFlaskPos({ x: newX, y: newY });
      }
    } else if (draggingTarget === "testTube") {
      const minX = deliveryTubeConnected ? flaskCenterX + 80 : 80;
      const newX = Math.max(minX, Math.min(840, coords.x - dragStartOffset.x));
      const newY = Math.max(60, Math.min(300, coords.y - dragStartOffset.y));
      setTestTubePos({ x: newX, y: newY });
    }
  };

  const handlePointerUp = () => {
    if (draggingTarget === "flask" && !isFlaskClamped && standPlaced) {
      // Check if released near the clamp jaw to connect
      const clampTargetX = standPos.x + 180;
      const clampTargetY = standPos.y + 270;
      const dist = Math.hypot(flaskPos.x - clampTargetX, flaskPos.y - clampTargetY);
      if (dist < 100) {
        setIsClamped(true);
        setFlaskPos({ x: clampTargetX, y: clampTargetY });
        if (soundManager.playClick) soundManager.playClick();
      }
    }
    setDraggingTarget(null);
  };

  // Continuous dynamic multi-stop liquid color flow
  const liquidColors = getLiquidReactionColors(reactionTime, nitricAcidAdded, reactionStarted);

  // Dynamic Liquid Fill Levels (0 to 1 during pouring phase)
  const testTubeWaterFill = waterInTestTube
    ? 1
    : pouring?.type === "distH2O"
      ? pouring.phase === "pouring"
        ? pouring.progress
        : pouring.phase === "resetting"
          ? 1
          : 0
      : 0;

  const testTubeWaterSurfaceY = testTubePos.y + 200 - testTubeWaterFill * 60;

  const flaskLiquidFill = nitricAcidAdded
    ? 1
    : pouring?.type === "concHNO3"
      ? pouring.phase === "pouring"
        ? pouring.progress
        : pouring.phase === "resetting"
          ? 1
          : 0
      : 0;

  const flaskLiquidSurfaceY = flaskCenterY + 71 - flaskLiquidFill * 83;
  const flaskMeniscusDeltaY = Math.min(70, Math.max(-70, flaskLiquidSurfaceY - flaskCenterY));
  const flaskMeniscusRx = Math.max(10, Math.sqrt(Math.max(0, 71 * 71 - flaskMeniscusDeltaY * flaskMeniscusDeltaY)));
  const flaskMeniscusRy = Math.max(3.5, flaskMeniscusRx * 0.16);

  const getStreamColor = (type) => {
    if (type === "distH2O") return "rgba(186, 230, 253, 0.95)";
    if (type === "concHNO3") return "rgba(254, 240, 138, 0.95)";
    if (type === "copperTurnings") return "#ea580c";
    return "#38bdf8";
  };

  const getGasOpacity = () => {
    if (!reactionStarted) return 0;
    if (reactionComplete) return 0.88;
    const t = Math.max(0, reactionTime);
    if (t < 6) return +(0.15 + (t / 6) * 0.35).toFixed(2);
    if (t < 25) return +(0.50 + ((t - 6) / 19) * 0.45).toFixed(2);
    return 0.95;
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(135deg, #e8eaf6 0%, #e3f2fd 100%)",
        borderRadius: 12,
        position: "relative",
      }}
      className="select-none"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* ── 1. INSTRUCTION HEADER (Centered & Dynamically Translated) ── */}
      <div
        style={{
          background: "linear-gradient(90deg, #1565c0, #283593)",
          color: "white",
          padding: "6px 10px",
          borderRadius: "12px 12px 0 0",
          flexShrink: 0,
        }}
        className="shadow-md z-20"
      >
        <div className="flex items-center justify-center relative w-full">
          <div className="text-center font-semibold text-white tracking-wide text-xs sm:text-sm px-8">
            {state.instructionKey && translate(state.instructionKey) && translate(state.instructionKey) !== state.instructionKey
              ? translate(state.instructionKey)
              : (currentExperiment?.procedures && currentExperiment.procedures[currentStep] && translate(currentExperiment.procedures[currentStep]) && translate(currentExperiment.procedures[currentStep]) !== currentExperiment.procedures[currentStep]
                  ? translate(currentExperiment.procedures[currentStep])
                  : (state.currentInstruction || "Place the Retort Stand or Round-Bottom Flask on the workbench."))}
          </div>
          {experimentComplete && (
            <span className="absolute right-0 bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full animate-bounce shadow">
              {translate("complete_badge") || "Complete!"}
            </span>
          )}
        </div>
      </div>

      {/* ── 2. MAIN WORKBENCH CANVAS (Drop Zone with Dot Grid & Shadow Strip) ── */}
      <div
        data-workbench="true"
        style={{
          flex: 1,
          position: "relative",
          margin: "0 4px 4px",
          borderRadius: 10,
          overflow: "hidden",
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {/* Dot grid */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.1, pointerEvents: "none" }}>
          <pattern id="dotp" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
            <circle cx="15" cy="15" r="1.3" fill="#1565c0"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#dotp)"/>
        </svg>

        {/* Bottom shadow strip */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 10,
          borderRadius: "0 0 12px 12px",
          background: "linear-gradient(90deg, #8d6e63, #a1887f, #8d6e63)",
          opacity: 0.22, pointerEvents: "none"
        }}/>

        {/* Floating Widgets INSIDE Workspace */}
        <div className="absolute top-3 left-4 z-20 bg-white/85 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-blue-200/80 shadow-md flex items-center gap-2 text-xs font-medium">
          <span className="text-red-500 text-base">🌡️</span>
          <span className="text-slate-700">{translate("temperature_label") || "Temperature:"}</span>
          <span className={"font-bold text-sm " + (temperature > 40 ? "text-red-600 animate-pulse" : "text-slate-800")}>
            {temperature}°C
          </span>
          {temperature > 40 && (
            <span className="text-[10px] bg-red-100 text-red-600 font-bold px-1.5 py-0.5 rounded">
              {translate("exothermic_label") || "Exothermic"}
            </span>
          )}
        </div>

        {/* Molecule viewer button – top-right of workbench */}
        <div style={{
          position: "absolute",
          top: 10 * scale,
          right: 10 * scale,
          zIndex: 30,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2 * scale,
        }}>
          <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            {/* Pulse ring */}
            <div className="mol-btn-ring" style={{
              position: "absolute",
              width: Math.max(28, 40 * scale),
              height: Math.max(28, 40 * scale),
              borderRadius: "50%",
              border: "2px solid rgba(41,121,255,0.55)",
              animation: "molPulse 2s ease-out infinite",
              pointerEvents: "none",
            }}/>
            {/* Button */}
            <button
              onClick={() => setShowMoleculeViewer(true)}
              className="mol-viewer-btn"
              title={translate("molecule_3d_btn") || "View Molecule"}
              aria-label="View 3D molecular structure"
              style={{
                width: Math.max(26, 36 * scale),
                height: Math.max(26, 36 * scale),
                borderRadius: "50%",
                background: "linear-gradient(135deg, #1565c0, #283593)",
                color: "white",
                border: "2px solid rgba(255,255,255,0.35)",
                fontSize: Math.max(12, 18 * scale),
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(21,101,192,0.5)",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                position: "relative",
                zIndex: 1,
              }}
            >⚛</button>
          </div>

          {/* Label */}
          {scale > 0.5 && (
            <div style={{
              background: "rgba(21,101,192,0.88)",
              color: "white",
              fontSize: Math.max(6, 8 * scale),
              fontWeight: 600,
              letterSpacing: "0.5px",
              padding: `${Math.max(1, 2 * scale)}px ${Math.max(3, 6 * scale)}px`,
              borderRadius: 6 * scale,
              whiteSpace: "nowrap",
              boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
              pointerEvents: "none",
              textTransform: "uppercase",
            }}>
              {translate("molecule_3d_btn") || "View Molecule"}
            </div>
          )}
        </div>

        {/* SVG Apparatus Canvas */}
        <svg
          ref={svgRef}
          viewBox="0 0 900 560"
          className="w-full h-full max-h-[540px] z-10 pointer-events-auto"
          style={{ filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.06))" }}
        >
          <defs>
            <linearGradient id="iron_base_grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748b"/>
              <stop offset="40%" stopColor="#334155"/>
              <stop offset="100%" stopColor="#1e293b"/>
            </linearGradient>

            <linearGradient id="steel_rod_grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8"/>
              <stop offset="35%" stopColor="#ffffff"/>
              <stop offset="70%" stopColor="#cbd5e1"/>
              <stop offset="100%" stopColor="#64748b"/>
            </linearGradient>

            {/* Front Glass Soft Radial Glint */}
            <radialGradient id="front_glass_glint" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8"/>
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.25"/>
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0"/>
            </radialGradient>

            <linearGradient id="real_glass_tube" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.5"/>
              <stop offset="25%" stopColor="#ffffff" stopOpacity="0.75"/>
              <stop offset="60%" stopColor="#f8fafc" stopOpacity="0.2"/>
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.5"/>
            </linearGradient>

            {/* Dynamic Multi-Stop Liquid Reaction Flow (Photo Match) */}
            <linearGradient id="flask_reaction_liquid_flow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={liquidColors.top} />
              <stop offset="50%" stopColor={liquidColors.mid} />
              <stop offset="100%" stopColor={liquidColors.bot} />
            </linearGradient>

            <linearGradient id="no2_gas_cloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#451a03" stopOpacity="0.96"/>
              <stop offset="18%" stopColor="#7c2d12" stopOpacity="0.94"/>
              <stop offset="45%" stopColor="#9a3412" stopOpacity="0.92"/>
              <stop offset="72%" stopColor="#c2410c" stopOpacity="0.88"/>
              <stop offset="100%" stopColor="#78350f" stopOpacity="0.95"/>
            </linearGradient>

            <linearGradient id="testtube_water_grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.75"/>
              <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.5"/>
              <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.85"/>
            </linearGradient>

            <linearGradient id="cork_grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d97706"/>
              <stop offset="30%" stopColor="#fde68a"/>
              <stop offset="70%" stopColor="#b45309"/>
              <stop offset="100%" stopColor="#78350f"/>
            </linearGradient>
          </defs>

          {/* ─────────────────────────────────────────────
              1. RETORT STAND & CLAMP (Wide & Heavy-Duty)
          ───────────────────────────────────────────── */}
          {standPlaced && (
            <g
              id="stand_assembly"
              data-wbitem="stand"
              onPointerDown={(e) => handlePointerDown("stand", e)}
              className="cursor-grab active:cursor-grabbing"
            >
              {/* Heavy Cast-Iron Base */}
              <rect x={standPos.x} y={standPos.y + 440} width="160" height="24" rx="4" fill="url(#iron_base_grad)" stroke="#0f172a" strokeWidth="1.5"/>
              <rect x={standPos.x + 4} y={standPos.y + 442} width="152" height="4" rx="2" fill="#94a3b8" opacity="0.4"/>
              
              {/* Vertical Steel Support Rod */}
              <rect x={standPos.x + 34} y={standPos.y} width="14" height="442" rx="3" fill="url(#steel_rod_grad)" stroke="#334155" strokeWidth="1.2"/>

              {/* Attached Clamp on Stand */}
              <g id="stand_clamp">
                {/* Clamp Bosshead Collar on Rod */}
                <rect x={standPos.x + 22} y={standPos.y + 155} width="32" height="24" rx="4" fill="#475569" stroke="#0f172a" strokeWidth="1.5"/>
                <ellipse cx={standPos.x + 16} y={standPos.y + 167} rx="7" ry="11" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5"/>

                {/* Clamp Horizontal Steel Arm / Stick (Extends wide to reach the flask neck) */}
                <rect
                  x={standPos.x + 50}
                  y={standPos.y + 162}
                  width={isFlaskClamped ? (flaskCenterX - (standPos.x + 50)) : 135}
                  height={10}
                  rx={2}
                  fill="url(#steel_rod_grad)"
                  stroke="#1e293b"
                  strokeWidth="1.2"
                />

                {/* Clamp Back Jaws / Holder */}
                <rect
                  x={(isFlaskClamped ? flaskCenterX : standPos.x + 180) - 32}
                  y={standPos.y + 152}
                  width="64"
                  height="30"
                  rx="6"
                  fill="#334155"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                <rect
                  x={(isFlaskClamped ? flaskCenterX : standPos.x + 180) - 24}
                  y={standPos.y + 156}
                  width="48"
                  height="22"
                  rx="4"
                  fill="#1e293b"
                />
              </g>
            </g>
          )}

          {/* ─────────────────────────────────────────────
              2. ROUND-BOTTOM FLASK (/public/assets/materials/round-flask.png)
          ───────────────────────────────────────────── */}
          {flaskPlaced && (
            <g
              id="round_bottom_flask"
              data-wbitem="flask"
              onPointerDown={(e) => handlePointerDown("flask", e)}
              className="cursor-grab active:cursor-grabbing"
            >
              {/* Back subtle glass glow */}
              <circle cx={flaskCenterX} cy={flaskCenterY} r="73" fill="rgba(240, 249, 255, 0.4)" stroke="#94a3b8" strokeWidth="1.2"/>

              {/* Liquid inside spherical bulb (Dynamic multi-stop reaction gradient matching photo) */}
              {flaskLiquidFill > 0 && (
                <g id="flask_liquid">
                  <clipPath id="flask_liquid_clip">
                    <circle cx={flaskCenterX} cy={flaskCenterY} r="71" />
                  </clipPath>
                  <g clipPath="url(#flask_liquid_clip)">
                    {/* Deep bottom liquid fill with dynamic flowing color gradient */}
                    <rect
                      x={flaskCenterX - 85}
                      y={flaskLiquidSurfaceY}
                      width="170"
                      height={Math.max(0, flaskCenterY + 75 - flaskLiquidSurfaceY)}
                      fill="url(#flask_reaction_liquid_flow)"
                    />
                    {/* Liquid surface meniscus */}
                    <ellipse
                      cx={flaskCenterX}
                      cy={flaskLiquidSurfaceY}
                      rx={flaskMeniscusRx}
                      ry={flaskMeniscusRy}
                      fill={liquidColors.top}
                      stroke="rgba(255,255,255,0.75)"
                      strokeWidth="1.8"
                    />
                    {/* Meniscus soft surface highlight */}
                    <ellipse
                      cx={flaskCenterX}
                      cy={flaskLiquidSurfaceY + 0.8}
                      rx={flaskMeniscusRx * 0.94}
                      ry={flaskMeniscusRy * 0.65}
                      fill="none"
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth="1"
                    />

                    {/* Animated reaction bubbles rising from copper at the bottom */}
                    {reactionStarted && !reactionComplete && (
                      <g id="reaction_bubbles">
                        {[
                          { dx: -38, dy: 45, r: 4,   dur: "1.2s", d: "0s" },
                          { dx: -15, dy: 58, r: 5.5, dur: "0.9s", d: "0.2s" },
                          { dx: 10,  dy: 62, r: 4.5, dur: "1.1s", d: "0.4s" },
                          { dx: 28,  dy: 48, r: 4,   dur: "0.8s", d: "0.1s" },
                          { dx: -24, dy: 30, r: 3.5, dur: "1.0s", d: "0.5s" },
                          { dx: 16,  dy: 24, r: 4.5, dur: "0.7s", d: "0.3s" },
                          { dx: -5,  dy: 40, r: 4,   dur: "1.3s", d: "0.6s" },
                          { dx: 2,   dy: 52, r: 5,   dur: "0.85s", d: "0.15s" },
                        ].map((b, i) => (
                          <circle key={i} cx={flaskCenterX + b.dx} cy={flaskCenterY + b.dy} r={b.r} fill="rgba(255,255,255,0.95)" stroke="#60a5fa" strokeWidth="0.8">
                            <animate attributeName="cy" values={(flaskCenterY + b.dy) + ";" + (flaskCenterY + b.dy - 65)} dur={b.dur} begin={b.d} repeatCount="indefinite"/>
                            <animate attributeName="opacity" values="1;0" dur={b.dur} begin={b.d} repeatCount="indefinite"/>
                          </circle>
                        ))}
                      </g>
                    )}

                    {/* Copper metal turnings */}
                    {copperAdded && copperRemaining > 0 && (
                      <g id="copper_turnings_swirl" transform={"translate(" + (flaskCenterX - 24) + ", " + (flaskCenterY + 38) + ")"}>
                        {Array.from({ length: Math.ceil(copperRemaining * 4) }).map((_, i) => (
                          <path
                            key={i}
                            d={"M " + (i * 3 - 14) + " " + (Math.sin(i * 1.5) * 6 + 10) + " Q " + (i * 3 - 9) + " " + (Math.sin(i * 1.5) * 6) + " " + (i * 3 - 4) + " " + (Math.sin(i * 1.5) * 6 + 10)}
                            fill="none"
                            stroke="#ea580c"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        ))}
                      </g>
                    )}
                  </g>
                </g>
              )}

              {/* Dense Reddish-Brown NO2 Gas (In Upper Headspace & Neck Above Liquid - Photo Match) */}
              {reactionStarted && (
                <g id="dense_no2_gas" opacity={getGasOpacity()} style={{ transition: "opacity 1.2s ease" }}>
                  <clipPath id="flask_gas_headspace_clip">
                    {/* Upper dome of bulb above liquid meniscus (y <= flaskCenterY - 10) */}
                    <path
                      d={`M ${flaskCenterX - 69} ${flaskCenterY - 10} A 71 71 0 0 1 ${flaskCenterX + 69} ${flaskCenterY - 10} Z`}
                    />
                    {/* Cylindrical flask neck */}
                    <rect
                      x={flaskCenterX - 23}
                      y={flaskNeckTopY + 2}
                      width="46"
                      height="110"
                      rx="2"
                    />
                    {/* Smooth transition wedge between neck and bulb */}
                    <polygon
                      points={`${flaskCenterX - 23},${flaskCenterY - 65} ${flaskCenterX + 23},${flaskCenterY - 65} ${flaskCenterX + 55},${flaskCenterY - 35} ${flaskCenterX - 55},${flaskCenterY - 35}`}
                    />
                  </clipPath>
                  <g clipPath="url(#flask_gas_headspace_clip)">
                    {/* Base dense reddish-brown gas layer in headspace */}
                    <rect
                      x={flaskCenterX - 85}
                      y={flaskNeckTopY}
                      width="170"
                      height={flaskCenterY - flaskNeckTopY - 6}
                      fill="url(#no2_gas_cloud)"
                    />
                    {/* Billowing NO2 gas in upper bulb */}
                    <circle cx={flaskCenterX - 14} cy={flaskCenterY - 35} r="38" fill="#541c09" opacity="0.85">
                      <animate attributeName="r" values="30;46;30" dur="3s" repeatCount="indefinite"/>
                    </circle>
                    <circle cx={flaskCenterX + 18} cy={flaskCenterY - 45} r="34" fill="#7c2d12" opacity="0.88">
                      <animate attributeName="r" values="26;42;26" dur="2.5s" repeatCount="indefinite"/>
                    </circle>
                    {/* Billowing NO2 gas in neck */}
                    <ellipse cx={flaskCenterX - 2} cy={flaskCenterY - 95} rx="18" ry="24" fill="#541c09" opacity="0.85">
                      <animate attributeName="cy" values={`${flaskCenterY - 85};${flaskCenterY - 115};${flaskCenterY - 85}`} dur="2.8s" repeatCount="indefinite"/>
                    </ellipse>
                    <ellipse cx={flaskCenterX + 3} cy={flaskCenterY - 130} rx="16" ry="20" fill="#7c2d12" opacity="0.85">
                      <animate attributeName="cy" values={`${flaskCenterY - 115};${flaskCenterY - 145};${flaskCenterY - 115}`} dur="2.2s" repeatCount="indefinite"/>
                    </ellipse>
                  </g>
                </g>
              )}

              {/* Authentic Glass Flask Image with multiply blending so chemicals show brilliantly inside */}
              <image
                href="/assets/materials/round-flask.png"
                x={flaskCenterX - 130}
                y={flaskCenterY - 174}
                width="260"
                height="260"
                preserveAspectRatio="xMidYMid meet"
                style={{
                  mixBlendMode: "multiply",
                  filter: "contrast(1.1) brightness(1.05)",
                  pointerEvents: "none"
                }}
              />

              {/* Realistic glass specular highlight over the liquid */}
              <path
                d={"M " + (flaskCenterX - 55) + " " + (flaskCenterY - 20) + " A 70 70 0 0 0 " + (flaskCenterX - 25) + " " + (flaskCenterY + 60)}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.75"
                pointerEvents="none"
              />
              <ellipse
                cx={flaskCenterX - 28}
                cy={flaskCenterY - 20}
                rx="22"
                ry="36"
                fill="url(#front_glass_glint)"
                transform={"rotate(-28 " + (flaskCenterX - 28) + " " + (flaskCenterY - 20) + ")"}
                pointerEvents="none"
              />

              {/* 3. FRONT CLAMP JAWS (Grips securely OVER the flask neck when clamped) */}
              {isFlaskClamped && (
                <g id="clamp_front_collar">
                  {/* Heavy Steel Clamp Front Bracket */}
                  <rect
                    x={flaskCenterX - 30}
                    y={standPos.y + 154}
                    width="60"
                    height="26"
                    rx="5"
                    fill="#475569"
                    stroke="#0f172a"
                    strokeWidth="1.8"
                  />
                  <rect
                    x={flaskCenterX - 22}
                    y={standPos.y + 158}
                    width="44"
                    height="18"
                    rx="3"
                    fill="#334155"
                  />
                  {/* Tightening Thumbscrew on right side */}
                  <rect
                    x={flaskCenterX + 30}
                    y={standPos.y + 160}
                    width="14"
                    height="14"
                    rx="2"
                    fill="#94a3b8"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />
                  <ellipse
                    cx={flaskCenterX + 44}
                    cy={standPos.y + 167}
                    rx="4"
                    ry="8"
                    fill="#64748b"
                    stroke="#1e293b"
                    strokeWidth="1.2"
                  />
                </g>
              )}

              {/* 4. CORK & DELIVERY TUBE (Fits neck precisely, tilts right and moves up safely inside test tube when copper is added) */}
              {deliveryTubeConnected && (
                <g
                  id="delivery_tube_and_cork"
                  data-wbitem="delivery_tube"
                  style={{
                    transform: pouring?.type === "copperTurnings" ? "translate(8px, -45px) rotate(6.5deg)" : "translate(0px, 0px) rotate(0deg)",
                    transformOrigin: `${tubeEndX}px ${testTubePos.y + 40}px`,
                    transition: "transform 0.6s cubic-bezier(0.34, 1.4, 0.64, 1)",
                  }}
                >
                  {/* Cork Top rim/cap */}
                  <ellipse
                    cx={flaskCenterX}
                    cy={flaskNeckTopY - 1}
                    rx="24"
                    ry="5.5"
                    fill="url(#cork_grad)"
                    stroke="#78350f"
                    strokeWidth="1.2"
                  />
                  {/* Cork Body fitting into the flask neck */}
                  <polygon
                    points={`${flaskCenterX - 23},${flaskNeckTopY - 1} ${flaskCenterX + 23},${flaskNeckTopY - 1} ${flaskCenterX + 18},${flaskNeckTopY + 30} ${flaskCenterX - 18},${flaskNeckTopY + 30}`}
                    fill="url(#cork_grad)"
                    stroke="#78350f"
                    strokeWidth="1.2"
                  />
                  {/* Cork Bottom rounded curve */}
                  <ellipse
                    cx={flaskCenterX}
                    cy={flaskNeckTopY + 30}
                    rx="18"
                    ry="4"
                    fill="#92400e"
                    opacity="0.85"
                  />
                  {/* Cork Top bore hole for glass tube */}
                  <ellipse
                    cx={flaskCenterX}
                    cy={flaskNeckTopY - 1}
                    rx="6"
                    ry="2.2"
                    fill="#451a03"
                  />

                  {/* Glass Delivery Tube */}
                  <path
                    d={"M " + tubeStartX + " " + tubeStartY + " L " + tubeStartX + " " + (standPos.y + 40) + " Q " + tubeStartX + " " + (standPos.y + 10) + " " + (tubeStartX + 40) + " " + (standPos.y + 10) + " L " + (tubeEndX - 40) + " " + (standPos.y + 10) + " Q " + tubeEndX + " " + (standPos.y + 10) + " " + tubeEndX + " " + (standPos.y + 60) + " L " + tubeEndX + " " + tubeEndY}
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d={"M " + tubeStartX + " " + tubeStartY + " L " + tubeStartX + " " + (standPos.y + 40) + " Q " + tubeStartX + " " + (standPos.y + 10) + " " + (tubeStartX + 40) + " " + (standPos.y + 10) + " L " + (tubeEndX - 40) + " " + (standPos.y + 10) + " Q " + tubeEndX + " " + (standPos.y + 10) + " " + tubeEndX + " " + (standPos.y + 60) + " L " + tubeEndX + " " + tubeEndY}
                    fill="none"
                    stroke={reactionStarted ? "rgba(180, 83, 9, 0.75)" : "rgba(255, 255, 255, 0.7)"}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {reactionStarted && (
                    <path
                      d={"M " + tubeStartX + " " + tubeStartY + " L " + tubeStartX + " " + (standPos.y + 40) + " Q " + tubeStartX + " " + (standPos.y + 10) + " " + (tubeStartX + 40) + " " + (standPos.y + 10) + " L " + (tubeEndX - 40) + " " + (standPos.y + 10) + " Q " + tubeEndX + " " + (standPos.y + 10) + " " + tubeEndX + " " + (standPos.y + 60) + " L " + tubeEndX + " " + tubeEndY}
                      fill="none"
                      stroke="#c2410c"
                      strokeWidth="4"
                      strokeDasharray="12,16"
                      opacity="0.95"
                    >
                      <animate attributeName="stroke-dashoffset" values="100;0" dur="1.2s" repeatCount="indefinite"/>
                    </path>
                  )}
                </g>
              )}
            </g>
          )}

          {/* ─────────────────────────────────────────────
              3. TEST TUBE APPARATUS
          ───────────────────────────────────────────── */}
          {testTubePlaced && (
            <g
              id="test_tube_apparatus"
              data-wbitem="test_tube"
              onPointerDown={(e) => handlePointerDown("testTube", e)}
              className="cursor-grab active:cursor-grabbing"
            >
              <g id="test_tube_metal_stand">
                <ellipse cx={testTubePos.x + 18} cy={testTubePos.y + 125} rx={21} ry={6} fill="none" stroke="#64748b" strokeWidth="3"/>
                <line x1={testTubePos.x + 39} y1={testTubePos.y + 125} x2={testTubePos.x + 115} y2={testTubePos.y + 125} stroke="#94a3b8" strokeWidth="4"/>
                <rect x={testTubePos.x + 108} y={testTubePos.y + 115} width="16" height="20" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1"/>
                <rect x={testTubePos.x + 112} y={testTubePos.y + 30} width="8" height="280" rx="2" fill="url(#steel_rod_grad)" stroke="#334155" strokeWidth="1"/>
                <rect x={testTubePos.x + 80} y={testTubePos.y + 305} width="72" height="14" rx="3" fill="url(#iron_base_grad)" stroke="#1e293b" strokeWidth="1"/>
              </g>

              {/* Glass Test Tube Body */}
              <path
                d={"M " + testTubePos.x + " " + testTubePos.y + " L " + testTubePos.x + " " + (testTubePos.y + 200) + " A 18 18 0 0 0 " + (testTubePos.x + 36) + " " + (testTubePos.y + 200) + " L " + (testTubePos.x + 36) + " " + testTubePos.y + " Z"}
                fill="url(#real_glass_tube)"
                stroke="#94a3b8"
                strokeWidth="1.8"
              />
              <ellipse cx={testTubePos.x + 18} cy={testTubePos.y} rx="18" ry="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5"/>

              {/* Distilled Water in Test Tube */}
              {testTubeWaterFill > 0 && (
                <g id="test_tube_water">
                  <path
                    d={"M " + (testTubePos.x + 1) + " " + testTubeWaterSurfaceY + " L " + (testTubePos.x + 1) + " " + (testTubePos.y + 200) + " A 17 17 0 0 0 " + (testTubePos.x + 35) + " " + (testTubePos.y + 200) + " L " + (testTubePos.x + 35) + " " + testTubeWaterSurfaceY + " Z"}
                    fill="url(#testtube_water_grad)"
                  />
                  <ellipse cx={testTubePos.x + 18} cy={testTubeWaterSurfaceY} rx="17" ry="3.5" fill="#bae6fd" opacity="0.9"/>

                  {reactionStarted && (
                    <g id="test_tube_gas_bubbles">
                      <circle cx={testTubePos.x + 14} cy={testTubePos.y + 180} r="3" fill="#fde68a" opacity="0.9">
                        <animate attributeName="cy" values={(testTubePos.y + 190) + ";" + testTubeWaterSurfaceY} dur="0.8s" repeatCount="indefinite"/>
                      </circle>
                      <circle cx={testTubePos.x + 22} cy={testTubePos.y + 170} r="3.5" fill="#fed7aa" opacity="0.9">
                        <animate attributeName="cy" values={(testTubePos.y + 185) + ";" + testTubeWaterSurfaceY} dur="0.6s" repeatCount="indefinite"/>
                      </circle>
                    </g>
                  )}
                </g>
              )}

              {/* Glass Wool Stopper/Plug Closing the Top of the Test Tube */}
              {glassWoolAdded && (
                <g id="test_tube_glass_wool_top">
                  {/* Glass wool plug body closing the top of test tube */}
                  <path
                    d={`M ${testTubePos.x + 1} ${testTubePos.y + 36} L ${testTubePos.x + 1} ${testTubePos.y + 2} Q ${testTubePos.x - 4} ${testTubePos.y - 6} ${testTubePos.x + 8} ${testTubePos.y - 10} Q ${testTubePos.x + 18} ${testTubePos.y - 12} ${testTubePos.x + 28} ${testTubePos.y - 10} Q ${testTubePos.x + 40} ${testTubePos.y - 6} ${testTubePos.x + 35} ${testTubePos.y + 2} L ${testTubePos.x + 35} ${testTubePos.y + 36} Z`}
                    fill="#f8fafc"
                    opacity="0.94"
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />
                  {/* Fibrous fluff overflowing the top rim */}
                  <ellipse cx={testTubePos.x + 18} cy={testTubePos.y - 4} rx="20" ry="8" fill="#ffffff" opacity="0.95" stroke="#cbd5e1" strokeWidth="1" />
                  <ellipse cx={testTubePos.x + 18} cy={testTubePos.y + 36} rx="16" ry="4" fill="#e2e8f0" opacity="0.9" />

                  {/* Fibrous strand patterns across the wool plug */}
                  <path d={`M ${testTubePos.x + 4} ${testTubePos.y - 2} Q ${testTubePos.x + 18} ${testTubePos.y - 8} ${testTubePos.x + 32} ${testTubePos.y - 1}`} fill="none" stroke="#94a3b8" strokeWidth="1.4" opacity="0.8"/>
                  <path d={`M ${testTubePos.x + 3} ${testTubePos.y + 10} Q ${testTubePos.x + 18} ${testTubePos.y + 4} ${testTubePos.x + 33} ${testTubePos.y + 12}`} fill="none" stroke="#64748b" strokeWidth="1.2" opacity="0.7"/>
                  <path d={`M ${testTubePos.x + 4} ${testTubePos.y + 22} Q ${testTubePos.x + 18} ${testTubePos.y + 28} ${testTubePos.x + 32} ${testTubePos.y + 20}`} fill="none" stroke="#94a3b8" strokeWidth="1.4" opacity="0.8"/>
                  <path d={`M ${testTubePos.x + 6} ${testTubePos.y + 30} Q ${testTubePos.x + 18} ${testTubePos.y + 24} ${testTubePos.x + 30} ${testTubePos.y + 32}`} fill="none" stroke="#cbd5e1" strokeWidth="1.6"/>
                </g>
              )}

              {reactionStarted && (
                <path
                  d={"M " + (testTubePos.x + 1) + " " + (testTubePos.y + 36) + " L " + (testTubePos.x + 1) + " " + (testTubePos.y + 140) + " L " + (testTubePos.x + 35) + " " + (testTubePos.y + 140) + " L " + (testTubePos.x + 35) + " " + (testTubePos.y + 36) + " Z"}
                  fill="url(#no2_gas_cloud)"
                  opacity={Math.min(0.85, gasIntensity * 0.9)}
                />
              )}
            </g>
          )}

          {/* ─────────────────────────────────────────────
              4. REALISTIC POURING & DROPPING ANIMATIONS
                 Phases: tilting (0->500ms) | pouring (500->2200ms) | resetting (2200->2800ms)
                 Bottles positioned on the RIGHT side, tilting to the LEFT
          ───────────────────────────────────────────── */}
          {pouring?.type === "distH2O" && (
            <g id="water_pouring_animation" transform={`translate(${testTubePos.x + 56}, ${testTubePos.y - 120})`}>
              {/* Tilting Water Bottle (Right side tilting left, standard intact bottle) */}
              <g
                transform={pouring.phase === "tilting" || pouring.phase === "pouring" ? "rotate(-50 50.4 120)" : "rotate(0 50.4 120)"}
                style={{
                  transition: pouring.phase === "tilting" ? "transform 0.45s cubic-bezier(0.2, 0.8, 0.4, 1)" : (pouring.phase === "resetting" ? "transform 0.55s ease-in-out" : "none")
                }}
              >
                <ChemicalBottleSVG type="distH2O" size="large" scale={1.2}/>
              </g>

              {/* Realistic Downward Water Stream starting from outer edge of bottle */}
              {pouring.phase === "pouring" && (
                <>
                  {/* Outer fluid body */}
                  <path
                    d="M -38 68 C -45 84, -42 105, -38 120"
                    fill="none"
                    stroke="rgba(186, 230, 253, 0.95)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  {/* Inner crystalline highlight stream */}
                  <path
                    d="M -38 68 C -45 84, -42 105, -38 120"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    opacity="0.9"
                  />

                  {/* 3 Droplet circles below stream end point with staggered pulse */}
                  {[0, 1, 2].map(drop => (
                    <circle
                      key={drop}
                      cx={-38 + (drop * 2 - 2)}
                      cy={120 + drop * 10}
                      r={Math.max(1.5, 3 + drop * 0.6)}
                      fill={getStreamColor("distH2O")}
                      opacity="0.9"
                      style={{ animation: `dropletPulse ${0.8 + drop * 0.2}s ease-in-out infinite` }}
                    />
                  ))}
                </>
              )}
            </g>
          )}

          {pouring?.type === "concHNO3" && (
            <g id="acid_pouring_animation" transform={`translate(${flaskCenterX + 38}, ${flaskNeckTopY - 120})`}>
              {/* Tilting Acid Bottle (Right side tilting left, standard intact bottle) */}
              <g
                transform={pouring.phase === "tilting" || pouring.phase === "pouring" ? "rotate(-50 50.4 120)" : "rotate(0 50.4 120)"}
                style={{
                  transition: pouring.phase === "tilting" ? "transform 0.45s cubic-bezier(0.2, 0.8, 0.4, 1)" : (pouring.phase === "resetting" ? "transform 0.55s ease-in-out" : "none")
                }}
              >
                <ChemicalBottleSVG type="concHNO3" size="large" scale={1.2}/>
              </g>

              {/* Realistic Straw-Yellow Acid Stream starting from outer edge of bottle */}
              {pouring.phase === "pouring" && (
                <>
                  {/* Outer fluid body */}
                  <path
                    d="M -38 68 C -45 84, -42 105, -38 120"
                    fill="none"
                    stroke="rgba(254, 240, 138, 0.95)"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {/* Inner golden/white highlight stream */}
                  <path
                    d="M -38 68 C -45 84, -42 105, -38 120"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    opacity="0.9"
                  />

                  {/* 3 Droplet circles below stream end point */}
                  {[0, 1, 2].map(drop => (
                    <circle
                      key={drop}
                      cx={-38 + (drop * 2 - 2)}
                      cy={120 + drop * 12}
                      r={Math.max(1.5, 3 + drop * 0.6)}
                      fill={getStreamColor("concHNO3")}
                      opacity="0.9"
                      style={{ animation: `dropletPulse ${0.8 + drop * 0.2}s ease-in-out infinite` }}
                    />
                  ))}
                </>
              )}
            </g>
          )}

          {/* Realistic Copper Dropping Animation with particles falling into the flask */}
          {pouring?.type === "copperTurnings" && (
            <g id="copper_pouring_animation">
              {/* Tilted copper bottle on the right, tilting to the left above open flask mouth */}
              <g
                transform={`translate(${flaskCenterX + 38}, ${flaskNeckTopY - 120}) ${pouring.phase === "tilting" || pouring.phase === "pouring" ? "rotate(-50 50.4 120)" : "rotate(0 50.4 120)"}`}
                style={{
                  transition: pouring.phase === "tilting" ? "transform 0.45s cubic-bezier(0.2, 0.8, 0.4, 1)" : (pouring.phase === "resetting" ? "transform 0.55s ease-in-out" : "none")
                }}
              >
                <ChemicalBottleSVG type="copperTurnings" size="large" scale={1.25}/>
              </g>

              {/* Cascading copper turnings tumbling out from outer edge of bottle */}
              {pouring.phase === "pouring" && (
                <g id="falling_copper_stream">
                  {[
                    { dx: 0,   startY: flaskNeckTopY - 52, endY: flaskCenterY + 45, dur: "0.65s", delay: "0s",    rot: "0;360",  c: "#ea580c", s: 1.1 },
                    { dx: -7,  startY: flaskNeckTopY - 49, endY: flaskCenterY + 48, dur: "0.60s", delay: "0.10s", rot: "45;405",  c: "#c2410c", s: 0.95 },
                    { dx: 6,   startY: flaskNeckTopY - 54, endY: flaskCenterY + 42, dur: "0.70s", delay: "0.20s", rot: "90;450",  c: "#b45309", s: 1.15 },
                    { dx: -4,  startY: flaskNeckTopY - 46, endY: flaskCenterY + 46, dur: "0.58s", delay: "0.30s", rot: "20;380",  c: "#ea580c", s: 0.9 },
                    { dx: 5,   startY: flaskNeckTopY - 44, endY: flaskCenterY + 50, dur: "0.62s", delay: "0.40s", rot: "70;430",  c: "#d97706", s: 1.05 },
                    { dx: -2,  startY: flaskNeckTopY - 41, endY: flaskCenterY + 44, dur: "0.56s", delay: "0.50s", rot: "110;470", c: "#c2410c", s: 1.0 },
                    { dx: 3,   startY: flaskNeckTopY - 38, endY: flaskCenterY + 47, dur: "0.64s", delay: "0.05s", rot: "35;395",  c: "#9a3412", s: 1.1 },
                    { dx: -6,  startY: flaskNeckTopY - 36, endY: flaskCenterY + 45, dur: "0.61s", delay: "0.15s", rot: "80;440",  c: "#ea580c", s: 0.95 },
                  ].map((p, i) => (
                    <g key={i}>
                      <path
                        d="M -5 -3 Q 0 -6 5 -3 Q 7 2 3 5 Q -3 6 -5 1 Z"
                        fill={p.c}
                        stroke="#431407"
                        strokeWidth="0.8"
                        transform={`scale(${p.s})`}
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          values={p.rot}
                          dur={p.dur}
                          begin={p.delay}
                          repeatCount="indefinite"
                        />
                      </path>
                      <animateTransform
                        attributeName="transform"
                        type="translate"
                        values={`${flaskCenterX + p.dx}, ${p.startY}; ${flaskCenterX + p.dx + (i % 2 === 0 ? 2 : -2)}, ${p.endY}`}
                        dur={p.dur}
                        begin={p.delay}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0; 1; 1; 0.9; 0"
                        keyTimes="0; 0.08; 0.75; 0.92; 1"
                        dur={p.dur}
                        begin={p.delay}
                        repeatCount="indefinite"
                      />
                    </g>
                  ))}

                  {/* 3 Settling copper pulses at the bottom of flask */}
                  {[0, 1, 2].map(drop => (
                    <circle
                      key={drop}
                      cx={flaskCenterX + (drop * 10 - 10)}
                      cy={flaskCenterY + 48 + (drop * 3)}
                      r={Math.max(1.5, 3 + drop * 0.6)}
                      fill={getStreamColor("copperTurnings")}
                      opacity="0.9"
                      style={{ animation: `dropletPulse ${0.8 + drop * 0.2}s ease-in-out infinite` }}
                    />
                  ))}
                </g>
              )}
            </g>
          )}
        </svg>
      </div>

      {/* ── 3D Molecular Viewer Modal ── */}
      {showMoleculeViewer && (
        <MolecularViewer3D
          beakerState={{
            hasWater: true,
            hasHNO3: nitricAcidAdded,
            hasCu: copperAdded,
          }}
          onClose={() => setShowMoleculeViewer(false)}
        />
      )}

      <style>{`
        @keyframes molPulse {
          0%   { transform: scale(1);    opacity: 0.7; }
          70%  { transform: scale(1.55); opacity: 0; }
          100% { transform: scale(1.55); opacity: 0; }
        }
        @keyframes dropletPulse {
          0%   { transform: translateY(0)    scale(0.7); opacity: 0.2; }
          30%  { transform: translateY(10px) scale(1);   opacity: 1;   }
          100% { transform: translateY(32px) scale(0.6); opacity: 0;   }
        }
        .mol-viewer-btn:hover {
          transform: scale(1.12);
          box-shadow: 0 6px 22px rgba(21,101,192,0.65) !important;
        }
      `}</style>
    </div>
  );
}

export function CopperRodSVG({ width = 24, height = 180 }) {
  return <div style={{ width, height, background: "#ea580c", borderRadius: 3 }} />;
}
export function IronKeySVG({ width = 44, height = 110 }) {
  return <div style={{ width, height, background: "#64748b", borderRadius: 3 }} />;
}
export function SandpaperSVG({ width = 60, height = 48 }) {
  return <div style={{ width, height, background: "#d97706", borderRadius: 3 }} />;
}
export function GlassRodSVG({ width = 24, height = 120 }) {
  return <div style={{ width, height, background: "#93c5fd", borderRadius: 3 }} />;
}
