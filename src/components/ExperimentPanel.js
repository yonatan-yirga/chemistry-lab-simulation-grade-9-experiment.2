// components/ExperimentPanel.js
// Routes the current experiment to its workbench component
import { useExperiment } from "../app/context/ExperimentContext";
import { useTranslation } from "../app/context/TranslationContext";
import ChlorousAcidComponents from "./experiments/ChlorousAcidComponents";
import BariumSulphateComponents from "./experiments/BariumSulphateComponents";

const ExperimentPanel = () => {
  const { currentExperiment } = useExperiment();
  const { translate } = useTranslation();

  if (currentExperiment?.id === "bariumSulphate") {
    return <BariumSulphateComponents />;
  }

  if (currentExperiment?.id === "chlorousAcid") {
    return <ChlorousAcidComponents />;
  }

  // Fallback: no experiment loaded yet
  return (
    <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg shadow-lg flex flex-col h-full relative">
      <div className="bg-gradient-to-r from-blue-500 to-blue-900 text-white p-2 text-center rounded-t-lg shadow-md">
        <h2 className="text-sm font-bold font-poppins flex items-center justify-center gap-2">
          <span>🔬</span>
          <span>{translate("experiment_area") || "Experiment Area"}</span>
        </h2>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
        <div className="text-4xl mb-4">⚡</div>
        <p className="text-lg font-semibold mb-2">
          {translate("no_experiment_running") || "Loading experiment…"}
        </p>
      </div>
    </div>
  );
};

export default ExperimentPanel;
