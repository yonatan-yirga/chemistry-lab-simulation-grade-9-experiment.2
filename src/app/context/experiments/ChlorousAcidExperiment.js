// app/context/experiments/ChlorousAcidExperiment.js
// Properties of Nitric Acid: Reaction of Nitric Acid with Copper
import { createContext, useContext, useReducer } from "react";
import BaseExperiment from "./BaseExperiment";

const ChlorousAcidExperimentContext = createContext();

// ─────────────────────────────────────────────
// DYNAMIC INSTRUCTION GENERATOR
// ─────────────────────────────────────────────
export const getDynamicInstructionKey = (state) => {
  const {
    standPlaced,
    flaskPlaced,
    testTubePlaced,
    waterInTestTube,
    nitricAcidAdded,
    deliveryTubeConnected,
    glassWoolAdded,
    copperAdded,
    reactionStarted,
    reactionComplete,
    observationsRecorded,
    experimentComplete,
  } = state;

  if (experimentComplete || reactionComplete || observationsRecorded) {
    return "inst_reaction_completed";
  }
  if (copperAdded || reactionStarted) {
    return "inst_observe_reaction";
  }
  if (glassWoolAdded) {
    return "inst_add_copper";
  }
  if (deliveryTubeConnected) {
    if (!glassWoolAdded) return "inst_place_glass_wool";
    return "inst_add_copper";
  }
  if (nitricAcidAdded) {
    if (!testTubePlaced) return "inst_place_test_tube";
    if (!waterInTestTube) return "inst_pour_water";
    if (!deliveryTubeConnected) return "inst_connect_delivery_tube";
    return "inst_place_glass_wool";
  }
  if (waterInTestTube) {
    if (!flaskPlaced) return "inst_place_flask_to_clamp";
    if (!standPlaced) return "inst_place_stand_next_flask";
    if (!nitricAcidAdded) return "inst_pour_nitric_acid";
    if (!deliveryTubeConnected) return "inst_connect_delivery_tube";
    return "inst_place_glass_wool";
  }
  if (testTubePlaced && !waterInTestTube) {
    return "inst_pour_water";
  }
  if (standPlaced && flaskPlaced) {
    if (!testTubePlaced) return "inst_place_test_tube";
    if (!waterInTestTube) return "inst_pour_water";
    return "inst_pour_nitric_acid";
  }
  if (standPlaced && !flaskPlaced) {
    return "inst_place_flask_to_clamp";
  }
  if (flaskPlaced && !standPlaced) {
    return "inst_place_stand_next_flask";
  }
  return "inst_place_stand_or_flask";
};

export const getDynamicInstruction = (state) => {
  const {
    standPlaced,
    flaskPlaced,
    testTubePlaced,
    waterInTestTube,
    nitricAcidAdded,
    deliveryTubeConnected,
    glassWoolAdded,
    copperAdded,
    reactionStarted,
    reactionComplete,
    observationsRecorded,
    experimentComplete,
  } = state;

  if (experimentComplete || reactionComplete || observationsRecorded) {
    return "Reaction completed. Review balanced equations and findings.";
  }
  if (copperAdded || reactionStarted) {
    return "Observe the reaction, dense brown NO₂ gas, and smooth color transformation.";
  }
  if (glassWoolAdded) {
    return "Add 5 g Copper Turnings into the flask to begin the reaction.";
  }
  if (deliveryTubeConnected) {
    if (!glassWoolAdded) return "Place Glass Wool at the top of the Test Tube to seal it.";
    return "Add 5 g Copper Turnings into the flask.";
  }
  if (nitricAcidAdded) {
    if (!testTubePlaced) return "Place the Test Tube on the right side.";
    if (!waterInTestTube) return "Pour Distilled Water into the Test Tube.";
    if (!deliveryTubeConnected) return "Connect the Delivery Tube between flask and test tube.";
    return "Place Glass Wool at the top of the Test Tube to seal it.";
  }
  if (waterInTestTube) {
    if (!flaskPlaced) return "Drag the Round-Bottom Flask and connect it to the clamp.";
    if (!standPlaced) return "Place the Retort Stand next to the flask.";
    if (!nitricAcidAdded) return "Pour 40 mL Concentrated Nitric Acid into the flask.";
    if (!deliveryTubeConnected) return "Connect the Delivery Tube between flask and test tube.";
    return "Place Glass Wool at the top of the Test Tube to seal it.";
  }
  if (testTubePlaced && !waterInTestTube) {
    return "Pour Distilled Water into the Test Tube.";
  }
  if (standPlaced && flaskPlaced) {
    if (!testTubePlaced) return "Place the Test Tube on the right side.";
    if (!waterInTestTube) return "Pour Distilled Water into the Test Tube.";
    return "Pour 40 mL Concentrated Nitric Acid into the flask.";
  }
  if (standPlaced && !flaskPlaced) {
    return "Drag the Round-Bottom Flask and connect it to the clamp.";
  }
  if (flaskPlaced && !standPlaced) {
    return "Place the Retort Stand next to the flask.";
  }
  return "Place the Retort Stand or Round-Bottom Flask on the workbench.";
};

