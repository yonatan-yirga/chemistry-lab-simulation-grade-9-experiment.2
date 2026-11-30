// app/context/experiments/BariumSulphateExperiment.js
// Experiment 3.2: Ba(NO3)2(aq) + Na2SO4(aq) -> BaSO4(s) + 2NaNO3(aq)
// Law of Conservation of Mass.
import BaseExperiment from "./BaseExperiment";
import TEXT from "./bariumSulphateText.json";

/* Masses from the textbook (0.01 mol each reactant) */
export const MASSES = {
  baNO3: 2.61,
  na2SO4: 1.42,
  baSO4: 2.33,
  naNO3: 1.7,
};

/*
 * The full sequence of sub-steps. Each one is completed by exactly one trigger:
 *   drop:<itemType>  – an item dragged from the Materials panel onto the bench
 *   click:<wbitem>   – clicking an object already on the bench
 *   auto:<name>      – a timed process finishing (oven drying, evaporation)
 * `proc` is the textbook procedure number (1-7) the sub-step belongs to.
 * `milestone` marks the last sub-step of a procedure (shows success feedback).
 */
export const SEQUENCE = [
  { id: "place_beaker_a",   trigger: "drop:beaker150",     proc: 1, obs: "Beaker A (150 mL) placed on the bench." },
  { id: "water_a",          trigger: "drop:distH2O",       proc: 1, obs: "100 mL of distilled water poured into Beaker A." },
  { id: "place_balance",    trigger: "drop:balance",       proc: 1, obs: "Electronic balance placed and tared (0.00 g)." },
  { id: "weigh_bano3",      trigger: "drop:baNO3",         proc: 1, obs: "2.61 g of Ba(NO₃)₂ weighed and added to Beaker A." },
  { id: "stir_a",           trigger: "drop:glassRod",      proc: 1, obs: "Ba(NO₃)₂ dissolved completely: clear, colourless 0.1 M solution.", milestone: true },
  { id: "place_beaker_b",   trigger: "drop:beaker150",     proc: 2, obs: "Beaker B (150 mL) placed on the bench." },
  { id: "water_b",          trigger: "drop:distH2O",       proc: 2, obs: "100 mL of distilled water poured into Beaker B." },
  { id: "weigh_na2so4",     trigger: "drop:na2SO4",        proc: 2, obs: "1.42 g of Na₂SO₄ weighed and added to Beaker B." },
  { id: "stir_b",           trigger: "drop:glassRod",      proc: 2, obs: "Na₂SO₄ dissolved completely: clear, colourless 0.1 M solution.", milestone: true },
  { id: "place_beaker_c",   trigger: "drop:beaker250",     proc: 3, obs: "250 mL beaker (Beaker C) placed on the bench." },
  { id: "pour_a",           trigger: "click:beakerA",      proc: 3, obs: "Ba(NO₃)₂ solution poured into the 250 mL beaker." },
  { id: "pour_b",           trigger: "click:beakerB",      proc: 3, obs: "On adding Na₂SO₄ solution a dense WHITE PRECIPITATE of BaSO₄ forms immediately!" },
  { id: "stir_mix",         trigger: "drop:glassRod",      proc: 3, obs: "Mixture stirred well: milky white suspension of BaSO₄ in NaNO₃ solution.", milestone: true },
  { id: "place_stand",      trigger: "drop:ringStand",     proc: 4, obs: "Metal stand with ring clamp set up." },
  { id: "place_funnel",     trigger: "drop:funnel",        proc: 4, obs: "Glass funnel placed in the metal ring." },
  { id: "place_filter",     trigger: "drop:filterPaper",   proc: 4, obs: "Whatman filter paper folded into a cone and fitted in the funnel." },
  { id: "place_erlenmeyer", trigger: "drop:erlenmeyer",    proc: 4, obs: "Erlenmeyer flask placed under the funnel." },
  { id: "filter",           trigger: "click:beakerC",      proc: 4, obs: "Mixture filtered: white BaSO₄ stays on the paper, clear NaNO₃ filtrate collects in the flask." },
  { id: "place_oven",       trigger: "drop:oven",          proc: 4, obs: "Filter paper with BaSO₄ placed in the oven at 40 °C." },
  { id: "dried",            trigger: "auto:dried",         proc: 4, obs: "BaSO₄ is dry." },
  { id: "weigh_baso4",      trigger: "click:balance",      proc: 4, obs: "Mass of dry BaSO₄ = 2.33 g.", milestone: true },
  { id: "place_burner",     trigger: "drop:bunsen",        proc: 5, obs: "Bunsen burner with tripod placed on the bench." },
  { id: "place_sandbath",   trigger: "drop:sandBath",      proc: 5, obs: "Sand bath with evaporating dish placed on the tripod." },
  { id: "pour_filtrate",    trigger: "click:erlenmeyer",   proc: 5, obs: "Filtrate poured into the evaporating dish." },
  { id: "ignite",           trigger: "click:bunsen",       proc: 5, obs: "Burner lit. Water is evaporating from the sand bath." },
  { id: "evaporated",       trigger: "auto:evaporated",    proc: 5, obs: "Most of the water has evaporated; white NaNO₃ crystals appear." },
  { id: "burner_off",       trigger: "click:bunsen",       proc: 5, obs: "Burner turned off before complete dryness." },
  { id: "weigh_nano3",      trigger: "click:balance",      proc: 5, obs: "Mass of NaNO₃ residue = 1.70 g.", milestone: true },
  { id: "bottle",           trigger: "drop:sampleBottles", proc: 6, obs: "BaSO₄ and NaNO₃ stored in labelled bottles on the chemical shelf.", milestone: true },
  { id: "clean",            trigger: "click:cleanBtn",     proc: 7, obs: "Glassware cleaned, dried and put in the cupboard.", milestone: true },
];

