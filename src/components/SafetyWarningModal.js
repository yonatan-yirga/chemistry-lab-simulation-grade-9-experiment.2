import { useState, useEffect } from "react";
import { useTranslation } from "../app/context/TranslationContext";

const SafetyWarningModal = ({ isOpen, onClose }) => {
  const [isTimerComplete, setIsTimerComplete] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [ppeChecked, setPpeChecked] = useState({ goggles: false, gloves: false, labCoat: false });
  const { translate } = useTranslation();

  const allPpeChecked = ppeChecked.goggles && ppeChecked.gloves && ppeChecked.labCoat;

  useEffect(() => {
    if (!isOpen) {
      setPpeChecked({ goggles: false, gloves: false, labCoat: false });
      return;
    }
    setIsTimerComplete(false);
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timer); setIsTimerComplete(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const togglePpe = id => setPpeChecked(prev => ({ ...prev, [id]: !prev[id] }));

  const warningKeys = [
    "ep_safety_1",
    "ep_safety_2",
    "ep_safety_3",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-red-800 text-white p-4 text-center">
          <h2 className="text-lg font-bold">⚠️ {translate("safety_title")}</h2>
        </div>
        <div className="p-4 overflow-y-auto flex-grow">
          <ul className="space-y-3 mb-4">
            {warningKeys.map((key, i) => (
              <li key={i} className="flex items-start gap-3 p-2.5 bg-red-50 rounded-lg border-l-4 border-red-500">
                <span className="text-red-600 font-bold flex-shrink-0 text-sm">⚠️</span>
                <span className="text-xs sm:text-sm text-gray-800 leading-relaxed">{translate(key)}</span>
              </li>
            ))}
          </ul>

          {/* PPE checkboxes */}
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-700 text-center mb-3">
              {translate("click_ppe_to_confirm")}
            </p>
            <div className="flex justify-center gap-4">
              {[
                { id: "goggles",  emoji: "🥽", labelKey: "warning_goggles", checked: ppeChecked.goggles  },
                { id: "gloves",   emoji: "🧤", labelKey: "warning_gloves",  checked: ppeChecked.gloves   },
                { id: "labCoat",  emoji: "🥼", labelKey: "warning_lab_coat",checked: ppeChecked.labCoat  },
              ].map(({ id, emoji, labelKey, checked }) => (
                <button key={id} onClick={() => togglePpe(id)}
                  className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all duration-200
                    ${checked ? "bg-green-100 border-green-500 transform scale-105 shadow-md"
                              : "bg-red-100 border-red-300 hover:bg-red-200 hover:scale-105"}`}>
                  <span className="text-3xl">{emoji}</span>
                  <span className="text-xs font-semibold text-gray-700 mt-1">{translate(labelKey)}</span>
                  <span className="text-xs mt-1">{checked ? "✅" : "⬜"}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>{translate("safety_checklist")}</span>
              <span>{Object.values(ppeChecked).filter(Boolean).length}/3 {translate("confirmed")}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(Object.values(ppeChecked).filter(Boolean).length / 3) * 100}%` }}/>
            </div>
          </div>

          <p className="text-xs text-gray-600 text-center mb-4">
            {translate("ppe_reminder")}
          </p>

          <div className="flex justify-center">
            <button onClick={onClose} disabled={!isTimerComplete || !allPpeChecked}
              className={`font-bold py-2 px-8 rounded-lg shadow-lg transition-all duration-300 text-sm ${
                isTimerComplete && allPpeChecked
                  ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transform hover:-translate-y-1"
                  : "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-500 cursor-not-allowed"
              }`}>
              {!allPpeChecked
                ? `⚠️ ${translate("confirm_ppe_first")}`
                : isTimerComplete
                  ? `✔ ${translate("safety_button")}`
                  : `${translate("countdown_label")} (${countdown}s)`}
            </button>
          </div>
          {allPpeChecked && !isTimerComplete && (
            <p className="text-xs text-blue-600 text-center mt-2">
              {translate("wait_for_timer")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SafetyWarningModal;