// ─────────────────────────────────────────────
// INITIAL STATE (10 Steps Total)
// ─────────────────────────────────────────────
const initialState = {
  id: "chlorousAcid",
  name: "Experiment 3.4: Properties of Nitric Acid",
  objective: "To investigate the oxidizing property of concentrated Nitric acid",

  // ── Apparatus (Flexible placement order)
  standPlaced: false,
  flaskPlaced: false,
  clampAttached: false,
  testTubePlaced: false,
  waterInTestTube: false,
  nitricAcidAdded: false,
  deliveryTubeConnected: false,
  glassWoolAdded: false,
  copperAdded: false,

  // ── Reaction State
  reactionStarted: false,
  reactionActive: false,
  reactionTime: 0,
  reactionComplete: false,

  // ── Observations
  gasObserved: false,
  solutionColorObserved: false,
  observationsRecorded: false,
  experimentComplete: false,

  // ── Visual Variables
  solutionColor: "straw_yellow",
  gasIntensity: 0,
  temperature: 22,
  copperRemaining: 5.0,

  // ── Progress (10 Milestones Total)
  currentStep: 0,
  totalSteps: 10,
  currentInstruction: "Place the Retort Stand or Round-Bottom Flask on the workbench.",
  instructionKey: "inst_place_stand_or_flask",
};

// ─────────────────────────────────────────────
// ACTION TYPES
// ─────────────────────────────────────────────
const A = {
  PLACE_STAND:             "PLACE_STAND",
  PLACE_FLASK:             "PLACE_FLASK",
  ATTACH_CLAMP:            "ATTACH_CLAMP",
  PLACE_TEST_TUBE:         "PLACE_TEST_TUBE",
  ADD_WATER_TEST_TUBE:     "ADD_WATER_TEST_TUBE",
  ADD_NITRIC_ACID:         "ADD_NITRIC_ACID",
  CONNECT_DELIVERY_TUBE:   "CONNECT_DELIVERY_TUBE",
  ADD_GLASS_WOOL:          "ADD_GLASS_WOOL",
  ADD_COPPER:              "ADD_COPPER",
  START_REACTION:          "START_REACTION",
  TICK_REACTION:           "TICK_REACTION",
  OBSERVE_GAS:             "OBSERVE_GAS",
  OBSERVE_SOLUTION:        "OBSERVE_SOLUTION",
  RECORD_OBSERVATIONS:     "RECORD_OBSERVATIONS",
  FAST_FORWARD_REACTION:   "FAST_FORWARD_REACTION",
  RESET:                   "RESET",
};

