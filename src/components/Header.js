import { useExperiment } from "../app/context/ExperimentContext";
import { useTranslation } from "../app/context/TranslationContext";

const Header = ({
  onOpenQuizModal,
  onResetExperiment,
  onOpenDrawer, // NEW: Receive drawer handler from App.js
  experimentTitle,
  isExperimentRunning,
}) => {
  const {
    currentExperiment,
  } = useExperiment();
  const { translate } = useTranslation();

  const handleOpenDrawer = (contentType) => {
    if (onOpenDrawer) {
      onOpenDrawer(contentType);
    }
  };

  // Use translated experiment name from translation file (works for all languages)
  const titleKey = currentExperiment?.titleKey || "ep_experiment_name";
  const translatedTitle = translate(titleKey);
  const displayExperimentTitle =
    (translatedTitle !== titleKey ? translatedTitle : currentExperiment?.text?.[titleKey]) ||
    experimentTitle ||
    (currentExperiment ? currentExperiment.title : null) ||
    translate("experiment_title") ||
    "Chemistry Virtual Lab";

  return (
    <>
      <header className="bg-gradient-to-r from-blue-900 to-blue-500 text-white px-2 py-1.5 sm:p-3 shadow-md flex-shrink-0">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-1 sm:gap-4 min-w-0">
            <img
              src="https://arifeducation.com/wp-content/uploads/2025/01/output-onlinepngtools-1-300x106.png"
              alt="Powered by Arif Education"
              className="h-6 sm:h-10 flex-shrink-0"
            />
            <div className="min-w-0">
              <h1
                className="text-xs sm:text-lg font-bold font-poppins truncate"
                data-translate="experiment_title"
              >
                {displayExperimentTitle}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-6 flex-shrink-0">
            {isExperimentRunning && (
              <div className="hidden sm:flex items-center gap-2 bg-green-600/30 backdrop-blur-sm border border-green-400/30 rounded px-2 py-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs font-semibold">{translate("running")}</span>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="bg-transparent py-0.5 px-1 sm:py-1 sm:px-4 flex justify-end flex-shrink-0">
        <nav className="flex items-center gap-1 flex-wrap">
          <button
            onClick={() => handleOpenDrawer("procedure")}
            className="bg-gradient-to-r from-blue-500 to-blue-900 text-white border border-white/20 rounded px-1.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 hover:from-blue-900 hover:to-blue-500 transition-all"
          >
            <i className="fas fa-flask text-[9px] sm:text-xs"></i>
            <span>{translate("procedure")}</span>
          </button>
          <button
            onClick={() => handleOpenDrawer("objective")}
            className="bg-gradient-to-r from-blue-500 to-blue-900 text-white border border-white/20 rounded px-1.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 hover:from-blue-900 hover:to-blue-500 transition-all"
          >
            <i className="fas fa-bullseye text-[9px] sm:text-xs"></i>
            <span>{translate("objective")}</span>
          </button>
          <button
            onClick={onOpenQuizModal}
            className={`bg-gradient-to-r from-blue-500 to-blue-900 text-white border border-white/20 rounded px-1.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 hover:from-blue-900 hover:to-blue-500 transition-all ${
              !isExperimentRunning ? "opacity-70 cursor-not-allowed" : ""
            }`}
            disabled={!isExperimentRunning}
          >
            <i className="fas fa-question-circle text-[9px] sm:text-xs"></i>
            <span>{translate("quiz")}</span>
          </button>
          <button
            onClick={() => handleOpenDrawer("observation")}
            className="bg-gradient-to-r from-blue-500 to-blue-900 text-white border border-white/20 rounded px-1.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 hover:from-blue-900 hover:to-blue-500 transition-all"
          >
            <i className="fas fa-eye text-[9px] sm:text-xs"></i>
            <span>{translate("observation")}</span>
          </button>
          <button
            onClick={onResetExperiment}
            className={`bg-gradient-to-r from-yellow-500 to-yellow-700 text-white border border-white/20 rounded px-1.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 hover:from-yellow-700 hover:to-yellow-500 transition-all ${
              !currentExperiment ? "opacity-70 cursor-not-allowed" : ""
            }`}
            disabled={!currentExperiment}
          >
            <i className="fas fa-redo text-[9px] sm:text-xs"></i>
            <span>{translate("reset_experiment")}</span>
          </button>
        </nav>
      </div>
    </>
  );
};

export default Header;
