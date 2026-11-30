// MolecularViewer3D.js
// Dark-themed 3D molecular viewer using Three.js + OrbitControls
// Displays the correct molecule based on what's in the beaker.

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

/* ─────────────────────────────────────────────────────────
   ATOM SPECIES METADATA (CPK palette)
───────────────────────────────────────────────────────── */
const ATOM_SPECIES = {
  Cu: {
    name: "Copper", symbol: "Cu²⁺", color: 0x2A7FFF, radius: 0.72,
    cpkRadius: 0.95, atNum: 29, oxState: "+2",
    coord: "Octahedral (Jahn-Teller)", role: "Central Coordination Cation",
    hex: "#2A7FFF",
  },
  S: {
    name: "Sulfur", symbol: "S⁶⁺", color: 0xFFD700, radius: 0.54,
    cpkRadius: 0.85, atNum: 16, oxState: "+6",
    coord: "Tetrahedral", role: "Anion Center (SO₄²⁻)",
    hex: "#FFD700",
  },
  O: {
    name: "Oxygen", symbol: "O²⁻", color: 0xFF3333, radius: 0.44,
    cpkRadius: 0.65, atNum: 8, oxState: "-2",
    coord: "Varies", role: "Ligand / Anion",
    hex: "#FF3333",
  },
  H: {
    name: "Hydrogen", symbol: "H⁺", color: 0xDDDDDD, radius: 0.28,
    cpkRadius: 0.40, atNum: 1, oxState: "+1",
    coord: "Single bond", role: "Water Molecule",
    hex: "#DDDDDD",
  },
  N: {
    name: "Nitrogen", symbol: "N", color: 0x4455FF, radius: 0.40,
    cpkRadius: 0.60, atNum: 7, oxState: "varies",
    coord: "Tetrahedral", role: "Acid Component",
    hex: "#4455FF",
  },
};