// ─────────────────────────────────────────────
// REDUCER (Flexible & Dynamic with Smooth Reaction)
// ─────────────────────────────────────────────
const reducer = (state, action) => {
  let next = state;

  switch (action.type) {
    case A.PLACE_STAND:
      if (state.standPlaced) return state;
      next = { ...state, standPlaced: true, clampAttached: true };
      break;

    case A.PLACE_FLASK:
      if (state.flaskPlaced) return state;
      next = {
        ...state,
        flaskPlaced: true,
      };
      break;

    case A.ATTACH_CLAMP:
      if (state.clampAttached) return state;
      next = {
        ...state,
        clampAttached: true,
      };
      break;

    case A.PLACE_TEST_TUBE:
      if (state.testTubePlaced) return state;
      next = { ...state, testTubePlaced: true };
      break;

    case A.ADD_WATER_TEST_TUBE:
      if (!state.testTubePlaced) return state;
      next = { ...state, waterInTestTube: true };
      break;

    case A.ADD_NITRIC_ACID:
      if (!state.flaskPlaced) return state;
      next = {
        ...state,
        nitricAcidAdded: true,
        solutionColor: "straw_yellow",
      };
      break;

    case A.CONNECT_DELIVERY_TUBE:
      if (!state.flaskPlaced || !state.testTubePlaced || state.deliveryTubeConnected) return state;
      next = { ...state, deliveryTubeConnected: true };
      break;

    case A.ADD_GLASS_WOOL:
      if (!state.deliveryTubeConnected || state.glassWoolAdded) return state;
      next = { ...state, glassWoolAdded: true };
      break;

    case A.ADD_COPPER:
      // Strict safety prerequisites
      if (!state.flaskPlaced || !state.nitricAcidAdded || !state.waterInTestTube || !state.deliveryTubeConnected || !state.glassWoolAdded || state.copperAdded) {
        return state;
      }
      next = {
        ...state,
        copperAdded: true,
        reactionStarted: true,
        reactionActive: true,
        reactionTime: 0,
        solutionColor: "light_green",
        gasIntensity: 0.5,
        temperature: 40,
      };
      break;

    case A.START_REACTION:
      next = { ...state, reactionStarted: true, reactionActive: true };
      break;

    case A.TICK_REACTION:
      const newTime = Math.min(80, (action.payload?.time ?? state.reactionTime + 1));
      const done = newTime >= 80;
      
      let sColor = "light_green";
      let gInt = Math.min(1.0, 0.4 + (newTime / 20) * 0.6);
      let temp = 22 + Math.min(56, newTime * 1.2);
      let cuRem = Math.max(0, 5.0 - (newTime / 80) * 5.0);

      if (newTime > 12 && newTime <= 30) {
        sColor = "emerald_green";
        gInt = 1.0;
      } else if (newTime > 30 && newTime <= 52) {
        sColor = "oceanic_teal";
        gInt = 0.85;
      } else if (newTime > 52) {
        sColor = "deep_blue";
        gInt = Math.max(0.2, 1.0 - ((newTime - 52) / 28) * 0.75);
        temp = Math.max(35, 78 - ((newTime - 52) / 28) * 40);
      }

      next = {
        ...state,
        reactionTime: newTime,
        solutionColor: sColor,
        gasIntensity: gInt,
        temperature: Math.round(temp),
        copperRemaining: parseFloat(cuRem.toFixed(2)),
        gasObserved: state.gasObserved || newTime >= 5,
        solutionColorObserved: state.solutionColorObserved || newTime >= 25,
        reactionActive: !done,
        reactionComplete: done,
        observationsRecorded: done,
        experimentComplete: done,
      };
      break;

    case A.FAST_FORWARD_REACTION:
      next = {
        ...state,
        reactionTime: 80,
        solutionColor: "deep_blue",
        gasIntensity: 0.25,
        temperature: 36,
        copperRemaining: 0.0,
        gasObserved: true,
        solutionColorObserved: true,
        reactionActive: false,
        reactionComplete: true,
        observationsRecorded: true,
        experimentComplete: true,
      };
      break;

    case A.OBSERVE_GAS:
      next = { ...state, gasObserved: true };
      break;

    case A.OBSERVE_SOLUTION:
      next = { ...state, solutionColorObserved: true };
      break;

    case A.RECORD_OBSERVATIONS:
      next = {
        ...state,
        observationsRecorded: true,
        experimentComplete: true,
      };
      break;

    case A.RESET:
      return { ...initialState };

    default:
      return state;
  }

  // Dynamic step count (10 steps total)
  let count = 0;
  if (next.standPlaced)            count++;
  if (next.flaskPlaced)            count++;
  if (next.testTubePlaced)         count++;
  if (next.waterInTestTube)        count++;
  if (next.nitricAcidAdded)        count++;
  if (next.deliveryTubeConnected)  count++;
  if (next.glassWoolAdded)         count++;
  if (next.copperAdded)            count++;
  if (next.gasObserved || next.solutionColorObserved || next.reactionStarted) count++;
  if (next.reactionComplete || next.observationsRecorded || next.experimentComplete) count++;

  next.currentStep = Math.min(10, count);
  next.totalSteps = 10;
  next.instructionKey = getDynamicInstructionKey(next);
  next.currentInstruction = getDynamicInstruction(next);

  return next;
};

