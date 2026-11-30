import { createContext, useContext, useState, useEffect } from "react";

import BARIUM_SULPHATE_TEXT from "./experiments/bariumSulphateText.json";

const TranslationContext = createContext();

const fallbackTranslations = {
  en: {
    ...BARIUM_SULPHATE_TEXT,
    title_assessment: "Chemistry Assessment",
    what_you_learn: "What You'll Learn:",
    test_results: "Test Results & Findings",
    experimental_conclusion: "Experimental Conclusion",
    procedure_title: "Experiment Procedure",
    objective_title: "Learning Objectives",
    observation_title: "Laboratory Observations",
    title_quiz: "Properties of Nitric Acid Assessment",
    chemical_equation: "Balanced Chemical Equation:",
    no_procedure_defined: "No procedure defined for this experiment.",
    no_objectives_defined: "No objectives defined for this experiment.",
    select_experiment_prompt: "No experiment selected. Please select an experiment from the menu.",
    select_option: "Select a content type from the navigation menu.",
    ep_obj_1: "Demonstrate the strong oxidizing property of concentrated nitric acid on copper metal.",
    ep_obj_2: "Identify dense reddish-brown nitrogen dioxide (NO₂) gas evolved during the reaction.",
    ep_obj_3: "Observe the formation and deep royal blue color of copper(II) nitrate solution [Cu(NO₃)₂].",
    ep_obj_4: "Assemble the complete apparatus (Stand, Flask, Clamp, Delivery tube, Test tube) on the workbench.",
    ep_obj_5: "Formulate and balance the molecular and redox half-equations for Cu + 4HNO₃.",
    experiment_title: "Properties of Nitric Acid: Reaction with Copper",
    score: "Score",
    procedure: "Procedure",
    objective: "Objective",
    quiz: "Quiz",
    observation: "Observation",
    reset_experiment: "Reset",
    chemicals: "CHEMICALS",
    tools_data: "TOOLS & DATA",
    observations: "OBSERVATIONS",
    reaction_status: "Reaction Status:",
    not_started: "Not Started",
    close: "Close",
    powered_by: "Powered by",
    welcome: "Welcome to the Chemistry Lab",
    welcome_title: "Chemistry Virtual Laboratory",
    chapter_label: "Unit 3",
    ep_experiment_name: "Properties of Nitric Acid: Reaction with Copper",
    learning_competencies: "Learning Competencies",
    get_started: "Get Started",
    objective_label: "Objective",
    ep_objective_text: "To investigate the oxidizing property of concentrated nitric acid (HNO₃) through its reaction with copper metal (Cu) and observe the products formed (NO₂ gas and Cu(NO₃)₂ solution).",
    safety_title: "Laboratory Safety — Concentrated Nitric Acid",
    safety_warning: "Laboratory Precautions",
    safety_button: "I Understand – Start Experiment",
    countdown_label: "Please read safety rules…",
    warning_goggles: "Safety Goggles",
    warning_gloves: "Nitrile Gloves",
    warning_lab_coat: "Lab Coat",
    click_ppe_to_confirm: "Click each required PPE item to verify compliance:",
    safety_checklist: "PPE Checklist",
    confirmed: "confirmed",
    ppe_reminder: "Proper PPE is mandatory when handling concentrated acids and toxic gas emissions.",
    confirm_ppe_first: "Confirm all PPE items to proceed",
    wait_for_timer: "Please finish reading all safety precautions before starting.",
    ep_safety_1: "Concentrated Nitric Acid (HNO₃) is strongly corrosive and a powerful oxidizing agent. Avoid any contact with skin or clothing.",
    ep_safety_2: "Nitrogen dioxide (NO₂) gas produced during the reaction is toxic, irritating, and suffocating. Perform the experiment in a well-ventilated fume hood.",
    ep_safety_3: "Reaction of copper with concentrated nitric acid is highly exothermic. Ensure the round-bottom flask is firmly clamped.",
    ep_safety_4: "The reaction is strongly exothermic and releases heat rapidly. Handle the apparatus with care and use tongs.",
    ep_competency_1: "Demonstrate the strong oxidizing property of concentrated nitric acid on copper metal.",
    ep_competency_2: "Identify dense reddish-brown nitrogen dioxide (NO₂) gas evolved during the reaction.",
    ep_competency_3: "Observe the formation and deep blue color of copper(II) nitrate solution (Cu(NO₃)₂).",
    ep_competency_4: "Assemble the complete apparatus (Stand, Flask, Clamp, Delivery tube, Test tube) on the workbench.",
    ep_competency_5: "Formulate and balance the molecular and redox half-equations for Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O.",
    materials_equipment: "Materials & Equipment",
    equipment: "Equipment & Apparatus",
    solutions_label: "Chemicals & Reagents",
    stand: "Retort Stand",
    stand_sub: "Iron support base",
    clamp: "Flask Clamp",
    clamp_sub: "Secures flask",
    flask: "Round-Bottom Flask",
    flask_sub: "250 mL Pyrex",
    delivery_tube: "Delivery Tube",
    delivery_tube_sub: "With cork stopper",
    glass_wool: "Glass Wool",
    glass_wool_sub: "Acid mist trap",
    test_tube: "Test Tube",
    test_tube_sub: "Gas receiver",
    tongs: "Crucible Tongs",
    tongs_sub: "For Cu turnings",
    conc_hno3: "Conc. Nitric Acid",
    conc_hno3_sub: "40 mL (68% HNO₃)",
    copper_turnings: "Copper Turnings",
    copper_turnings_sub: "5 g Cu metal",
    distilled_water: "Distilled Water",
    distilled_water_sub: "H₂O for test tube",
    stand_use: "Heavy cast-iron base with a vertical steel rod to support and elevate glassware securely.",
    clamp_use: "Attached to the retort stand to hold the neck of the round-bottom flask firmly in place.",
    flask_use: "250 mL round-bottom flask provides uniform thermal distribution and contains vigorous exothermic reactions.",
    delivery_tube_use: "Bent glass delivery tubing with a cork stopper to direct evolved nitrogen dioxide (NO₂) gas safely into the test tube.",
    glass_wool_use: "Loosely placed glass wool around the flask neck/stopper to trap acid mist while allowing NO₂ gas to flow through.",
    test_tube_use: "Receives the delivered NO₂ gas and contains water to observe gas dissolution and color.",
    tongs_use: "Used to safely pick up and transfer 5 g of copper turnings into the concentrated nitric acid.",
    conc_hno3_use: "Concentrated nitric acid (40 mL, 68%) acts as a powerful oxidizing agent that oxidizes copper metal to Cu²⁺.",
    copper_turnings_use: "5 g of reddish-brown metallic copper turnings (Cu) providing high surface area for rapid reaction with HNO₃.",
    water_use: "Distilled water placed in the test tube to absorb and react with the incoming nitrogen dioxide gas.",
    view_info: "View information",
    use: "Laboratory Use",
    running: "Running",
    observations_results: "Observations & Results",
    progress_label: "Progress",
    experiment_ready: "Apparatus Ready",
    drag_items_hint: "Drag apparatus items to workbench to assemble setup",
    ep_drag_hint: "Assemble the setup: Stand → Flask → Clamp → Test tube + Water → Conc. HNO₃ → Delivery tube → Glass wool → Tongs + Cu",
    reaction_timer: "Reaction Timer",
    simulated_time: "80s Simulated Time",
    reaction_active: "Vigorous Exothermic Reaction in Progress",
    reaction_completed: "Reaction Completed — Copper Dissolved",
    results_log: "Observations & Findings Log",
    observation_label: "Parameter / Observation",
    note_label: "Scientific Finding",
    balanced_equation: "Balanced Chemical Equation",
    redox_half_reactions: "Redox Half-Reactions",
    oxidation_half: "Oxidation: Cu(s) → Cu²⁺(aq) + 2e⁻ (Copper is oxidized)",
    reduction_half: "Reduction: 2NO₃⁻(aq) + 4H⁺(aq) + 2e⁻ → 2NO₂(g) + 2H₂O(l) (Nitrate is reduced)",
    overall_equation: "Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)",
    discussion_questions: "Discussion & Analysis Questions",
    ep_q1: "1. What color developed in the solution? → Deep blue / greenish-blue due to Cu(NO₃)₂ formation.",
    ep_q2: "2. What gas evolved during the reaction and what is its color? → Nitrogen dioxide (NO₂), dense reddish-brown gas.",
    ep_q3: "3. Why does nitric acid react with copper when dilute HCl does not? → HNO₃ is a strong oxidizing acid, not just a proton donor.",
    ep_q4: "4. What is the role of glass wool in the apparatus? → Traps acid droplets while letting NO₂ gas pass into the delivery tube.",
    experiment_complete: "Experiment Completed Successfully!",
    conclusion: "Scientific Conclusion",
    ep_conclusion_1: "Concentrated nitric acid powerfully oxidizes copper metal to copper(II) nitrate (Cu(NO₃)₂), turning the solution deep royal blue.",
    ep_conclusion_2: "Nitrate ions are reduced to nitrogen dioxide (NO₂), producing dense, choking reddish-brown fumes that flow through the delivery tube.",
    title_quiz: "Properties of Nitric Acid Assessment",
    ep_title_quiz: "Properties of Nitric Acid Assessment",
    quiz_q1_question: "What is the color of the gas evolved when copper reacts with concentrated nitric acid?",
    "quiz_q1_opt0": "Colorless",
    "quiz_q1_opt1": "Dense Reddish-Brown",
    "quiz_q1_opt2": "Pale Yellow-Green",
    "quiz_q1_opt3": "Deep Purple",
    "quiz_q1_explanation": "Nitrogen dioxide (NO₂) is a dense, suffocating reddish-brown gas formed when concentrated nitric acid is reduced by copper.",
    quiz_q2_question: "What is the oxidation state change of Copper (Cu) in this reaction?",
    "quiz_q2_opt0": "0 to +1",
    "quiz_q2_opt1": "0 to +2",
    "quiz_q2_opt2": "+2 to 0",
    "quiz_q2_opt3": "+1 to +2",
    "quiz_q2_explanation": "Copper metal (Cu⁰) is oxidized to copper(II) ions (Cu²⁺ in Cu(NO₃)₂), losing two electrons.",
    quiz_q3_question: "What primary property of concentrated nitric acid allows it to react vigorously with copper?",
    "quiz_q3_opt0": "It acts as a weak reducing agent",
    "quiz_q3_opt1": "It acts as a powerful oxidizing agent",
    "quiz_q3_opt2": "It acts only as a dehydrating agent",
    "quiz_q3_opt3": "It acts as an inert solvent",
    "quiz_q3_explanation": "Nitric acid (HNO₃) is a powerful oxidizing agent capable of oxidizing unreactive metals below hydrogen in the reactivity series, like copper.",
    quiz_q4_question: "What causes the solution in the round-bottom flask to develop a deep blue color?",
    "quiz_q4_opt0": "Formation of hydrated Cu²⁺ ions in Copper(II) Nitrate [Cu(NO₃)₂]",
    "quiz_q4_opt1": "Dissolution of nitrogen gas in water",
    "quiz_q4_opt2": "Suspension of unreacted copper turnings",
    "quiz_q4_opt3": "Formation of acidic nitrate precipitate",
    "quiz_q4_explanation": "As copper dissolves, aqueous Cu²⁺ ions form hydrated complexes [Cu(H₂O)₆]²⁺ which absorb red-orange light and impart a characteristic deep blue color.",
    quiz_q5_question: "Which balanced equation accurately represents the reaction of copper with CONCENTRATED nitric acid?",
    "quiz_q5_opt0": "Cu + 4HNO₃(conc) → Cu(NO₃)₂ + 2NO₂ + 2H₂O",
    "quiz_q5_opt1": "3Cu + 8HNO₃(dil) → 3Cu(NO₃)₂ + 2NO + 4H₂O",
    "quiz_q5_opt2": "Cu + 2HNO₃ → Cu(NO₃)₂ + H₂",
    "quiz_q5_opt3": "2Cu + 2HNO₃ → 2CuNO₃ + H₂O",
    "quiz_q5_explanation": "Concentrated HNO₃ yields NO₂ (reddish-brown gas) and Cu(NO₃)₂: Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O. (Dilute HNO₃ would yield colorless NO gas instead).",
    question_of: "Question",
    of: "of",
    score_label: "Score",
    next_question: "Next Question",
    finish_quiz: "Finish Quiz",
    back_to_experiment: "Back to Experiment",
    quiz_complete: "Quiz Completed!",
    score_summary_text: "Great effort on the Properties of Nitric Acid assessment!",
    explanation_label: "Explanation",
    procedure_title: "Experiment Procedure",
    objective_title: "Learning Objectives",
    observation_title: "Laboratory Observations & Analysis",
    wrong_step_title: "Wrong Step!",
    wrong_step_message: "That's not the correct step. Please follow the instructions.",
    step_completed_successfully: "Step completed successfully!",
    feedback_text: "Excellent! Step completed.",
    about_us: "About Us",
    report: "Report",
    fullscreen: "Fullscreen",
    language: "Language",
        ep_obj_1: "Demonstrate the strong oxidizing property of concentrated nitric acid on copper metal.",
    ep_obj_2: "Identify dense reddish-brown nitrogen dioxide (NO₂) gas evolved during the reaction.",
    ep_obj_3: "Observe the formation and deep royal blue color of copper(II) nitrate solution [Cu(NO₃)₂].",
    ep_obj_4: "Assemble the complete apparatus (Stand, Flask, Clamp, Delivery tube, Test tube) on the workbench.",
    ep_obj_5: "Formulate and balance the molecular and redox half-equations for Cu + 4HNO₃.",
    ep_proc_step_1: "Place the Retort Stand on the workbench.",
    ep_proc_step_2: "Place the Round-Bottom Flask next to the stand.",
    ep_proc_step_3: "Attach the Clamp to secure the flask.",
    ep_proc_step_4: "Place the Test Tube on the right side.",
    ep_proc_step_5: "Pour Distilled Water into the Test Tube.",
    ep_proc_step_6: "Pour 40 mL Concentrated Nitric Acid into the flask.",
    ep_proc_step_7: "Connect the Delivery Tube between flask and test tube.",
    ep_proc_step_8: "Place Glass Wool around the flask neck.",
    ep_proc_step_9: "Add 5 g Copper Turnings into the flask.",
    ep_proc_step_10: "Observe the reaction, brown NO₂ gas, and solution color change.",
    ep_proc_step_11: "Review observations and balanced chemical equation.",
    ep_proc_step_12: "Watch the reaction proceed (80 seconds simulated time) as copper dissolves.",
    ep_proc_step_13: "Review observations, balanced chemical equation, and complete the analysis quiz.",
    ep_proc_step_14: "Record your observations, balanced redox equation, and answer the analysis quiz questions."
  }
};