/* ─────────────────────────────────────────────────────────
   MOLECULE PRESETS – keyed by beaker state combination
   Each preset: { label, formula, atoms[], bonds[], hbonds[], info }
───────────────────────────────────────────────────────── */
const MOLECULES = {

  // ── Pure water ─────────────────────────────────────────
  water: {
    label: "Distilled Water",
    formula: "H₂O",
    structure: "Polar Covalent",
    info: "Water molecules form an extended hydrogen-bond network. The bent geometry (104.5°) arises from two lone pairs on oxygen.",
    atoms: [
      { id: 0, elem: "O", pos: [0, 0, 0] },
      { id: 1, elem: "H", pos: [0.96,  0.0, 0.0] },
      { id: 2, elem: "H", pos: [-0.25, 0.93, 0.0] },
      { id: 3, elem: "O", pos: [0, 0, 3.2] },
      { id: 4, elem: "H", pos: [0.96,  0.0, 3.2] },
      { id: 5, elem: "H", pos: [-0.25, 0.93, 3.2] },
      { id: 6, elem: "O", pos: [3.0, 0, 1.6] },
      { id: 7, elem: "H", pos: [3.96,  0.0, 1.6] },
      { id: 8, elem: "H", pos: [2.75, 0.93, 1.6] },
    ],
    bonds: [
      { from: 0, to: 1, type: "covalent" },
      { from: 0, to: 2, type: "covalent" },
      { from: 3, to: 4, type: "covalent" },
      { from: 3, to: 5, type: "covalent" },
      { from: 6, to: 7, type: "covalent" },
      { from: 6, to: 8, type: "covalent" },
    ],
    hbonds: [
      { from: 1, to: 3 },
      { from: 4, to: 6 },
    ],
  },

  // ── CuSO₄ powder (crystalline solid) ──────────────────
  cuso4Powder: {
    label: "Copper Sulfate Powder",
    formula: "CuSO₄ (s)",
    structure: "Crystalline Ionic Solid",
    info: "Anhydrous CuSO₄ is a white powder. Cu²⁺ and SO₄²⁻ ions are held in a crystal lattice by ionic bonds.",
    atoms: [
      { id: 0, elem: "Cu", pos: [0, 0, 0] },
      { id: 1, elem: "S",  pos: [0, 2.8, 0] },
      { id: 2, elem: "O",  pos: [0, 1.55, 0] },
      { id: 3, elem: "O",  pos: [1.15, 3.24, 0.66] },
      { id: 4, elem: "O",  pos: [-1.15, 3.24, 0.66] },
      { id: 5, elem: "O",  pos: [0, 3.24, -1.32] },
      // Second formula unit
      { id: 6, elem: "Cu", pos: [4.0, 0, 0] },
      { id: 7, elem: "S",  pos: [4.0, 2.8, 0] },
      { id: 8, elem: "O",  pos: [4.0, 1.55, 0] },
      { id: 9, elem: "O",  pos: [5.15, 3.24, 0.66] },
      { id: 10, elem: "O", pos: [2.85, 3.24, 0.66] },
      { id: 11, elem: "O", pos: [4.0, 3.24, -1.32] },
    ],
    bonds: [
      { from: 0, to: 2, type: "ionic" },
      { from: 1, to: 2, type: "covalent" },
      { from: 1, to: 3, type: "covalent" },
      { from: 1, to: 4, type: "covalent" },
      { from: 1, to: 5, type: "covalent" },
      { from: 6, to: 8, type: "ionic" },
      { from: 7, to: 8, type: "covalent" },
      { from: 7, to: 9, type: "covalent" },
      { from: 7, to: 10, type: "covalent" },
      { from: 7, to: 11, type: "covalent" },
    ],
    hbonds: [],
  },

  // ── CuSO₄ in water (not yet stirred) ─────────────────
  cuso4Unstirred: {
    label: "CuSO₄ Powder in Water",
    formula: "CuSO₄ (s) + H₂O",
    structure: "Partially Dissolved",
    info: "CuSO₄ crystals are beginning to dissolve. The pale blue colour intensifies as Cu²⁺ ions are released into solution.",
    atoms: [
      { id: 0, elem: "Cu", pos: [0, 0, 0] },
      { id: 1, elem: "S",  pos: [0, 2.8, 0] },
      { id: 2, elem: "O",  pos: [0, 1.55, 0] },
      { id: 3, elem: "O",  pos: [1.15, 3.24, 0.66] },
      { id: 4, elem: "O",  pos: [-1.15, 3.24, 0.66] },
      { id: 5, elem: "O",  pos: [0, 3.24, -1.32] },
      // Water molecules nearby
      { id: 6, elem: "O",  pos: [3.0, 0.5, 1.5] },
      { id: 7, elem: "H",  pos: [3.96, 0.5, 1.5] },
      { id: 8, elem: "H",  pos: [2.75, 1.43, 1.5] },
      { id: 9, elem: "O",  pos: [-2.8, 0.5, 0] },
      { id: 10, elem: "H", pos: [-3.76, 0.5, 0] },
      { id: 11, elem: "H", pos: [-2.55, 1.43, 0] },
    ],
    bonds: [
      { from: 0, to: 2, type: "ionic" },
      { from: 1, to: 2, type: "covalent" },
      { from: 1, to: 3, type: "covalent" },
      { from: 1, to: 4, type: "covalent" },
      { from: 1, to: 5, type: "covalent" },
      { from: 6, to: 7, type: "covalent" },
      { from: 6, to: 8, type: "covalent" },
      { from: 9, to: 10, type: "covalent" },
      { from: 9, to: 11, type: "covalent" },
    ],
    hbonds: [{ from: 7, to: 3 }],
  },

  // ── CuSO₄ (aq) – stirred solution ───────────────────
  cuso4Solution: {
    label: "Copper Sulfate Solution",
    formula: "CuSO₄ (aq)",
    structure: "Aqueous Ions — [Cu(H₂O)₄]²⁺",
    info: "In water Cu²⁺ is coordinated by four water molecules in a square-planar arrangement plus two axial water molecules giving an octahedral complex (Jahn-Teller distorted).",
    atoms: [
      // Central Cu with 4 equatorial water oxygens
      { id: 0, elem: "Cu", pos: [0, 0, 0] },
      { id: 1, elem: "O",  pos: [1.96, 0, 0],  type: "eq_water" },
      { id: 2, elem: "O",  pos: [-1.96, 0, 0], type: "eq_water" },
      { id: 3, elem: "O",  pos: [0, 0, 1.96],  type: "eq_water" },
      { id: 4, elem: "O",  pos: [0, 0, -1.96], type: "eq_water" },
      // H atoms on equatorial waters
      { id: 5, elem: "H",  pos: [2.52, 0.62, 0] },
      { id: 6, elem: "H",  pos: [2.52, -0.62, 0] },
      { id: 7, elem: "H",  pos: [-2.52, 0.62, 0] },
      { id: 8, elem: "H",  pos: [-2.52, -0.62, 0] },
      { id: 9, elem: "H",  pos: [0, 0.62, 2.52] },
      { id: 10, elem: "H", pos: [0, -0.62, 2.52] },
      { id: 11, elem: "H", pos: [0, 0.62, -2.52] },
      { id: 12, elem: "H", pos: [0, -0.62, -2.52] },
      // Sulfate group
      { id: 13, elem: "S",  pos: [0, 3.8, 0] },
      { id: 14, elem: "O",  pos: [0, 2.42, 0], type: "ax_sulfate" },
      { id: 15, elem: "O",  pos: [1.25, 4.26, 0.72] },
      { id: 16, elem: "O",  pos: [-1.25, 4.26, 0.72] },
      { id: 17, elem: "O",  pos: [0, 4.26, -1.44] },
    ],
    bonds: [
      { from: 0, to: 1, type: "coordination" },
      { from: 0, to: 2, type: "coordination" },
      { from: 0, to: 3, type: "coordination" },
      { from: 0, to: 4, type: "coordination" },
      { from: 0, to: 14, type: "axial" },
      { from: 1, to: 5, type: "covalent" },
      { from: 1, to: 6, type: "covalent" },
      { from: 2, to: 7, type: "covalent" },
      { from: 2, to: 8, type: "covalent" },
      { from: 3, to: 9, type: "covalent" },
      { from: 3, to: 10, type: "covalent" },
      { from: 4, to: 11, type: "covalent" },
      { from: 4, to: 12, type: "covalent" },
      { from: 13, to: 14, type: "covalent" },
      { from: 13, to: 15, type: "covalent" },
      { from: 13, to: 16, type: "covalent" },
      { from: 13, to: 17, type: "covalent" },
    ],
    hbonds: [
      { from: 5, to: 15 },
      { from: 9, to: 17 },
    ],
  },

  // ── CuSO₄ + H₂SO₄ solution ───────────────────────────
  cuso4H2so4: {
    label: "CuSO₄ + H₂SO₄ Solution",
    formula: "[Cu(H₂O)₄]SO₄ + H₂SO₄ (aq)",
    structure: "Acidified Ionic Solution",
    info: "H₂SO₄ increases ionic strength and conductivity. Additional SO₄²⁻ and H⁺ ions are present alongside the copper complex.",
    atoms: [
      // [Cu(H₂O)₄]²⁺ complex
      { id: 0, elem: "Cu", pos: [0, 0, 0] },
      { id: 1, elem: "O",  pos: [1.96, 0, 0] },
      { id: 2, elem: "O",  pos: [-1.96, 0, 0] },
      { id: 3, elem: "O",  pos: [0, 0, 1.96] },
      { id: 4, elem: "O",  pos: [0, 0, -1.96] },
      { id: 5, elem: "H",  pos: [2.52, 0.62, 0] },
      { id: 6, elem: "H",  pos: [2.52, -0.62, 0] },
      { id: 7, elem: "H",  pos: [-2.52, 0.62, 0] },
      { id: 8, elem: "H",  pos: [-2.52, -0.62, 0] },
      { id: 9, elem: "H",  pos: [0, 0.62, 2.52] },
      { id: 10, elem: "H", pos: [0, -0.62, 2.52] },
      { id: 11, elem: "H", pos: [0, 0.62, -2.52] },
      { id: 12, elem: "H", pos: [0, -0.62, -2.52] },
      // Main sulfate
      { id: 13, elem: "S",  pos: [0, 3.8, 0] },
      { id: 14, elem: "O",  pos: [0, 2.42, 0] },
      { id: 15, elem: "O",  pos: [1.25, 4.26, 0.72] },
      { id: 16, elem: "O",  pos: [-1.25, 4.26, 0.72] },
      { id: 17, elem: "O",  pos: [0, 4.26, -1.44] },
      // H₂SO₄ molecule (dissociated) nearby
      { id: 18, elem: "S",  pos: [4.5, 1.2, 0] },
      { id: 19, elem: "O",  pos: [5.9, 1.2, 0] },
      { id: 20, elem: "O",  pos: [3.9, 2.4, 0] },
      { id: 21, elem: "O",  pos: [4.5, 0.0, 1.2] },
      { id: 22, elem: "O",  pos: [4.5, 0.0, -1.2] },
      { id: 23, elem: "H",  pos: [6.5, 1.2, 0] },
      { id: 24, elem: "H",  pos: [3.4, 2.8, 0] },
    ],
    bonds: [
      { from: 0, to: 1, type: "coordination" },
      { from: 0, to: 2, type: "coordination" },
      { from: 0, to: 3, type: "coordination" },
      { from: 0, to: 4, type: "coordination" },
      { from: 0, to: 14, type: "axial" },
      { from: 1, to: 5, type: "covalent" }, { from: 1, to: 6, type: "covalent" },
      { from: 2, to: 7, type: "covalent" }, { from: 2, to: 8, type: "covalent" },
      { from: 3, to: 9, type: "covalent" }, { from: 3, to: 10, type: "covalent" },
      { from: 4, to: 11, type: "covalent" }, { from: 4, to: 12, type: "covalent" },
      { from: 13, to: 14, type: "covalent" }, { from: 13, to: 15, type: "covalent" },
      { from: 13, to: 16, type: "covalent" }, { from: 13, to: 17, type: "covalent" },
      { from: 18, to: 19, type: "covalent" }, { from: 18, to: 20, type: "covalent" },
      { from: 18, to: 21, type: "covalent" }, { from: 18, to: 22, type: "covalent" },
      { from: 19, to: 23, type: "covalent" }, { from: 20, to: 24, type: "covalent" },
    ],
    hbonds: [{ from: 23, to: 19 }],
  },
  // ── Nitric Acid (HNO₃) ─────────────────────────────────
  nitricAcid: {
    label: "Concentrated Nitric Acid",
    formula: "HNO₃",
    structure: "Planar Covalent Molecule",
    info: "Nitric acid features a central nitrogen in a +5 formal oxidation state bonded to three oxygens, one of which carries a proton (-OH). It is a powerful monoprotic oxidizing acid.",
    atoms: [
      { id: 0, elem: "N", pos: [0, 0, 0] },
      { id: 1, elem: "O", pos: [0, 1.25, 0] },
      { id: 2, elem: "O", pos: [1.1, -0.6, 0] },
      { id: 3, elem: "O", pos: [-1.1, -0.6, 0] },
      { id: 4, elem: "H", pos: [-1.8, -0.1, 0] },
    ],
    bonds: [
      { from: 0, to: 1, type: "covalent" },
      { from: 0, to: 2, type: "covalent" },
      { from: 0, to: 3, type: "covalent" },
      { from: 3, to: 4, type: "covalent" },
    ],
    hbonds: [],
  },

  // ── Nitrogen Dioxide (NO₂) gas ─────────────────────────
  no2Gas: {
    label: "Nitrogen Dioxide Gas",
    formula: "NO₂ (g)",
    structure: "Bent Radical (134.3°)",
    info: "NO₂ is a paramagnetic, dense reddish-brown toxic gas. The nitrogen atom has an unpaired radical electron, giving it a bent shape (134.3° bond angle).",
    atoms: [
      { id: 0, elem: "N", pos: [0, 0.4, 0] },
      { id: 1, elem: "O", pos: [-1.1, -0.3, 0] },
      { id: 2, elem: "O", pos: [1.1, -0.3, 0] },
    ],
    bonds: [
      { from: 0, to: 1, type: "covalent" },
      { from: 0, to: 2, type: "covalent" },
    ],
    hbonds: [],
  },

  // ── Copper(II) Nitrate complex [Cu(H₂O)₆]²⁺ ─────────────
  cuNitrateComplex: {
    label: "Copper(II) Nitrate Solution",
    formula: "[Cu(H₂O)₆](NO₃)₂ (aq)",
    structure: "Octahedral Coordination Complex",
    info: "Cu²⁺ ions coordinate with water molecules to form the deep royal blue hexaaquacopper(II) complex [Cu(H₂O)₆]²⁺, surrounded by nitrate (NO₃⁻) counterions.",
    atoms: [
      { id: 0, elem: "Cu", pos: [0, 0, 0] },
      { id: 1, elem: "O",  pos: [1.96, 0, 0] },
      { id: 2, elem: "O",  pos: [-1.96, 0, 0] },
      { id: 3, elem: "O",  pos: [0, 0, 1.96] },
      { id: 4, elem: "O",  pos: [0, 0, -1.96] },
      { id: 5, elem: "O",  pos: [0, 2.2, 0] },
      { id: 6, elem: "O",  pos: [0, -2.2, 0] },
      // Nitrate group
      { id: 7, elem: "N",  pos: [3.8, 1.8, 0] },
      { id: 8, elem: "O",  pos: [3.8, 3.0, 0] },
      { id: 9, elem: "O",  pos: [4.8, 1.2, 0] },
      { id: 10, elem: "O", pos: [2.8, 1.2, 0] },
    ],
    bonds: [
      { from: 0, to: 1, type: "coordination" },
      { from: 0, to: 2, type: "coordination" },
      { from: 0, to: 3, type: "coordination" },
      { from: 0, to: 4, type: "coordination" },
      { from: 0, to: 5, type: "axial" },
      { from: 0, to: 6, type: "axial" },
      { from: 7, to: 8, type: "covalent" },
      { from: 7, to: 9, type: "covalent" },
      { from: 7, to: 10, type: "covalent" },
    ],
    hbonds: [],
  },
};

