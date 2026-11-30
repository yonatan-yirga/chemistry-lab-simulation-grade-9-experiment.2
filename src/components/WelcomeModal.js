import { useTranslation } from "../app/context/TranslationContext";

const WelcomeModal = ({ isOpen, onClose }) => {
  const { translate } = useTranslation();
  if (!isOpen) return null;

  const competencies = [
    { key: "ep_competency_1",  },
    { key: "ep_competency_2",  },
    { key: "ep_competency_3",  },
    { key: "ep_competency_4", },
    { key: "ep_competency_5",  },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-500 text-white py-2 sm:py-4 px-2 sm:px-10 flex-shrink-0">
          <div className="flex justify-between items-center gap-1 sm:gap-0">
            <img
              src="https://arifeducation.com/wp-content/uploads/2025/01/output-onlinepngtools-1-300x106.png"
              alt="Arif Education"
              className="h-6 sm:h-10 object-contain max-w-[50px] sm:max-w-none"
              onError={e => { e.target.style.display = "none"; }}/>
            <div className="text-center flex-1 px-1 sm:px-4">
              <h2 className="text-xs sm:text-lg md:text-xl font-bold font-poppins leading-tight">
                {translate("welcome_title")}
              </h2>
              <p className="text-[8px] sm:text-sm font-semibold tracking-wide mt-0.5 opacity-90">
                {translate("chapter_label")} &nbsp;|&nbsp; {translate("ep_experiment_name")}
              </p>
            </div>
          </div>
        </div>

        {/* Body - Keep video left, text right on ALL screens */}
        <div className="p-2 sm:p-6 overflow-y-auto flex-grow">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-6">
            
            {/* Video - Left side - NO BLACK BACKGROUND */}
            <div className="w-full sm:w-[40%] flex-shrink-0">
              <div className="rounded-lg overflow-hidden shadow-lg bg-transparent">
                <video 
                  src="/assets/animations/welcoms.mp4" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full h-auto object-cover"
                  style={{ display: 'block' }}
                />
              </div>
            </div>

            {/* Competencies - Right side */}
            <div className="w-full sm:w-[60%] flex-shrink-0">
              <h3 className="text-xs sm:text-base md:text-lg font-bold text-blue-900 mb-2 sm:mb-4 text-center">
                {translate("learning_competencies")}
              </h3>
              <div className="space-y-1 sm:space-y-2">
                {competencies.map(({ key, emoji }, index) => (
                  <div key={index}
                    className="flex items-start gap-1.5 sm:gap-3 p-1.5 sm:p-2 bg-gray-50 rounded-md border-l-4 border-blue-500">
                    <span className="text-blue-500 mt-0.5 flex-shrink-0 text-xs sm:text-base">✔</span>
                    <span className="text-[10px] sm:text-sm text-gray-700">{emoji} {translate(key)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Objective box */}
          <div className="mt-2 sm:mt-4 bg-blue-50 border border-blue-200 text-blue-900 p-2 sm:p-4 rounded-lg text-center">
            <h4 className="font-bold text-xs sm:text-md mb-0.5 sm:mb-1"> {translate("objective_label")}</h4>
            <p className="text-[10px] sm:text-sm">{translate("ep_objective_text")}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-2 sm:p-4 bg-gray-50 flex-shrink-0 flex justify-center">
          <button onClick={onClose}
            className="bg-gradient-to-r from-blue-900 to-blue-500 text-white font-bold py-2 sm:py-3 px-4 sm:px-8 rounded-lg shadow-lg hover:shadow-xl hover:from-blue-800 hover:to-blue-400 transition-all duration-300 transform hover:-translate-y-1 text-xs sm:text-base">
            {translate("get_started")} 
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;