// ─────────────────────────────────────────────
// CONTEXT PROVIDER
// ─────────────────────────────────────────────
export const ChlorousAcidExperimentProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const handleUserAction = (actionType, payload = {}) => {
    const map = {
      place_stand:           A.PLACE_STAND,
      stand:                 A.PLACE_STAND,
      place_flask:           A.PLACE_FLASK,
      flask:                 A.PLACE_FLASK,
      attach_clamp:          A.ATTACH_CLAMP,
      clamp:                 A.ATTACH_CLAMP,
      place_test_tube:       A.PLACE_TEST_TUBE,
      test_tube:             A.PLACE_TEST_TUBE,
      add_water:             A.ADD_WATER_TEST_TUBE,
      distH2O:               A.ADD_WATER_TEST_TUBE,
      add_nitric_acid:       A.ADD_NITRIC_ACID,
      concHNO3:              A.ADD_NITRIC_ACID,
      connect_delivery_tube: A.CONNECT_DELIVERY_TUBE,
      delivery_tube:         A.CONNECT_DELIVERY_TUBE,
      add_glass_wool:        A.ADD_GLASS_WOOL,
      glass_wool:            A.ADD_GLASS_WOOL,
      add_copper:            A.ADD_COPPER,
      copper_turnings:       A.ADD_COPPER,
      copperTurnings:        A.ADD_COPPER,
      start_reaction:        A.START_REACTION,
      tick_reaction:         A.TICK_REACTION,
      observe_gas:           A.OBSERVE_GAS,
      observe_solution:      A.OBSERVE_SOLUTION,
      record_observations:   A.RECORD_OBSERVATIONS,
      fast_forward:          A.FAST_FORWARD_REACTION,
      reset_experiment:      A.RESET,
    };

    if (map[actionType]) {
      dispatch({ type: map[actionType], payload });
      return { isError: false };
    }
    return { isError: false, message: "no-op: " + actionType };
  };

  return (
    <ChlorousAcidExperimentContext.Provider value={{ state, handleUserAction, dispatch }}>
      {children}
    </ChlorousAcidExperimentContext.Provider>
  );
};

export const useChlorousAcidExperiment = () => {
  const ctx = useContext(ChlorousAcidExperimentContext);
  if (!ctx) throw new Error("Must be inside ChlorousAcidExperimentProvider");
  return ctx;
};

// ─────────────────────────────────────────────
// EXPERIMENT CLASS (for ExperimentManager)
// ─────────────────────────────────────────────
export class ChlorousAcidExperiment extends BaseExperiment {
  static title = "Properties of Nitric Acid: Reaction with Copper";
  static description =
    "Investigate the oxidizing property of concentrated nitric acid through its reaction with copper metal, observing dense reddish-brown NO₂ gas and blue Cu(NO₃)₂ solution.";