/* ─────────────────────────────────────────────────────────
   Pick the right preset from beaker state
───────────────────────────────────────────────────────── */
function pickPreset(beakerState) {
  const { hasWater, hasHNO3, hasCu, hasCuSO4, hasH2SO4, isStirred } = beakerState || {};
  if (hasCu && hasHNO3) return MOLECULES.cuNitrateComplex || MOLECULES.no2Gas;
  if (hasHNO3) return MOLECULES.nitricAcid;
  if (hasWater && hasCuSO4 && hasH2SO4 && isStirred) return MOLECULES.cuso4H2so4;
  if (hasWater && hasCuSO4 && isStirred)              return MOLECULES.cuso4Solution;
  if (hasWater && hasCuSO4 && !isStirred)             return MOLECULES.cuso4Unstirred;
  if (hasCuSO4 && !hasWater)                          return MOLECULES.cuso4Powder;
  if (hasWater)                                       return MOLECULES.water;
  return MOLECULES.nitricAcid || MOLECULES.water;
}

/* ─────────────────────────────────────────────────────────
   BOND COLOURS
───────────────────────────────────────────────────────── */
function bondColor(type) {
  switch (type) {
    case "coordination": return 0x38BDF8;
    case "axial":        return 0xF59E0B;
    case "ionic":        return 0xA78BFA;
    default:             return 0x94A3B8; // covalent
  }
}

