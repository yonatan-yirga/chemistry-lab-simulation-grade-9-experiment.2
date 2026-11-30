// app/context/ExperimentContext.js
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { ExperimentManager } from "./experiments/ExperimentManager";


const ExperimentContext = createContext();

// Experiment loaded on start-up. Use "chlorousAcid" for Experiment 3.4.
const DEFAULT_EXPERIMENT = "bariumSulphate";

export const useExperiment = () => {
  return useContext(ExperimentContext);
};

export const ExperimentProvider = ({ children }) => {
  // Current experiment
  const [currentExperiment, setCurrentExperiment] = useState(null);

  // UI state
  const [currentStep, setCurrentStep] = useState(0);
  const [isGuidedMode, setIsGuidedMode] = useState(true);
  const [isExperimentRunning, setIsExperimentRunning] = useState(false);
  const [observations, setObservations] = useState([]);
  const [activeAnimations, setActiveAnimations] = useState([]);
  const [currentInstruction, setCurrentInstruction] = useState(
    "Select an experiment to begin"
  );
  
  // Success feedback state
  const [successFeedback, setSuccessFeedback] = useState({
    isVisible: false,
    message: '',
  });

  // Available experiments
  const [allExperimentsData] = useState(
    ExperimentManager.getAvailableExperiments()
  );

  // Reset key – increments every time reset is called so components can react
  const [resetKey, setResetKey] = useState(0);

  // Add observation helper
  const addObservation = useCallback((text) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setObservations((prev) => [...prev, { timestamp, text }]);
  }, []);

  // Start animation helper
  const startAnimation = useCallback((animationName, duration = 1000) => {
    const animationId = `${animationName}_${Date.now()}`;
    setActiveAnimations((prev) => [
      ...prev,
      {
        id: animationId,
        name: animationName,
        startTime: Date.now(),
      },
    ]);

    setTimeout(() => {
      setActiveAnimations((prev) => prev.filter((a) => a.id !== animationId));
    }, duration);
  }, []);

  // Select and start experiment
  const startExperiment = useCallback(
    (experimentId) => {
      try {
        const experiment = ExperimentManager.createExperiment(experimentId);
        setCurrentExperiment(experiment);
        setIsGuidedMode(true);
        setIsExperimentRunning(true);
        setCurrentStep(0);
        setObservations([]);
        setActiveAnimations([]);
        setCurrentInstruction(experiment.getInstruction(0));

        addObservation(
          `🚀 Starting ${experiment.title} experiment. Follow the instructions.`
        );

        // Video guide removed - experiment ready to start
      } catch (error) {
        console.error("Failed to start experiment:", error);
        addObservation(`❌ Error: ${error.message}`);
      }
    },
    [addObservation]
  );

  useEffect(() => {
    if (!currentExperiment && allExperimentsData.length > 0) {
      startExperiment(DEFAULT_EXPERIMENT);
    }
  }, [currentExperiment, allExperimentsData, startExperiment]);

  // Handle user actions
  const handleUserAction = useCallback(
    (action, payload = {}) => {
      if (!currentExperiment || !isExperimentRunning) return;

      const currentStepData = currentExperiment.steps[currentStep];

      // Execute action on the current experiment first to check validity
      const result = currentExperiment.handleAction(action, payload);

      // Experiment chose to ignore this action (e.g. a stale timed event)
      if (!result || result.ignored) return;

      // If the experiment returns an error (validation failed), show wrong step modal
      if (result.isError || (result.observation && result.observation.startsWith("Please"))) {
        addObservation(`⚠️ ${result.observation}`);
        // Trigger wrong step modal by dispatching a custom event
        window.dispatchEvent(new CustomEvent('showWrongStepModal', {
          detail: { message: result.observation }
        }));
        // CRITICAL: Return early to prevent any state updates when validation fails
        return;
      }

      // In guided mode, check if action matches expected step
      // Exception: conductivity experiment uses free-drag circuit building
      // Experiments that validate their own order skip the generic step check
      const selfValidating =
        currentExperiment?.selfValidating || currentExperiment?.id === "chlorousAcid";
      if (
        isGuidedMode &&
        currentStepData &&
        currentStepData.action !== action &&
        !selfValidating
      ) {
        addObservation(
          `⚠️ Incorrect step. Please: ${currentStepData.instruction}`
        );
        return;
      }

      // Update state
      if (result.stateUpdate) {
        // Create a new state object to ensure re-render
        const newState = {
          ...currentExperiment.state,
          ...result.stateUpdate,
        };
        currentExperiment.state = newState;
      }

      // Update experiment instance to trigger re-render
      // Force re-render by creating a new object reference while preserving prototype
      setCurrentExperiment((prev) => {
        if (!prev) return null;
        const newExperiment = Object.assign(
          Object.create(Object.getPrototypeOf(prev)),
          prev
        );
        return newExperiment;
      });

      // Add observation
      if (result.observation) {
        addObservation(result.observation);
      }

      // Start animation if provided
      if (result.animation) {
        startAnimation(result.animation, result.clearAnimationAfter || 1000);
      }

      // Execute afterAnimation callback if provided
      if (result.afterAnimation) {
        setTimeout(() => {
          const afterObservation = result.afterAnimation();
          if (afterObservation) {
            addObservation(afterObservation);
          }
        }, result.clearAnimationAfter || 1000);
      }

      // Update instruction from experiment state if available
      if (currentExperiment.state?.currentInstruction) {
        setCurrentInstruction(currentExperiment.state.currentInstruction);
      }

      // Update step if experiment provides it (for proper progress calculation)
      if (typeof result.currentStep === 'number') {
        setCurrentStep(result.currentStep);
      }

      // Milestone success feedback provided by the experiment itself
      if (result.successMessage) {
        setSuccessFeedback({ isVisible: true, message: result.successMessage });
      }

      // Handle experiment completion
      if (result.experimentComplete) {
        // Keep isExperimentRunning true so reset still works
        addObservation("🎉 Experiment completed successfully!");
      }

      // Move to next step in guided mode (only if experiment doesn't provide currentStep)
      if (
        isGuidedMode &&
        currentStepData &&
        currentStepData.action === action &&
        typeof result.currentStep !== 'number'
      ) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);

        // Video guide removed

        // Determine delay based on action type (wait for animations to complete)
        let successDelay = 0;
        let nextStepDelay = 2500;

        if (action === "measure_water") {
          successDelay = 5000; // Wait for water pouring animation
          nextStepDelay = 7500;
        } else if (action === "add_calcium_chloride" || action === "add_ammonium_nitrate") {
          successDelay = 4000; // Wait for chemical pouring animation
          nextStepDelay = 6500;
        } else if (action === "add_glass_rod") {
          successDelay = 4000; // Wait for stirring animation
          nextStepDelay = 6500;
        } else if (action === "add_thermometer") {
          successDelay = 2000; // Wait for mercury rising animation
          nextStepDelay = 4500;
        }

        // Show success feedback after animation completes (only for guided mode steps)
        setTimeout(() => {
          setSuccessFeedback({
            isVisible: true,
            message: result.observation || 'Step completed successfully!',
          });
        }, successDelay);

        if (nextStep < currentExperiment.steps.length) {
          setCurrentInstruction(currentExperiment.getInstruction(nextStep));
        } else {
          setCurrentInstruction("🎉 Experiment Complete!");
        }
      }
    },
    [
      currentExperiment,
      currentStep,
      isGuidedMode,
      isExperimentRunning,
      addObservation,
      startAnimation,
    ]
  );

  // Reset experiment - FIXED to properly re-render materials
  const resetExperiment = useCallback(() => {
    if (currentExperiment) {
      // Reset the experiment state
      currentExperiment.resetState();
      
      // Force a complete re-render by creating a new instance
      setCurrentExperiment((prev) => {
        if (!prev) return null;
        // Create a fresh copy to trigger all component updates
        const newExperiment = Object.assign(
          Object.create(Object.getPrototypeOf(prev)),
          prev
        );
        // Ensure state is completely reset
        newExperiment.state = { ...newExperiment.state };
        return newExperiment;
      });
    }

    // Clear all UI state
    setCurrentStep(0);
    setObservations([]);
    setIsExperimentRunning(true); // Keep running so user can continue
    setActiveAnimations([]);
    setResetKey(k => k + 1); // signal all child components to fully reset

    if (currentExperiment) {
      setCurrentInstruction(currentExperiment.getInstruction(0));
      addObservation(
        `🔄 ${currentExperiment.title} reset. Ready to start again.`
      );
      
      // Ready to start after reset
    } else {
      setCurrentInstruction("Select an experiment to begin");
      addObservation("Experiment reset.");
    }
  }, [currentExperiment, addObservation]);

  // Switch to trial mode
  const switchToTrialMode = useCallback(() => {
    setIsGuidedMode(false);
    setCurrentInstruction(
      "🔬 Trial Mode: Try different chemicals and tools freely"
    );
    addObservation("Switched to trial mode. Explore freely!");
  }, [addObservation]);

  // Switch back to guided mode
  const switchToGuidedMode = useCallback(() => {
    setIsGuidedMode(true);
    setCurrentInstruction(
      currentExperiment
        ? currentExperiment.getInstruction(currentStep)
        : "Guided Mode"
    );
    addObservation("Switched to guided mode. Follow the steps.");
  }, [currentExperiment, currentStep, addObservation]);

  // Get current experiment state
  const getExperimentState = () => {
    return currentExperiment ? currentExperiment.state : {};
  };

  // Get experiment components for rendering
  const getExperimentComponents = () => {
    return currentExperiment ? currentExperiment.getComponents() : {};
  };

  // Get experiment results
  const getExperimentResults = () => {
    return currentExperiment ? currentExperiment.getResults() : null;
  };

  // Get progress percentage
  const getProgressPercentage = () => {
    if (!currentExperiment || !currentExperiment.steps.length) return 0;
    return Math.round((currentStep / currentExperiment.steps.length) * 100);
  };

  // Hide success feedback
  const hideSuccessFeedback = useCallback(() => {
    setSuccessFeedback({ isVisible: false, message: '' });
  }, []);

  // Auto-update checker for experiments with timed completions
  useEffect(() => {
    if (!currentExperiment || !isExperimentRunning) return;

    const interval = setInterval(() => {
      if (currentExperiment.checkAutoUpdates && currentExperiment.checkAutoUpdates()) {
        // Update current instruction from experiment state
        const newInstruction = currentExperiment.state.currentInstruction || currentExperiment.getInstruction(currentStep);
        setCurrentInstruction(newInstruction);
        
        // Force re-render when auto-updates occur
        setCurrentExperiment((prev) => {
          if (!prev) return null;
          const newExperiment = Object.assign(
            Object.create(Object.getPrototypeOf(prev)),
            prev
          );
          return newExperiment;
        });
      }
    }, 100); // Check every 100ms for smooth updates

    return () => clearInterval(interval);
  }, [currentExperiment, isExperimentRunning, currentStep]);

  const value = {
    // Current experiment
    currentExperiment,
    startExperiment,
    resetExperiment,

    // Experiment data
    experimentState: getExperimentState(),
    experimentSteps: currentExperiment?.steps || [],
    experimentComponents: getExperimentComponents(),
    experimentResults: getExperimentResults(),
    currentInstruction,

    // Increments on every reset so workbench components can clear local state
    resetKey,

    // Progress
    currentStep,
    observations,
    addObservation,
    progressPercentage: getProgressPercentage(),

    // Modes
    isGuidedMode,
    setIsGuidedMode,
    isExperimentRunning,
    switchToTrialMode,
    switchToGuidedMode,

    // Available experiments
    allExperimentsData,

    // Animations
    activeAnimations,
    startAnimation,

    // Actions
    handleUserAction,

    // Success feedback
    successFeedback,
    hideSuccessFeedback,

    // functions
    getExperimentResults,
  };

  return (
    <ExperimentContext.Provider value={value}>
      {children}
    </ExperimentContext.Provider>
  );
};
