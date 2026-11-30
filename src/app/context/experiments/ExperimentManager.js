// app/context/experiments/ExperimentManager.js
import { ChlorousAcidExperiment } from "./ChlorousAcidExperiment";

export const ExperimentManager = {
  experiments: {
    chlorousAcid: ChlorousAcidExperiment,
  },

  getAvailableExperiments: () => {
    console.log("Full experiments object:", ExperimentManager.experiments);

    return Object.keys(ExperimentManager.experiments).map((key) => {
      const ExpClass = ExperimentManager.experiments[key];

      if (!ExpClass) {
        console.error(`Experiment class for "${key}" is undefined!`);
        return { id: key, title: key, description: "Missing experiment" };
      }

      return {
        id: key,
        title: ExpClass.title || key.replace(/([A-Z])/g, " $1").trim(),
        description: ExpClass.description || "No description provided.",
      };
    });
  },

  createExperiment: (experimentId) => {
    const ExperimentClass = ExperimentManager.experiments[experimentId];
    if (!ExperimentClass) {
      throw new Error(
        `Experiment with ID "${experimentId}" not found or failed to load.`
      );
    }
    return new ExperimentClass();
  },
};