  constructor() {
    super("chlorousAcid", "Properties of Nitric Acid: Reaction with Copper");
    this.shortTitle = "Nitric Acid + Cu";
    this.unit = "Unit 3 – Properties of Nitric Acid";

    this.procedures = [
      "ep_proc_step_1",
      "ep_proc_step_2",
      "ep_proc_step_3",
      "ep_proc_step_4",
      "ep_proc_step_5",
      "ep_proc_step_6",
      "ep_proc_step_7",
      "ep_proc_step_8",
      "ep_proc_step_9",
      "ep_proc_step_10",
    ];

    this.objectives = [
      "ep_obj_1",
      "ep_obj_2",
      "ep_obj_3",
      "ep_obj_4",
      "ep_obj_5",
    ];

    this.materials = [
      "ep_mat_stand",
      "ep_mat_flask",
      "ep_mat_test_tube",
      "ep_mat_delivery_tube",
      "ep_mat_glass_wool",
      "ep_mat_nitric_acid",
      "ep_mat_copper_turnings",
      "ep_mat_distilled_water",
    ];

    this.procedureKeys = true;
    this.objectiveKeys = true;
    this.materialKeys  = true;

    this.chemicalEquation =
      "Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)\n\n" +
      "Oxidation Half-Reaction: Cu(s) → Cu²⁺(aq) + 2e⁻\n" +
      "Reduction Half-Reaction: 2NO₃⁻(aq) + 4H⁺(aq) + 2e⁻ → 2NO₂(g) + 2H₂O(l)";

    this.state = { ...initialState };
    this.steps = this.getSteps();
  }

  getSteps() {
    return [
      { id: 0, action: "place_stand",           instruction: "Place the Retort Stand on the workbench." },
      { id: 1, action: "place_flask",           instruction: "Place the Round-Bottom Flask and secure it to the clamp." },
      { id: 2, action: "place_test_tube",       instruction: "Place the Test Tube on the right side." },
      { id: 3, action: "add_water",             instruction: "Pour Distilled Water into the Test Tube." },
      { id: 4, action: "add_nitric_acid",       instruction: "Pour 40 mL Concentrated Nitric Acid into the flask." },
      { id: 5, action: "connect_delivery_tube", instruction: "Connect the Delivery Tube between flask and test tube." },
      { id: 6, action: "add_glass_wool",        instruction: "Place Glass Wool at the top of the Test Tube to seal it." },
      { id: 7, action: "add_copper",            instruction: "Add 5 g Copper Turnings into the flask." },
      { id: 8, action: "observe_reaction",      instruction: "Observe the reaction, brown NO₂ gas, and solution color change." },
      { id: 9, action: "record_observations",   instruction: "Review observations and balanced chemical equation." },
    ];
  }