export const stageIndex = (id) => SEQUENCE.findIndex((s) => s.id === id);

/* Which item / bench object the avatar should point at for each sub-step */
export const guidanceFor = (step) => {
  if (!step) return null;
  const [kind, target] = step.trigger.split(":");
  const solutions = ["baNO3", "na2SO4", "distH2O"];
  if (kind === "drop") {
    return { targetItemType: target, phase: "panel", section: solutions.includes(target) ? "solutions" : "equipment" };
  }
  if (kind === "click") return { targetItemType: target, phase: "workspace", section: "workspace" };
  // auto processes: point at the device doing the work
  return { targetItemType: target === "dried" ? "oven" : "sandBath", phase: "workspace", section: "workspace" };
};

const instructionFor = (stage) => {
  const step = SEQUENCE[stage];
  const key = step ? `bs_inst_${step.id}` : "bs_inst_done";
  return { key, text: TEXT[key] };
};

const buildState = (stage, extra = {}) => {
  const { key, text } = instructionFor(stage);
  const procDone = stage >= SEQUENCE.length ? 7 : SEQUENCE[stage].proc - 1;
  return {
    stage,
    procDone,
    currentStep: stage,
    totalSteps: SEQUENCE.length,
    instructionKey: key,
    currentInstruction: text,
    experimentComplete: stage >= SEQUENCE.length,
    ...extra,
  };
};

const initialState = () =>
  buildState(0, {
    measured: { baNO3: null, na2SO4: null, baSO4: null, naNO3: null },
    lastReading: 0,
  });

export class BariumSulphateExperiment extends BaseExperiment {
  static title = "Reaction of Barium Nitrate and Sodium Sulphate";
  static description =
    "Precipitate BaSO₄ from Ba(NO₃)₂ and Na₂SO₄, separate and weigh the products, and verify the Law of Conservation of Mass.";

  constructor() {
    super("bariumSulphate", "Reaction of Barium Nitrate and Sodium Sulphate");
    this.titleKey = "bs_experiment_name";
    this.quizTitleKey = "bs_title_quiz";
    this.selfValidating = true; // handleAction enforces order itself
    this.text = TEXT;

    this.procedures = ["bs_proc_1", "bs_proc_2", "bs_proc_3", "bs_proc_4", "bs_proc_5", "bs_proc_6", "bs_proc_7"];
    this.objectives = ["bs_obj_1", "bs_obj_2", "bs_obj_3", "bs_obj_4"];
    this.procedureKeys = true;
    this.objectiveKeys = true;

    this.chemicalEquation = "Ba(NO₃)₂(aq) + Na₂SO₄(aq) → BaSO₄(s)↓ + 2NaNO₃(aq)";

    this.quiz = [1, 2, 3, 4, 5].map((n) => ({
      id: n,
      questionKey: `bs_quiz_q${n}_question`,
      optionKeys: [0, 1, 2, 3].map((o) => `bs_quiz_q${n}_opt${o}`),
      correct: { 1: 1, 2: 1, 3: 1, 4: 0, 5: 0 }[n],
      explanationKey: `bs_quiz_q${n}_explanation`,
    }));

    this.state = initialState();
    this.steps = SEQUENCE.map((s) => ({ id: s.id, action: s.trigger, instruction: TEXT[`bs_inst_${s.id}`] }));
  }

  /** The trigger expected next (or null when complete). */
  expectedTrigger() {
    return SEQUENCE[this.state.stage]?.trigger || null;
  }

  handleAction(action) {
    const stage = this.state.stage;
    const step = SEQUENCE[stage];

    if (!step) return { ignored: true };

    if (action !== step.trigger) {
      // Timed processes finishing late (e.g. after a reset) are silently ignored.
      if (action.startsWith("auto:")) return { ignored: true };
      return {
        isError: true,
        observation: `Please follow the procedure. Next: ${TEXT[`bs_inst_${step.id}`]}`,
      };
    }

    const measured = { ...this.state.measured };
    let lastReading = this.state.lastReading;
    if (step.id === "weigh_bano3")  { measured.baNO3 = MASSES.baNO3;  lastReading = MASSES.baNO3; }
    if (step.id === "weigh_na2so4") { measured.na2SO4 = MASSES.na2SO4; lastReading = MASSES.na2SO4; }
    if (step.id === "weigh_baso4")  { measured.baSO4 = MASSES.baSO4;  lastReading = MASSES.baSO4; }
    if (step.id === "weigh_nano3")  { measured.naNO3 = MASSES.naNO3;  lastReading = MASSES.naNO3; }

    const next = buildState(stage + 1, { measured, lastReading });
    this.state = next;

    return {
      isError: false,
      observation: step.obs,
      stateUpdate: next,
      currentStep: next.stage,
      experimentComplete: next.experimentComplete,
      successMessage: step.milestone ? step.obs : null,
    };
  }

  resetState() {
    this.state = initialState();
  }

  getResults() {
    if (!this.state.experimentComplete) return null;
    return {
      success: true,
      message: "Law of Conservation of Mass verified!",
      products: [
        `Reactants: ${MASSES.baNO3} g + ${MASSES.na2SO4} g = 4.03 g`,
        `Products: ${MASSES.baSO4} g + ${MASSES.naNO3} g = 4.03 g`,
      ],
    };
  }

  checkAutoUpdates() {
    return false;
  }
}

export default BariumSulphateExperiment;
