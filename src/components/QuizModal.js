import React from "react";
import { useTranslation } from "../app/context/TranslationContext";
import QuizContent from "./QuizContent";
import { useExperiment } from "../app/context/ExperimentContext";

const QuizModal = ({ isOpen, onClose }) => {
  const { translate } = useTranslation();
  const { currentExperiment } = useExperiment();
  const quizTitleKey = currentExperiment?.quizTitleKey || "ep_title_quiz";
  const quizTitle =
    translate(quizTitleKey) !== quizTitleKey
      ? translate(quizTitleKey)
      : currentExperiment?.text?.[quizTitleKey] || "Properties of Nitric Acid Assessment";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg max-h-[90vh] overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-5 py-4 sm:px-6 flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-blue-200 font-bold">
                {translate("title_assessment") || "Chemistry Assessment"}
              </p>
              <h2 className="text-lg font-bold text-white sm:text-xl">
                {quizTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-lg leading-none transition"
              aria-label={translate("close") || "Close"}
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <QuizContent onClose={onClose} />
        </div>
      </div>
    </div>
  );
};

export default QuizModal;
