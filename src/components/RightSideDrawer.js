import { useExperiment } from "../app/context/ExperimentContext";
import { useTranslation } from "../app/context/TranslationContext";
import QuizContent from "./QuizContent";

const RightSideDrawer = ({ contentType, onClose }) => {
  const { translate } = useTranslation();
  const { currentExperiment } = useExperiment();

  // Safe translation helper: if translate(key) returns key, returns fallback instead
  const t = (key, fallback) => {
    const val = translate(key);
    if (val && val !== key) return val;
    return currentExperiment?.text?.[key] || fallback;
  };

  /* ─────────────────────────────────────────────
     Shared CSS injected once
  ───────────────────────────────────────────── */
  const injectStyles = () => {
    if (typeof document === "undefined") return;
    if (document.getElementById("rsd-styles")) return;
    const style = document.createElement("style");
    style.id = "rsd-styles";
    style.textContent = `
      /* ── overlay ── */
      .rsd-overlay {
        position: fixed; inset: 0;
        background: rgba(0,0,0,0.5);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        z-index: 1400;
      }

      /* ── panel ── */
      .rsd-panel {
        position: fixed;
        top: 0; right: 0;
        width: 380px; max-width: 100vw;
        height: 100vh;
        background: linear-gradient(135deg,rgba(255,255,255,.95) 0%,rgba(248,250,252,.9) 100%);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        box-shadow: -8px 0 32px rgba(0,0,0,.15);
        z-index: 1500;
        display: flex; flex-direction: column;
        border-left: 1px solid rgba(255,255,255,.3);
        border-radius: 20px 0 0 20px;
        overflow: hidden;
      }

      /* ── scrollable body ── */
      .rsd-body {
        flex: 1;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      .rsd-body::-webkit-scrollbar { width: 6px; }
      .rsd-body::-webkit-scrollbar-track { background: rgba(0,0,0,.05); border-radius: 3px; }
      .rsd-body::-webkit-scrollbar-thumb { background: #3b82f6; border-radius: 3px; }
      .rsd-body::-webkit-scrollbar-thumb:hover { background: #1e3a8a; }

      /* ── header ── */
      .rsd-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.25rem 1.5rem 1rem;
        background: linear-gradient(90deg,#1e3a8a,#3b82f6);
        border-radius: 20px 0 0 0;
        flex-shrink: 0;
        position: relative;
        overflow: hidden;
      }
      .rsd-header::before {
        content: '';
        position: absolute; inset: 0;
        background: linear-gradient(135deg,rgba(255,255,255,.1) 0%,transparent 50%);
        pointer-events: none;
      }
      .rsd-header h2 {
        color: #fff;
        font-size: 1.15rem;
        font-weight: 700;
        margin: 0;
        text-shadow: 0 2px 4px rgba(0,0,0,.2);
        letter-spacing: .5px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      /* ── close button ── */
      .rsd-close-btn {
        width: 36px; height: 36px;
        background: rgba(255,255,255,.2);
        color: #fff;
        border: 1.5px solid rgba(255,255,255,.3);
        border-radius: 10px;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.2rem; font-weight: bold;
        cursor: pointer;
        transition: all .3s ease;
        backdrop-filter: blur(10px);
        box-shadow: 0 4px 12px rgba(0,0,0,.15);
        flex-shrink: 0;
      }
      .rsd-close-btn:hover {
        background: rgba(255,255,255,.3);
        transform: rotate(90deg) scale(1.08);
        border-color: rgba(255,255,255,.5);
      }

      /* ════════════════════════════════
         PROCEDURE
      ════════════════════════════════ */
      .rsd-procedure-list {
        display: flex; flex-direction: column;
        gap: .8rem;
        padding: 1.2rem 1.5rem 1.5rem;
      }
      .rsd-procedure-step {
        display: flex; align-items: flex-start; gap: 1rem;
        padding: 0.9rem 1rem;
        background: rgba(255,255,255,.8);
        border-radius: 12px;
        border-left: 4px solid #06b6d4;
        transition: all .3s ease;
        box-shadow: 0 2px 8px rgba(0,0,0,.08);
        backdrop-filter: blur(10px);
      }
      .rsd-procedure-step:hover {
        transform: translateX(6px);
        background: rgba(255,255,255,.95);
        box-shadow: 0 4px 16px rgba(0,0,0,.12);
      }
      .rsd-step-number {
        width: 26px; height: 26px; flex-shrink: 0;
        background: linear-gradient(135deg,#06b6d4,#3b82f6);
        color: #fff;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: .8rem; font-weight: 700;
        box-shadow: 0 2px 6px rgba(6,182,212,.4);
      }
      .rsd-step-text {
        color: #1f2937;
        line-height: 1.5;
        font-size: .88rem;
        font-weight: 500;
      }

      /* equation box */
      .rsd-equation-box {
        margin: 0 1.5rem 1.5rem;
        padding: 1rem 1.2rem;
        background: linear-gradient(135deg,rgba(59,130,246,.08) 0%,rgba(30,58,138,.08) 100%);
        border: 2px solid rgba(59,130,246,.2);
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,.08);
      }
      .rsd-equation-box h4 {
        color: #1e3a8a; font-size: .9rem; font-weight: 700;
        margin: 0 0 .7rem;
      }
      .rsd-equation-inner {
        background: #fff;
        border-radius: 8px;
        padding: .8rem 1rem;
        font-family: 'Courier New', monospace;
        font-size: .82rem;
        line-height: 1.7;
        color: #1e3a8a;
        font-weight: bold;
      }

      /* ════════════════════════════════
         OBJECTIVE
      ════════════════════════════════ */
      .rsd-obs-content {
        padding: 1.2rem 1.5rem 1.5rem;
        display: flex; flex-direction: column; gap: .85rem;
      }
      .rsd-obs-content h3 {
        color: #1e3a8a;
        font-size: 1rem; font-weight: 700;
        border-bottom: 2px solid rgba(59,130,246,.15);
        padding-bottom: .4rem;
        margin: .2rem 0 0;
      }

      /* objective list items with checkmark */
      .rsd-obj-item {
        display: flex; align-items: flex-start; gap: .75rem;
        padding: .75rem 1rem;
        background: rgba(240,253,244,.7);
        border: 1px solid rgba(16,185,129,.15);
        border-radius: 10px;
        transition: all .3s ease;
      }
      .rsd-obj-item:hover {
        background: rgba(240,253,244,.95);
        transform: translateX(5px);
        box-shadow: 0 2px 8px rgba(0,0,0,.08);
      }
      .rsd-obj-item .check { color: #10b981; font-weight: bold; margin-top: 1px; flex-shrink: 0; }
      .rsd-obj-item span { font-size: .86rem; color: #1f2937; line-height: 1.45; }

      /* ════════════════════════════════
         OBSERVATION
      ════════════════════════════════ */
      .rsd-obs-card-clean {
        background: #fff;
        border-radius: 12px;
        border-left: 5px solid #06b6d4;
        padding: 1rem 1.2rem;
        box-shadow: 0 2px 10px rgba(0,0,0,.07);
        transition: box-shadow .25s ease;
      }
      .rsd-obs-card-clean:hover {
        box-shadow: 0 4px 18px rgba(0,0,0,.11);
      }
      .rsd-obs-card-clean p {
        font-size: .88rem;
        color: #1f2937;
        line-height: 1.6;
        margin: 0;
      }
      .rsd-obs-card-clean .rsd-card-label {
        font-size: .75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: .06em;
        color: #06b6d4;
        margin-bottom: .4rem;
        display: block;
      }

      .rsd-conclusion-section {
        background: linear-gradient(135deg,#e0f2fe 0%,#f0f9ff 100%);
        border-radius: 12px;
        border-left: 5px solid #10b981;
        padding: 1.1rem 1.3rem;
        box-shadow: 0 2px 10px rgba(0,0,0,.07);
      }
      .rsd-conclusion-section h3 {
        color: #059669 !important;
        border-bottom: none !important;
        padding-bottom: 0 !important;
        margin: 0 0 .7rem !important;
        font-size: .95rem !important;
        display: flex; align-items: center; gap: .4rem;
      }
      .rsd-conclusion-section p {
        font-size: .88rem;
        color: #1f2937;
        line-height: 1.6;
        margin: 0 0 .5rem;
      }
      .rsd-conclusion-section p:last-of-type { margin-bottom: 0; }
      .rsd-chem-eq {
        font-family: 'Courier New', monospace;
        background: rgba(255,255,255,.85);
        padding: .5rem .9rem;
        border-radius: 6px;
        border-left: 3px solid #f59e0b;
        font-size: .82rem; font-weight: 700;
        color: #1e3a8a;
        display: block;
        margin-top: .5rem;
      }

      /* empty state */
      .rsd-empty-state {
        padding: 2rem 1.5rem;
        text-align: center;
      }
      .rsd-empty-state .icon {
        font-size: 3rem;
        margin-bottom: 1rem;
      }
      .rsd-empty-state .title {
        color: #4b5563;
        margin-bottom: .75rem;
        font-size: 1rem;
      }

      /* quiz container */
      .rsd-quiz-container {
        padding: 1.2rem 1.5rem;
      }
    `;
    document.head.appendChild(style);
  };

  injectStyles();

  /* ─────────────────────────────────────────────
     HEADER CONFIG
  ───────────────────────────────────────────── */
  const headerConfig = {
    procedure:   { icon: "📋", label: t("procedure_title", "Experiment Procedure") },
    objective:   { icon: "🎯", label: t("objective_title", "Learning Objectives") },
    observation: { icon: "🔬", label: t("observation_title", "Laboratory Observations") },
    quiz:        { icon: "📝", label: currentExperiment?.quizTitleKey ? t(currentExperiment.quizTitleKey, "Assessment") : t("title_quiz", "Properties of Nitric Acid Assessment") },
  };
  const hc = headerConfig[contentType] || { icon: "ℹ️", label: "Information" };

  /* ─────────────────────────────────────────────
     CONTENT RENDERERS
  ───────────────────────────────────────────── */

  // Procedure Renderer
  const renderProcedure = () => (
    <>
      <div className="rsd-procedure-list">
        {currentExperiment?.procedures && currentExperiment.procedures.length > 0 ? (
          currentExperiment.procedures.map((step, index) => (
            <div key={index} className="rsd-procedure-step">
              <div className="rsd-step-number">{index + 1}</div>
              <div className="rsd-step-text">
                {currentExperiment.procedureKeys ? t(step, step) : step}
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: "1rem", textAlign: "center", color: "#6b7280" }}>
            {t("no_procedure_defined", "No procedure defined for this experiment.")}
          </div>
        )}
      </div>

      {/* Chemical Equation */}
      {currentExperiment?.chemicalEquation && (
        <div className="rsd-equation-box">
          <h4>{t("chemical_equation", "Balanced Chemical Equation:")}</h4>
          <div className="rsd-equation-inner" style={{ textAlign: "center" }}>
            {currentExperiment.chemicalEquation}
          </div>
        </div>
      )}
    </>
  );

  // Objective Renderer
  const renderObjective = () => {
    const objectiveFallbacks = {
      ep_obj_1: "Demonstrate the strong oxidizing property of concentrated nitric acid on copper metal.",
      ep_obj_2: "Identify dense reddish-brown nitrogen dioxide (NO₂) gas evolved during the reaction.",
      ep_obj_3: "Observe the formation and deep royal blue color of copper(II) nitrate solution [Cu(NO₃)₂].",
      ep_obj_4: "Assemble the complete apparatus (Stand, Flask, Clamp, Delivery tube, Test tube) on the workbench.",
      ep_obj_5: "Formulate and balance the molecular and redox half-equations for Cu + 4HNO₃.",
    };

    return (
      <div className="rsd-obs-content">
        <h3>{t("what_you_learn", "What You'll Learn:")}</h3>
        
        {currentExperiment?.objectives && currentExperiment.objectives.length > 0 ? (
          <>
            {currentExperiment.objectives.map((objective, index) => {
              const text = t(objective, objectiveFallbacks[objective] || objective);
              return (
                <div key={index} className="rsd-obj-item">
                  <span className="check">✔</span>
                  <span>{text}</span>
                </div>
              );
            })}
          </>
        ) : (
          <div style={{ padding: "1rem", textAlign: "center", color: "#6b7280" }}>
            {t("no_objectives_defined", "No objectives defined for this experiment.")}
          </div>
        )}
      </div>
    );
  };

  // Observation Renderer – Experiment 3.2 (conservation of mass)
  const renderBariumSulphateObservation = () => (
    <div className="rsd-obs-content">
      <h3>{t("test_results", "Test Results & Findings")}</h3>
      {[
        { c: "#3b82f6", l: "Initial Reagents", k: null, txt: "Ba(NO₃)₂ (2.61 g) and Na₂SO₄ (1.42 g) are white crystalline solids. Each dissolves in 100 mL distilled water to give a clear, colourless 0.1 M solution." },
        { c: "#64748b", l: "Precipitation", k: "bs_obs_precipitate" },
        { c: "#0ea5e9", l: "Filtration", k: "bs_obs_filtrate" },
        { c: "#f59e0b", l: "Evaporation", k: "bs_obs_crystals" },
      ].map((card) => (
        <div key={card.l} className="rsd-obs-card-clean" style={{ borderLeftColor: card.c }}>
          <span className="rsd-card-label" style={{ color: card.c }}>{card.l}</span>
          <p>{card.k ? t(card.k, card.k) : card.txt}</p>
        </div>
      ))}
      <div className="rsd-conclusion-section">
        <h3><span>🏆</span>{t("experimental_conclusion", "Experimental Conclusion")}</h3>
        <p>• Reactants: 2.61 g + 1.42 g = <strong>4.03 g</strong></p>
        <p>• Products: 2.33 g + 1.70 g = <strong>4.03 g</strong></p>
        <p>• {t("bs_conclusion_2", "")}</p>
        <span className="rsd-chem-eq">Ba(NO₃)₂(aq) + Na₂SO₄(aq) → BaSO₄(s)↓ + 2NaNO₃(aq)</span>
      </div>
    </div>
  );

  // Observation Renderer
  const renderObservation = () => currentExperiment?.id === "bariumSulphate" ? renderBariumSulphateObservation() : (
    <div className="rsd-obs-content">
      <h3>{t("test_results", "Test Results & Findings")}</h3>

      <div className="rsd-obs-card-clean" style={{ borderLeftColor: "#3b82f6" }}>
        <span className="rsd-card-label" style={{ color: "#2563eb" }}>
          {t("obs_card_initial_label", "Initial Reagents")}
        </span>
        <p>
          {t("obs_card_initial_text", "Concentrated Nitric Acid (40 mL, 68% HNO₃) is a clear straw-yellow liquid. Copper metal (5 g Cu turnings) is a reddish-brown metallic solid.")}
        </p>
      </div>

      <div className="rsd-obs-card-clean" style={{ borderLeftColor: "#ea580c" }}>
        <span className="rsd-card-label" style={{ color: "#c2410c" }}>
          {t("obs_card_gas_label", "Gas Evolution")}
        </span>
        <p>
          {t("obs_card_gas_text", "A vigorous exothermic reaction takes place. Billowing, dense reddish-brown nitrogen dioxide (NO₂) gas evolves and streams through the delivery tube into the test tube receiver.")}
        </p>
      </div>

      <div className="rsd-obs-card-clean" style={{ borderLeftColor: "#22c55e" }}>
        <span className="rsd-card-label" style={{ color: "#16a34a" }}>
          {t("obs_card_solution_label", "Solution Transformation")}
        </span>
        <p>
          {t("obs_card_solution_text", "The solution changes smoothly from clear/straw-yellow to intense emerald green [Cu(NO₃)₂·NO₂], and finally to deep royal sapphire blue as copper dissolves into aqueous copper(II) nitrate.")}
        </p>
      </div>

      {/* Conclusion */}
      <div className="rsd-conclusion-section">
        <h3>
          <span>🏆</span>
          {t("experimental_conclusion", "Experimental Conclusion")}
        </h3>
        <p><strong>{t("obs_key_principles_title", "Key Scientific Principles:")}</strong></p>
        <p>• {t("obs_principle_1", "Oxidizing Property: Concentrated nitric acid oxidizes copper metal to Cu²⁺.")}</p>
        <p>• {t("obs_principle_2", "Reduction Product: Nitrate ions (NO₃⁻) are reduced to nitrogen dioxide gas (NO₂).")}</p>
        <span className="rsd-chem-eq">
          Cu(s) + 4HNO₃(conc) → Cu(NO₃)₂(aq) + 2NO₂(g)↑ + 2H₂O(l)
        </span>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────
     MAIN RENDER
  ───────────────────────────────────────────── */
  return (
    <>
      {/* backdrop */}
      <div className="rsd-overlay" onClick={onClose} />

      {/* sliding panel */}
      <div className="rsd-panel">
        {/* header */}
        <div className="rsd-header">
          <h2>
            <span>{hc.icon}</span>
            <span>{hc.label}</span>
          </h2>
          <button className="rsd-close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* scrollable body */}
        <div className="rsd-body">
          {contentType === "quiz" ? (
            <div className="rsd-quiz-container">
              <QuizContent onClose={onClose} />
            </div>
          ) : !currentExperiment ? (
            <div className="rsd-empty-state">
              <div className="icon">🧪</div>
              <p className="title">
                {t("select_experiment_prompt", "No experiment selected. Please select an experiment from the menu.")}
              </p>
            </div>
          ) : (
            <>
              {contentType === "procedure"   && renderProcedure()}
              {contentType === "objective"   && renderObjective()}
              {contentType === "observation" && renderObservation()}
              {!["procedure","objective","observation"].includes(contentType) && (
                <div className="rsd-empty-state">
                  <div className="icon" style={{ color: "#9ca3af" }}>📚</div>
                  <p className="title" style={{ color: "#6b7280" }}>
                    {t("select_option", "Select a content type from the navigation menu.")}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default RightSideDrawer;
