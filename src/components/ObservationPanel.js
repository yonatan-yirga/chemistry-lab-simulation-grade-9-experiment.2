// components/ObservationPanel.js
// Properties of Nitric Acid: Reaction with Copper
import { useTranslation } from "../app/context/TranslationContext";
import { useExperiment } from "../app/context/ExperimentContext";
import BariumSulphateObservations from "./BariumSulphateObservations";

const ObservationPanel = () => {
  const { translate } = useTranslation();
  const { currentExperiment } = useExperiment();

  if (currentExperiment?.id === "bariumSulphate") return <BariumSulphateObservations />;

  const state = currentExperiment?.state || {};

  const stepKeys = [
    { key: "standPlaced",           stepKey: "ep_proc_step_1" },
    { key: "flaskPlaced",           stepKey: "ep_proc_step_2" },
    { key: "testTubePlaced",        stepKey: "ep_proc_step_3" },
    { key: "waterInTestTube",       stepKey: "ep_proc_step_4" },
    { key: "nitricAcidAdded",       stepKey: "ep_proc_step_5" },
    { key: "deliveryTubeConnected", stepKey: "ep_proc_step_6" },
    { key: "glassWoolAdded",        stepKey: "ep_proc_step_7" },
    { key: "copperAdded",           stepKey: "ep_proc_step_8" },
    { key: "gasObserved",           stepKey: "ep_proc_step_9" },
    { key: "reactionComplete",      stepKey: "ep_proc_step_10" },
  ];

  const completedCount = stepKeys.filter(s => state[s.key] || (s.key === "gasObserved" && (state.gasObserved || state.solutionColorObserved)) || (s.key === "reactionComplete" && state.observationsRecorded)).length;
  const totalSteps = stepKeys.length;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-slate-100 rounded-lg shadow-lg flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-t-lg shadow-md flex-shrink-0">
        <h2 className="text-[10px] sm:text-sm font-bold flex items-center justify-center gap-2">
          
          <span>{translate("observations_results") || "Observations & Results"}</span>
        </h2>
      </div>

      {/* Progress */}
      <div className="px-2 pt-1.5 sm:px-3 sm:pt-2 flex-shrink-0">
        <div className="bg-white/80 rounded-lg p-1.5 sm:p-2 border border-blue-100 shadow-sm">
          <div className="flex justify-between text-[9px] sm:text-xs font-semibold text-blue-900 mb-1">
            <span>{translate("progress_label") || "Progress"}</span>
            <span className={completedCount === totalSteps ? "text-green-600 font-bold" : "text-blue-700"}>
              {completedCount}/{totalSteps} ({Math.round((completedCount / totalSteps) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
            <div
              className="h-1.5 sm:h-2 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 to-emerald-500"
              style={{ width: `${Math.round((completedCount / totalSteps) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-1.5 sm:p-2 space-y-2 sm:space-y-3">
        {/* Initial Empty State */}
        {!state.standPlaced && (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <span className="text-5xl mb-3">⚗️</span>
            <p className="font-semibold text-sm text-gray-600">{translate("experiment_ready") || "Apparatus Ready"}</p>
            <p className="text-xs mt-1 text-center px-4 text-gray-500">
              {translate("ep_proc_step_1") || "Place the Retort Stand on the workbench."}
            </p>
          </div>
        )}

        {/* Live Reaction Monitor Card */}
        {state.reactionStarted && (
          <div className="rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50/80 p-2.5 shadow-sm">
            <div className="text-xs font-bold text-amber-900 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span>🔥</span> {translate("reaction_monitor") || "Reaction Monitor"}
              </span>
              <span className="font-mono text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                {state.reactionTime}s / 80s
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="bg-white/80 p-1.5 rounded border border-amber-200">
                <span className="text-gray-500 block">{translate("temperature_label") || "Temperature:"}</span>
                <span className="font-bold text-red-600 text-xs">{state.temperature}°C ({translate("exothermic_label") || "Exothermic"})</span>
              </div>
              <div className="bg-white/80 p-1.5 rounded border border-amber-200">
                <span className="text-gray-500 block">{translate("gas_evolution_label") || "NO₂ Gas Evolution"}</span>
                <span className="font-bold text-amber-700 text-xs">{translate("gas_evolution_desc") || "Dense Red-Brown"}</span>
              </div>
              <div className="bg-white/80 p-1.5 rounded border border-amber-200">
                <span className="text-gray-500 block">{translate("solution_color_label") || "Solution Color"}</span>
                <span className="font-bold text-blue-700 text-xs">
                  {state.solutionColor === "deep_blue" ? "Deep Royal Blue" : state.solutionColor === "emerald_green" ? "Emerald Green" : "Light Green"}
                </span>
              </div>
              <div className="bg-white/80 p-1.5 rounded border border-amber-200">
                <span className="text-gray-500 block">{translate("copper_remaining_label") || "Copper Remaining"}</span>
                <span className="font-bold text-orange-600 text-xs">{state.copperRemaining} g / 5.0 g</span>
              </div>
            </div>
          </div>
        )}

        {/* Chemical Equation & Redox Half-Reactions */}
        {state.copperAdded && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-2.5 shadow-sm">
            <div className="text-xs font-bold text-blue-900 mb-1.5 flex items-center gap-1">
              <span>⚗️</span> {translate("balanced_equation") || "Balanced Chemical Equation"}
            </div>
            <div className="font-mono text-[10.5px] bg-white/90 rounded p-2 text-blue-950 border border-blue-100 font-bold text-center">
              Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)
            </div>
            <div className="mt-1.5 space-y-1 text-[9.5px] text-gray-700">
              <div className="bg-white/70 p-1 rounded border border-blue-50 font-mono">
                <strong className="text-red-700">{translate("oxidation_label") || "Oxidation:"}</strong> Cu(s) → Cu²⁺(aq) + 2e⁻
              </div>
              <div className="bg-white/70 p-1 rounded border border-blue-50 font-mono">
                <strong className="text-indigo-700">{translate("reduction_label") || "Reduction:"}</strong> 2NO₃⁻(aq) + 4H⁺(aq) + 2e⁻ → 2NO₂(g) + 2H₂O(l)
              </div>
            </div>
          </div>
        )}

        {/* Observation and Analysis (Questions A, B, C) */}
        {state.reactionStarted && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 shadow-sm">
            <div className="text-xs font-bold text-amber-900 mb-1.5 flex items-center gap-1">
              <span>❓</span> {translate("observation_and_analysis") || "Observation and Analysis"}
            </div>
            <div className="space-y-1.5 text-[10px] text-amber-950">
              <div className="bg-white/80 p-2 rounded border border-amber-200">
                <strong className="text-amber-800 block mb-0.5">{translate("obs_q1_label") || "A. Color observed in the solution:"}</strong>
                <span>{translate("obs_q1_text") || "Solution changed from colorless to emerald green, and finally to deep royal blue due to hydrated copper(II) nitrate [Cu(NO₃)₂]."}</span>
              </div>
              <div className="bg-white/80 p-2 rounded border border-amber-200">
                <strong className="text-amber-800 block mb-0.5">{translate("obs_q2_label") || "B. Gas evolved & color:"}</strong>
                <span>{translate("obs_q2_text") || "Dense, suffocating reddish-brown nitrogen dioxide (NO₂) gas evolved vigorously."}</span>
              </div>
              <div className="bg-white/80 p-2 rounded border border-amber-200">
                <strong className="text-amber-800 block mb-0.5">{translate("obs_q3_label") || "C. Reaction equation:"}</strong>
                <span className="font-mono text-blue-900 font-bold block mt-0.5">{translate("obs_q3_text") || "Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)"}</span>
              </div>
            </div>
          </div>
        )}

        {/* Completion Card */}
        {state.experimentComplete && (
          <div className="rounded-xl border-2 border-green-400 bg-gradient-to-r from-green-50 to-emerald-50 p-3 shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🏆</span>
              <span className="font-bold text-green-800 text-sm">{translate("experiment_complete") || "Experiment Complete!"}</span>
            </div>
            <div className="text-xs text-green-800 space-y-1">
              <p>✅ {translate("ep_conclusion_1") || "Concentrated nitric acid powerfully oxidizes copper metal to copper(II) nitrate, turning the solution deep royal blue."}</p>
              <p>✅ {translate("ep_conclusion_2") || "Nitrate ions are reduced to nitrogen dioxide (NO₂), producing dense, choking reddish-brown fumes that flow through the delivery tube."}</p>
            </div>
            <div className="mt-2 p-2 bg-white/80 rounded-lg border border-green-200 text-xs text-gray-700 italic text-center">
              {translate("quiz_prompt") || "Click the Quiz button in the top menu to complete the assessment!"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ObservationPanel;