export const TranslationProvider = ({ children }) => {
  const [translations, setTranslations] = useState({});
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load translation.json as primary, fallback to extended
    fetch("/translation.json")
      .then((response) => response.json())
      .then((primaryData) => {
        setTranslations(primaryData);
        const storedLang = localStorage.getItem("lang");
        if (storedLang && primaryData[storedLang]) {
          setCurrentLanguage(storedLang);
        } else {
          setCurrentLanguage("en");
        }
        setIsLoading(false);
      })
      .catch(() => {
        setTranslations(fallbackTranslations);
        setIsLoading(false);
      });
  }, []);

  const changeLanguage = (lang) => {
    if (translations[lang]) {
      setCurrentLanguage(lang);
      localStorage.setItem("lang", lang);
    } else {
      console.warn(`Language ${lang} not found in translations.`);
    }
  };

  const translate = (key) => {
    const fallback = fallbackTranslations.en[key] || key;
    const translation = translations[currentLanguage]?.[key] ?? fallbackTranslations[currentLanguage]?.[key] ?? fallback;

    if (translation && typeof translation === "object") {
      console.error(
        `⚠️ TRANSLATION ERROR: Key "${key}" returns an object, not a string!`
      );
      return fallback;
    }

    if (
      !translation ||
      (typeof translation !== "string" && typeof translation !== "number")
    ) {
      return fallback;
    }

    return translation;
  };

  const getAvailableLanguages = () => {
    return Object.keys(translations);
  };

  return (
    <TranslationContext.Provider
      value={{
        currentLanguage,
        changeLanguage,
        translate,
        getAvailableLanguages,
        isLoading,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);
