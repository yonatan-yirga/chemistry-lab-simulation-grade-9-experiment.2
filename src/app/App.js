// app/App.js

import { useState, useEffect } from "react";

import Header from "../components/Header";
import WelcomeModal from "../components/WelcomeModal";
import SafetyWarningModal from "../components/SafetyWarningModal";
import WrongStepModal from "../components/WrongStepModal";
import QuizModal from "../components/QuizModal";

import ChemicalsAndToolsPanel from "../components/ChemicalsAndToolsPanel";
import ExperimentPanel from "../components/ExperimentPanel";
import ObservationPanel from "../components/ObservationPanel";

import FloatingMenu from "../components/FloatingMenu";
import RightSideDrawer from "../components/RightSideDrawer";
import Footer from "../components/Footer";
import OrientationGuard from "../components/OrientationGuard";

import { useExperiment } from "./context/ExperimentContext";
import { AvatarGuidanceProvider } from "./context/AvatarGuidanceContext";

import SuccessFeedback from "../components/SuccessFeedback";
import VideoGuideContainer from "../components/VideoGuideContainer";

import soundManager from "../utils/soundEffects";

import "./App.css";

function App() {
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(true);
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);

  const [isWrongStepModalOpen, setIsWrongStepModalOpen] =
    useState(false);

  const [wrongStepMessage, setWrongStepMessage] =
    useState("");

  const [isQuizModalOpen, setIsQuizModalOpen] =
    useState(false);

  const [isRightSideDrawerOpen, setIsRightSideDrawerOpen] =
    useState(false);

  const [rightSideDrawerContentType, setRightSideDrawerContentType] =
    useState("procedure");

  const {
    resetExperiment,
    isExperimentRunning,
    currentExperiment,
    progressPercentage,
    observations,
    successFeedback,
    hideSuccessFeedback,
  } = useExperiment();

  /* ---------------------------------------------
     Wrong step detection
  --------------------------------------------- */

  useEffect(() => {
    if (observations.length > 0) {
      const lastObservation =
        observations[observations.length - 1];

      if (
        lastObservation.text &&
        lastObservation.text.includes("⚠️ Incorrect step")
      ) {
        setWrongStepMessage(lastObservation.text);
        setIsWrongStepModalOpen(true);
      }
    }
  }, [observations]);

  /* ---------------------------------------------
     Wrong step event
  --------------------------------------------- */

  useEffect(() => {
    const handleShowWrongStepModal = (event) => {
      const message =
        event.detail?.message ||
        "That's not the correct step. Please follow the instructions.";

      setWrongStepMessage(message);
      setIsWrongStepModalOpen(true);
    };

    window.addEventListener(
      "showWrongStepModal",
      handleShowWrongStepModal
    );

    return () => {
      window.removeEventListener(
        "showWrongStepModal",
        handleShowWrongStepModal
      );
    };
  }, []);

  /* ---------------------------------------------
     Modal handlers
  --------------------------------------------- */

  const handleCloseWelcome = () => {
    soundManager.playClick();
    setIsWelcomeModalOpen(false);
    setIsSafetyModalOpen(true);
  };

  const handleCloseSafety = () => {
    soundManager.playClick();
    setIsSafetyModalOpen(false);
  };

  const handleCloseWrongStep = () => {
    setIsWrongStepModalOpen(false);
  };

  const handleShowWrongStep = (message) => {
    setWrongStepMessage(message);
    setIsWrongStepModalOpen(true);
  };

  const handleOpenQuiz = () => {
    setIsQuizModalOpen(true);
  };

  const handleCloseQuiz = () => {
    setIsQuizModalOpen(false);
  };

  /* ---------------------------------------------
     Right drawer
  --------------------------------------------- */

  const openRightSideDrawer = (contentType) => {
    setRightSideDrawerContentType(contentType);
    setIsRightSideDrawerOpen(true);
  };

  return (
    <AvatarGuidanceProvider>
      <OrientationGuard>

        <div className="app-root bg-gray-100">

          {/* ================================
              MODALS
          ================================= */}

          <WelcomeModal
            isOpen={isWelcomeModalOpen}
            onClose={handleCloseWelcome}
          />

          <SafetyWarningModal
            isOpen={isSafetyModalOpen}
            onClose={handleCloseSafety}
          />

          <WrongStepModal
            isOpen={isWrongStepModalOpen}
            onClose={handleCloseWrongStep}
            message={wrongStepMessage}
          />

          <QuizModal
            isOpen={isQuizModalOpen}
            onClose={handleCloseQuiz}
            experimentType={currentExperiment?.id}
          />

          {/* ================================
              SUCCESS FEEDBACK
          ================================= */}

          <SuccessFeedback
            isVisible={successFeedback.isVisible}
            message={successFeedback.message}
            onHide={hideSuccessFeedback}
            duration={2000}
          />

          {/* ================================
              VIDEO GUIDE
          ================================= */}

          {isExperimentRunning &&
            currentExperiment &&
            !isWelcomeModalOpen &&
            !isSafetyModalOpen && (
              <VideoGuideContainer />
            )}

          {/* ================================
              RIGHT DRAWER
          ================================= */}

          {isRightSideDrawerOpen && (
            <RightSideDrawer
              contentType={rightSideDrawerContentType}
              onClose={() =>
                setIsRightSideDrawerOpen(false)
              }
            />
          )}

          {/* ================================
              APPLICATION
          ================================= */}

          <div className="app-shell">

            {/* HEADER */}

            <Header
              onOpenQuizModal={handleOpenQuiz}
              onResetExperiment={resetExperiment}
              onOpenDrawer={openRightSideDrawer}
              experimentTitle={currentExperiment?.title}
              isExperimentRunning={isExperimentRunning}
              progressPercentage={progressPercentage}
            />

            {/* =====================================
                MAIN SIMULATION

                ALWAYS HORIZONTAL

                TOOLS | EXPERIMENT | OBSERVATION
            ====================================== */}

            <main className="simulation-layout">

              {/* LEFT */}

              <section className="simulation-tools">
                <ChemicalsAndToolsPanel />
              </section>

              {/* CENTER */}

              <section className="simulation-workbench">
                <ExperimentPanel />
              </section>

              {/* RIGHT */}

              <section className="simulation-observation">
                <ObservationPanel
                  onShowWrongStep={handleShowWrongStep}
                />
              </section>

            </main>

            {/* FLOATING MENU */}

            <FloatingMenu />

            {/* FOOTER */}

            <Footer />

          </div>

        </div>

      </OrientationGuard>
    </AvatarGuidanceProvider>
  );
}

export default App;