  handleAction(action, payload = {}) {
    if (action === "update_instruction") {
      this.state.currentInstruction = payload.instruction;
      return { isError: false, observation: null, stateUpdate: { currentInstruction: payload.instruction } };
    }

    const map = {
      place_stand:           A.PLACE_STAND,
      stand:                 A.PLACE_STAND,
      place_flask:           A.PLACE_FLASK,
      flask:                 A.PLACE_FLASK,
      attach_clamp:          A.ATTACH_CLAMP,
      clamp:                 A.ATTACH_CLAMP,
      place_test_tube:       A.PLACE_TEST_TUBE,
      test_tube:             A.PLACE_TEST_TUBE,
      add_water:             A.ADD_WATER_TEST_TUBE,
      distH2O:               A.ADD_WATER_TEST_TUBE,
      add_nitric_acid:       A.ADD_NITRIC_ACID,
      concHNO3:              A.ADD_NITRIC_ACID,
      connect_delivery_tube: A.CONNECT_DELIVERY_TUBE,
      delivery_tube:         A.CONNECT_DELIVERY_TUBE,
      add_glass_wool:        A.ADD_GLASS_WOOL,
      glass_wool:            A.ADD_GLASS_WOOL,
      add_copper:            A.ADD_COPPER,
      copper_turnings:       A.ADD_COPPER,
      copperTurnings:        A.ADD_COPPER,
      start_reaction:        A.START_REACTION,
      tick_reaction:         A.TICK_REACTION,
      observe_gas:           A.OBSERVE_GAS,
      observe_solution:      A.OBSERVE_SOLUTION,
      record_observations:   A.RECORD_OBSERVATIONS,
      fast_forward:          A.FAST_FORWARD_REACTION,
      reset_experiment:      A.RESET,
    };

    const type = map[action];
    if (!type) {
      return { isError: false, observation: null, stateUpdate: null, currentStep: this.state.currentStep };
    }

    // Strict Chemical Safety & Sequence Requirements for Copper Reaction:
    if ((action === "add_water" || action === "distH2O") && !this.state.testTubePlaced) {
      return { isError: true, observation: "Please place the Test Tube on the workbench before pouring water!" };
    }
    if ((action === "add_nitric_acid" || action === "concHNO3") && !this.state.flaskPlaced) {
      return { isError: true, observation: "Please place the Round-Bottom Flask on the workbench before adding concentrated nitric acid!" };
    }
    if (action === "connect_delivery_tube" || action === "delivery_tube") {
      if (!this.state.flaskPlaced || !this.state.testTubePlaced) {
        return { isError: true, observation: "Please place both the flask and test tube before connecting the delivery tube!" };
      }
    }
    if (action === "add_glass_wool" || action === "glass_wool") {
      if (!this.state.deliveryTubeConnected) {
        return { isError: true, observation: "Please connect the Delivery Tube first before placing the glass wool seal at the top of the test tube!" };
      }
    }
    if (action === "add_copper" || action === "copper_turnings" || action === "copperTurnings") {
      if (!this.state.flaskPlaced) {
        return { isError: true, observation: "Please place the Round-Bottom Flask before adding copper turnings!" };
      }
      if (!this.state.standPlaced) {
        return { isError: true, observation: "Secure the round-bottom flask to the stand before adding reagents!" };
      }
      if (!this.state.nitricAcidAdded) {
        return { isError: true, observation: "Please pour Concentrated Nitric Acid into the flask first!" };
      }
      if (!this.state.testTubePlaced || !this.state.waterInTestTube) {
        return { isError: true, observation: "You must add Distilled Water into the Test Tube receiver before initiating the reaction!" };
      }
      if (!this.state.deliveryTubeConnected) {
        return { isError: true, observation: "Toxic NO₂ gas will escape! Connect the Delivery Tube between flask and test tube before adding copper." };
      }
      if (!this.state.glassWoolAdded) {
        return { isError: true, observation: "Acid mist hazard! Place Glass Wool at the top of the Test Tube before adding copper turnings." };
      }
    }

    const prev = { ...this.state };
    const next = reducer(this.state, { type, payload });
    if (JSON.stringify(next) === JSON.stringify(prev)) {
      return { isError: true, observation: next.currentInstruction || "Please follow apparatus safety steps." };
    }
    this.state = next;

    return {
      isError: false,
      // Reaction ticks fire every 800 ms; don't flood the log with them
      observation: action === "tick_reaction" ? null : "Completed: " + action,
      stateUpdate: next,
      currentStep: next.currentStep,
      experimentComplete: next.experimentComplete,
    };
  }

  resetState() {
    this.state = { ...initialState };
  }

  getResults() {
    if (!this.state.experimentComplete && !this.state.reactionComplete) return null;
    return {
      success: true,
      message: "Properties of Nitric Acid investigation completed successfully!",
      products: [
        "Dense reddish-brown nitrogen dioxide gas (NO₂) evolved and filled the delivery tube",
        "Solution smoothly transformed from emerald green to deep royal blue copper(II) nitrate (Cu(NO₃)₂)",
        "Oxidizing property of concentrated HNO₃ confirmed: Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)",
      ],
    };
  }

  checkAutoUpdates() { return false; }
}

export default ChlorousAcidExperimentContext;