/* ─────────────────────────────────────────────────────────
   THREE.JS SCENE BUILDER
───────────────────────────────────────────────────────── */
function buildScene(scene, preset, style, showHBonds) {
  // Clear
  const toRemove = [];
  scene.traverse(o => { if (o.userData.isMolecule) toRemove.push(o); });
  toRemove.forEach(o => {
    scene.remove(o);
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
      else o.material.dispose();
    }
  });

  if (!preset) return [];

  const atomMeshes = [];
  const group = new THREE.Group();
  group.userData.isMolecule = true;

  /* ── Atoms ── */
  preset.atoms.forEach(atomData => {
    const spec = ATOM_SPECIES[atomData.elem];
    if (!spec) return;

    let r = spec.radius;
    if (style === "space-filling") r = spec.cpkRadius;
    if (style === "wireframe") r *= 0.35;

    const geo = new THREE.SphereGeometry(r, 32, 32);
    const mat = new THREE.MeshStandardMaterial({
      color: spec.color,
      roughness: atomData.elem === "Cu" ? 0.15 : 0.35,
      metalness: atomData.elem === "Cu" ? 0.75 : 0.08,
      emissive: atomData.elem === "Cu" ? 0x001133 : 0x000000,
      emissiveIntensity: 0.25,
      wireframe: style === "wireframe",
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...atomData.pos);
    mesh.castShadow = true;
    mesh.userData = { ...atomData, species: spec, isMolecule: true };
    group.add(mesh);
    atomMeshes.push(mesh);
  });

  /* ── Bonds ── */
  if (style !== "space-filling") {
    preset.bonds.forEach(bond => {
      const a = preset.atoms.find(x => x.id === bond.from);
      const b = preset.atoms.find(x => x.id === bond.to);
      if (!a || !b) return;

      const vA = new THREE.Vector3(...a.pos);
      const vB = new THREE.Vector3(...b.pos);
      const dist = vA.distanceTo(vB);
      const r = bond.type === "axial" ? 0.055 : bond.type === "ionic" ? 0.045 : 0.07;

      const geo = new THREE.CylinderGeometry(r, r, dist, 14);
      const mat = new THREE.MeshStandardMaterial({
        color: bondColor(bond.type),
        roughness: 0.4,
        metalness: 0.15,
        wireframe: style === "wireframe",
      });
      const cyl = new THREE.Mesh(geo, mat);
      cyl.userData.isMolecule = true;

      const mid = new THREE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
      cyl.position.copy(mid);

      const dir = new THREE.Vector3().subVectors(vB, vA).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      cyl.quaternion.copy(q);

      group.add(cyl);
    });
  }

  /* ── Hydrogen bonds (dashed lines via LineSegments) ── */
  if (showHBonds && preset.hbonds) {
    preset.hbonds.forEach(hb => {
      const a = preset.atoms.find(x => x.id === hb.from);
      const b = preset.atoms.find(x => x.id === hb.to);
      if (!a || !b) return;
      const pts = [new THREE.Vector3(...a.pos), new THREE.Vector3(...b.pos)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineDashedMaterial({
        color: 0x38BDF8,
        dashSize: 0.18,
        gapSize: 0.10,
        linewidth: 2,
      });
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      line.userData.isMolecule = true;
      group.add(line);
    });
  }

  /* ── Centre group ── */
  const box = new THREE.Box3().setFromObject(group);
  const centre = box.getCenter(new THREE.Vector3());
  group.position.sub(centre);

  scene.add(group);
  return atomMeshes;
}

/* ─────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────── */
export default function MolecularViewer3D({ beakerState, onClose }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const atomMeshesRef = useRef([]);
  const rafRef = useRef(null);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());

  const [style, setStyle] = useState("ball-stick");
  const [showHBonds, setShowHBonds] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [tooltip, setTooltip] = useState(null);

  const preset = pickPreset(beakerState);

  /* ── initialise Three.js ── */
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f6ff); // light blue-white background
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.018);
    sceneRef.current = scene;

    // Camera
    const w = el.clientWidth, h = el.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 200);
    camera.position.set(0, 2, 12);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0xf0f6ff, 1);
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3;
    controls.maxDistance = 30;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.0;
    controlsRef.current = controls;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(10, 14, 8);
    dir.castShadow = true;
    scene.add(dir);
    const fill = new THREE.PointLight(0x2563eb, 0.8, 25);
    fill.position.set(-10, -4, -6);
    scene.add(fill);
    const accent = new THREE.PointLight(0x38bdf8, 0.6, 18);
    accent.position.set(0, 9, -5);
    scene.add(accent);

    // Background particles (light blue dots on white bg)
    const cnt = 120;
    const pos = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt * 3; i++) pos[i] = (Math.random() - 0.5) * 28;
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x93c5fd, size: 0.07, transparent: true,
      opacity: 0.5, blending: THREE.NormalBlending,
    });
    scene.add(new THREE.Points(pGeo, pMat));

    // Resize
    const onResize = () => {
      if (!el) return;
      const w2 = el.clientWidth, h2 = el.clientHeight;
      camera.aspect = w2 / h2;
      camera.updateProjectionMatrix();
      renderer.setSize(w2, h2);
    };
    window.addEventListener("resize", onResize);

    // Animate
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafRef.current);
      controls.dispose();
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []); // run once

  /* ── rebuild molecule when preset / style / hbonds change ── */
  useEffect(() => {
    if (!sceneRef.current) return;
    atomMeshesRef.current = buildScene(sceneRef.current, preset, style, showHBonds);
  }, [preset, style, showHBonds]); // eslint-disable-line

  /* ── auto-rotate sync ── */
  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  /* ── mouse hover for tooltip ── */
  const onMouseMove = useCallback((e) => {
    const el = mountRef.current;
    if (!el || !cameraRef.current) return;
    const rect = el.getBoundingClientRect();
    mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, cameraRef.current);
    const hits = raycaster.current.intersectObjects(atomMeshesRef.current);
    if (hits.length > 0) {
      const sp = hits[0].object.userData.species;
      setTooltip({ x: e.clientX - rect.left + 14, y: e.clientY - rect.top + 14, species: sp });
    } else {
      setTooltip(null);
    }
  }, []);

  /* ── zoom buttons ── */
  const zoom = (factor) => {
    if (cameraRef.current) cameraRef.current.position.multiplyScalar(factor);
  };
  const resetCam = () => {
    if (cameraRef.current) cameraRef.current.position.set(0, 2, 12);
    if (controlsRef.current) controlsRef.current.reset();
  };

  /* ── style button list ── */
  const styles = [
    { key: "ball-stick",    label: "Ball & Stick",  icon: "⚛" },
    { key: "space-filling", label: "Space-Filling", icon: "◉" },
    { key: "wireframe",     label: "Wireframe",     icon: "⬡" },
  ];

  const legendItems = [
    { elem: "Cu", label: "Copper",   hex: "#2A7FFF" },
    { elem: "S",  label: "Sulfur",   hex: "#FFD700" },
    { elem: "O",  label: "Oxygen",   hex: "#FF3333" },
    { elem: "H",  label: "Hydrogen", hex: "#DDDDDD" },
  ];

  /* ── bond legend ── */
  const bondLegend = [
    { color: "#64748b", label: "Covalent" },
    { color: "#38BDF8", label: "Coordination" },
    { color: "#F59E0B", label: "Axial (Jahn-Teller)" },
    { color: "#A78BFA", label: "Ionic" },
  ];

  /* ── empty beaker message ── */
  if (!preset) {
    return (
      <div style={STYLES.overlay} onClick={onClose}>
        <div style={{ ...STYLES.modal, maxWidth: 340, textAlign: "center" }}
             onClick={e => e.stopPropagation()}>
          <CloseBtn onClose={onClose}/>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🧪</div>
          <h3 style={{ color: "#2563eb", margin: 0 }}>Empty Beaker</h3>
          <p style={{ color: "#64748b", marginTop: 8, fontSize: 13 }}>
            Add chemicals to the beaker to visualise their molecular structure in 3D.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={STYLES.overlay} onClick={onClose}>
      <div style={STYLES.modal} onClick={e => e.stopPropagation()}>

        {/* ── Top header ── */}
        <div style={STYLES.header}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={STYLES.headerIcon}>⚛</div>
            <div>
              <div style={STYLES.headerTitle}>Molecular Structure Viewer</div>
              <div style={STYLES.headerSub}>{preset.formula} · {preset.structure}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <CloseBtn onClose={onClose}/>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ display: "flex", flex: 1, minHeight: 0, gap: 0 }}>

          {/* Left sidebar */}
          <div style={STYLES.sidebar}>

            {/* Formula badge */}
            <div style={STYLES.formulaBadge}>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Formula</div>
              <div style={{ fontFamily: "monospace", color: "#2563eb", fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>
                {preset.formula}
              </div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{preset.label}</div>
            </div>

            {/* Display style */}
            <div style={STYLES.sectionLabel}>Display Style</div>
            {styles.map(s => (
              <button key={s.key} onClick={() => setStyle(s.key)}
                style={{ ...STYLES.sideBtn, ...(style === s.key ? STYLES.sideBtnActive : {}) }}>
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}

            {/* Toggles */}
            <div style={{ ...STYLES.sectionLabel, marginTop: 12 }}>Options</div>
            <Toggle label="H-bonds" icon="〰" checked={showHBonds} onChange={setShowHBonds}/>
            <Toggle label="Auto-Rotate" icon="↻" checked={autoRotate} onChange={setAutoRotate}/>

            {/* Atom legend */}
            <div style={{ ...STYLES.sectionLabel, marginTop: 12 }}>Atom Legend (CPK)</div>
            {legendItems.map(l => (
              <div key={l.elem} style={STYLES.legendItem}>
                <div style={{ ...STYLES.legendDot, background: l.hex, boxShadow: `0 0 6px ${l.hex}80` }}/>
                <span style={{ color: "#334155", fontSize: 11 }}>{l.elem} — {l.label}</span>
              </div>
            ))}

            {/* Bond legend */}
            <div style={{ ...STYLES.sectionLabel, marginTop: 10 }}>Bond Types</div>
            {bondLegend.map(b => (
              <div key={b.label} style={STYLES.legendItem}>
                <div style={{ width: 22, height: 3, background: b.color, borderRadius: 2, flexShrink: 0 }}/>
                <span style={{ color: "#475569", fontSize: 10 }}>{b.label}</span>
              </div>
            ))}
          </div>

          {/* 3D canvas */}
          <div style={{ flex: 1, position: "relative", minWidth: 0 }}>
            <div ref={mountRef} style={{ width: "100%", height: "100%", borderRadius: "0 0 0 0" }}
                 onMouseMove={onMouseMove}/>

            {/* Hover tooltip */}
            {tooltip && (
              <div style={{ ...STYLES.tooltip, left: tooltip.x, top: tooltip.y }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #bfdbfe", paddingBottom: 6, marginBottom: 6 }}>
                  <div style={{ width: 14, height: 14, borderRadius: "50%", background: tooltip.species.hex, border: "1px solid rgba(0,0,0,0.12)" }}/>
                  <div>
                    <div style={{ fontWeight: 700, color: "#1e293b", fontSize: 13 }}>{tooltip.species.name}</div>
                    <div style={{ fontSize: 10, color: "#2563eb", fontFamily: "monospace" }}>{tooltip.species.symbol}</div>
                  </div>
                </div>
                <InfoRow label="Atomic No." value={tooltip.species.atNum}/>
                <InfoRow label="Oxidation" value={tooltip.species.oxState}/>
                <InfoRow label="Role" value={tooltip.species.role}/>
              </div>
            )}

            {/* Zoom controls */}
            <div style={STYLES.zoomBar}>
              <ZoomBtn icon="+" onClick={() => zoom(0.85)}/>
              <ZoomBtn icon="−" onClick={() => zoom(1.18)}/>
              <ZoomBtn icon="⌂" onClick={resetCam} title="Reset view"/>
            </div>
          </div>

          {/* Info drawer */}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Small helper components
───────────────────────────────────────────────────────── */
function CloseBtn({ onClose }) {
  return (
    <button onClick={onClose}
      style={{ background: "rgba(239,246,255,0.9)", border: "1px solid #bfdbfe", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#64748b", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
      onMouseEnter={e => { e.currentTarget.style.color = "#1e40af"; e.currentTarget.style.background = "#dbeafe"; }}
      onMouseLeave={e => { e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "rgba(239,246,255,0.9)"; }}>
      ✕
    </button>
  );
}

function Toggle({ label, icon, checked, onChange }) {
  return (
    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 8px", borderRadius: 8, cursor: "pointer", background: "rgba(219,234,254,0.5)", marginBottom: 4 }}>
      <span style={{ color: "#334155", fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
        <span>{icon}</span>{label}
      </span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
        style={{ accentColor: "#2563eb", width: 14, height: 14, cursor: "pointer" }}/>
    </label>
  );
}

function ZoomBtn({ icon, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(239,246,255,0.9)", border: "1px solid #bfdbfe", color: "#1d4ed8", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
      onMouseEnter={e => { e.currentTarget.style.background = "#dbeafe"; e.currentTarget.style.color = "#1e40af"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "rgba(239,246,255,0.9)"; e.currentTarget.style.color = "#1d4ed8"; }}>
      {icon}
    </button>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, fontSize: 11 }}>
      <span style={{ color: "#64748b" }}>{label}</span>
      <span style={{ color: "#1e293b", fontFamily: "monospace" }}>{value}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   INLINE STYLES
───────────────────────────────────────────────────────── */
const STYLES = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(30,58,138,0.35)",
    backdropFilter: "blur(6px)",
    zIndex: 9000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modal: {
    width: "min(92vw, 1100px)",
    height: "min(88vh, 680px)",
    background: "#ffffff",
    border: "1px solid #bfdbfe",
    borderRadius: 20,
    boxShadow: "0 30px 80px rgba(30,58,138,0.18)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    animation: "mv3dSlideIn 0.25s ease",
  },
  header: {
    background: "linear-gradient(to right, #1d4ed8, #3730a3)",
    borderBottom: "1px solid #bfdbfe",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  headerIcon: {
    width: 38, height: 38, borderRadius: 10,
    background: "rgba(255,255,255,0.2)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 18, boxShadow: "0 0 14px rgba(255,255,255,0.15)",
  },
  headerTitle: {
    fontWeight: 700, color: "#ffffff", fontSize: 15,
  },
  headerSub: {
    color: "#bfdbfe", fontSize: 11, marginTop: 1, fontFamily: "monospace",
  },
  sidebar: {
    width: 180,
    flexShrink: 0,
    background: "#f0f6ff",
    borderRight: "1px solid #bfdbfe",
    padding: "12px 10px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  sectionLabel: {
    fontSize: 9,
    color: "#1d4ed8",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontWeight: 700,
    marginBottom: 4,
    marginTop: 4,
  },
  formulaBadge: {
    background: "#dbeafe",
    border: "1px solid #93c5fd",
    borderRadius: 10,
    padding: "8px 10px",
    marginBottom: 8,
  },
  sideBtn: {
    display: "flex", alignItems: "center", gap: 7,
    padding: "6px 8px", borderRadius: 8,
    background: "#ffffff",
    border: "1px solid #bfdbfe",
    color: "#334155", fontSize: 11, cursor: "pointer",
    textAlign: "left", width: "100%",
    transition: "all 0.15s",
  },
  sideBtnActive: {
    background: "#2563eb",
    border: "1px solid #1d4ed8",
    color: "#fff",
    boxShadow: "0 0 12px rgba(37,99,235,0.3)",
  },
  legendItem: {
    display: "flex", alignItems: "center", gap: 7,
    padding: "3px 4px", marginBottom: 2,
  },
  legendDot: {
    width: 10, height: 10, borderRadius: "50%", flexShrink: 0,
  },
  tooltip: {
    position: "absolute",
    background: "rgba(255,255,255,0.97)",
    border: "1px solid #bfdbfe",
    borderRadius: 12,
    padding: "10px 12px",
    minWidth: 170,
    pointerEvents: "none",
    zIndex: 100,
    backdropFilter: "blur(8px)",
    boxShadow: "0 8px 30px rgba(30,58,138,0.15)",
    fontSize: 12,
  },
  zoomBar: {
    position: "absolute", bottom: 14, right: 14,
    display: "flex", flexDirection: "column", gap: 6,
  },
};

// Inject modal animation
if (typeof document !== "undefined") {
  const id = "mv3d-keyframes";
  if (!document.getElementById(id)) {
    const s = document.createElement("style");
    s.id = id;
    s.textContent = `@keyframes mv3dSlideIn { from { opacity:0; transform:scale(0.94) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }`;
    document.head.appendChild(s);
  }
}
