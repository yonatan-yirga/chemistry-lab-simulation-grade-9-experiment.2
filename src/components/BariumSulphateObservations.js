// components/BariumSulphateObservations.js
// Observation panel for Experiment 3.2 (Law of Conservation of Mass)
import { useTranslation } from "../app/context/TranslationContext";
import { useExperiment } from "../app/context/ExperimentContext";
import { SEQUENCE, stageIndex } from "../app/context/experiments/BariumSulphateExperiment";
import TEXT from "../app/context/experiments/bariumSulphateText.json";

const fmt = (v) => (v == null ? "—" : `${v.toFixed(2)} g`);

const BariumSulphateObservations = () => {
  const { translate } = useTranslation();
  const { currentExperiment } = useExperiment();
  const tr = (k) => {
    const v = translate(k);
    return v && v !== k ? v : TEXT[k] || k;
  };

  const state = currentExperiment?.state || {};
  const stage = state.stage || 0;
  const done = (id) => stage > stageIndex(id);
  const m = state.measured || {};
  const procDone = state.experimentComplete ? 7 : Math.max(0, (SEQUENCE[stage]?.proc || 1) - 1);
  const pct = Math.round((stage / SEQUENCE.length) * 100);

  const reactants = m.baNO3 != null && m.na2SO4 != null ? m.baNO3 + m.na2SO4 : null;
  const products = m.baSO4 != null && m.naNO3 != null ? m.baSO4 + m.naNO3 : null;

  const facts = [
    done("pour_b") && { c: "border-slate-300", t: tr("bs_obs_precipitate") },
    done("filter") && { c: "border-sky-300", t: tr("bs_obs_filtrate") },
    done("evaporated") && { c: "border-amber-300", t: tr("bs_obs_crystals") },
  ].filter(Boolean);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-slate-100 rounded-lg shadow-lg flex flex-col h-full overflow-hidden">
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-t-lg shadow-md flex-shrink-0">
        <h2 className="text-[10px] sm:text-sm font-bold text-center">
          {translate("observations_results") !== "observations_results" ? translate("observations_results") : "Observations & Results"}
        </h2>
      </div>

      {/* progress */}
      <div className="px-2 pt-1.5 sm:px-3 sm:pt-2 flex-shrink-0">
        <div className="bg-white/80 rounded-lg p-1.5 sm:p-2 border border-blue-100 shadow-sm">
          <div className="flex justify-between text-[9px] sm:text-xs font-semibold text-blue-900 mb-1">
            <span>{translate("progress_label") !== "progress_label" ? translate("progress_label") : "Progress"}</span>
            <span className={state.experimentComplete ? "text-green-600 font-bold" : "text-blue-700"}>
              {procDone}/7 ({pct}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
            <div className="h-1.5 sm:h-2 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 to-emerald-500"
              style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 sm:p-2 space-y-2 sm:space-y-3">
        {/* mass table */}
        <div className="rounded-xl border border-blue-200 bg-white/85 p-2 shadow-sm">
          <div className="text-xs font-bold text-blue-900 mb-1.5">⚖️ {tr("bs_obs_mass_table")}</div>
          <table className="w-full text-[10px] sm:text-[11px]">
            <tbody>
              <tr className="text-blue-800 font-bold"><td colSpan="2">{tr("bs_obs_reactants")}</td></tr>
              <tr><td className="font-mono">Ba(NO₃)₂</td><td className="text-right font-mono">{fmt(m.baNO3)}</td></tr>
              <tr><td className="font-mono">Na₂SO₄</td><td className="text-right font-mono">{fmt(m.na2SO4)}</td></tr>
              <tr className="border-t border-blue-100 font-bold"><td>{tr("bs_obs_total")}</td><td className="text-right font-mono">{fmt(reactants)}</td></tr>
              <tr className="text-emerald-800 font-bold"><td colSpan="2" className="pt-1.5">{tr("bs_obs_products")}</td></tr>
              <tr><td className="font-mono">BaSO₄ (s)</td><td className="text-right font-mono">{fmt(m.baSO4)}</td></tr>
              <tr><td className="font-mono">NaNO₃</td><td className="text-right font-mono">{fmt(m.naNO3)}</td></tr>
              <tr className="border-t border-emerald-100 font-bold"><td>{tr("bs_obs_total")}</td><td className="text-right font-mono">{fmt(products)}</td></tr>
            </tbody>
          </table>
          {reactants != null && products != null && Math.abs(reactants - products) < 0.005 && (
            <div className="mt-1.5 rounded-lg bg-green-50 border border-green-300 p-1.5 text-[10px] font-bold text-green-800 text-center">
              {reactants.toFixed(2)} g = {products.toFixed(2)} g · {tr("bs_obs_conserved")}
            </div>
          )}
        </div>

        {/* equation */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-2 shadow-sm">
          <div className="text-xs font-bold text-blue-900 mb-1">⚗️ {translate("balanced_equation") !== "balanced_equation" ? translate("balanced_equation") : "Balanced Chemical Equation"}</div>
          <div className="font-mono text-[10px] bg-white/90 rounded p-1.5 text-blue-950 border border-blue-100 font-bold text-center">
            Ba(NO₃)₂(aq) + Na₂SO₄(aq) → BaSO₄(s)↓ + 2NaNO₃(aq)
          </div>
        </div>

        {/* observations as they happen */}
        {facts.map((f, i) => (
          <div key={i} className={`rounded-lg border-l-4 ${f.c} bg-white/85 p-2 text-[10px] sm:text-[11px] text-gray-800 shadow-sm`}>
            {f.t}
          </div>
        ))}

        {/* analysis questions – answers appear once the masses are known */}
        {done("weigh_nano3") && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2 shadow-sm">
            <div className="text-xs font-bold text-amber-900 mb-1.5">❓ {tr("bs_obs_questions")}</div>
            <div className="space-y-1.5 text-[10px] text-amber-950">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div key={n} className="bg-white/80 p-1.5 rounded border border-amber-200">
                  <strong className="text-amber-800 block mb-0.5">{tr(`bs_q${n}`)}</strong>
                  <span>{tr(`bs_a${n}`)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {state.experimentComplete && (
          <div className="rounded-xl border-2 border-green-400 bg-gradient-to-r from-green-50 to-emerald-50 p-2.5 shadow-md">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-2xl">🏆</span>
              <span className="font-bold text-green-800 text-sm">
                {translate("experiment_complete") !== "experiment_complete" ? translate("experiment_complete") : "Experiment Complete!"}
              </span>
            </div>
            <div className="text-[11px] text-green-800 space-y-1">
              <p>✅ {tr("bs_conclusion_1")}</p>
              <p>✅ {tr("bs_conclusion_2")}</p>
            </div>
            <div className="mt-2 p-1.5 bg-white/80 rounded-lg border border-green-200 text-[11px] text-gray-700 italic text-center">
              {translate("quiz_prompt") !== "quiz_prompt" ? translate("quiz_prompt") : "Click the Quiz button in the top menu to complete the assessment!"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BariumSulphateObservations;
