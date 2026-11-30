import React, { useMemo, useState } from "react";
import { useTranslation } from "../app/context/TranslationContext";
import { useExperiment } from "../app/context/ExperimentContext";

const QUESTION_KEYS = [
  {
    id: 1,
    questionKey: "quiz_q1_question",
    optionKeys: ["quiz_q1_opt0", "quiz_q1_opt1", "quiz_q1_opt2", "quiz_q1_opt3"],
    correct: 1,
    explanationKey: "quiz_q1_explanation",
  },
  {
    id: 2,
    questionKey: "quiz_q2_question",
    optionKeys: ["quiz_q2_opt0", "quiz_q2_opt1", "quiz_q2_opt2", "quiz_q2_opt3"],
    correct: 1,
    explanationKey: "quiz_q2_explanation",
  },
  {
    id: 3,
    questionKey: "quiz_q3_question",
    optionKeys: ["quiz_q3_opt0", "quiz_q3_opt1", "quiz_q3_opt2", "quiz_q3_opt3"],
    correct: 1,
    explanationKey: "quiz_q3_explanation",
  },
  {
    id: 4,
    questionKey: "quiz_q4_question",
    optionKeys: ["quiz_q4_opt0", "quiz_q4_opt1", "quiz_q4_opt2", "quiz_q4_opt3"],
    correct: 0,
    explanationKey: "quiz_q4_explanation",
  },
  {
    id: 5,
    questionKey: "quiz_q5_question",
    optionKeys: ["quiz_q5_opt0", "quiz_q5_opt1", "quiz_q5_opt2", "quiz_q5_opt3"],
    correct: 0,
    explanationKey: "quiz_q5_explanation",
  },
];

const QuizContent = ({ onClose }) => {
  const { translate: rawTranslate } = useTranslation();
  const { currentExperiment } = useExperiment();
  // Fall back to the experiment's own English text when a key is missing
  const translate = (k) => {
    const v = rawTranslate(k);
    return v && v !== k ? v : currentExperiment?.text?.[k] || v;
  };
  const quizTitleKey = currentExperiment?.quizTitleKey || "ep_title_quiz";
  const questionSet = currentExperiment?.quiz || QUESTION_KEYS;
  const questions = useMemo(
    () => [...questionSet].sort(() => Math.random() - 0.5),
    [questionSet]
  );
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[currentQuestion];

  const answerQuestion = (index) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === question.correct) setScore((current) => current + 1);
  };

  const nextQuestion = () => {
    if (currentQuestion === questions.length - 1) return setFinished(true);
    setCurrentQuestion((current) => current + 1);
    setSelectedAnswer(null);
  };

  if (finished)
    return (
      <div className="p-6 text-center">
        <div className="text-5xl mb-3">
          {score === questions.length ? "🏆" : score >= questions.length / 2 ? "👍" : "📚"}
        </div>
        <h3 className="text-xl font-bold text-gray-800">{translate("quiz_complete")}</h3>
        <p className="mt-3 text-gray-600">
          {translate("score_label")}: {score} / {questions.length}
        </p>
        <p className="mt-1 text-sm text-gray-500">{translate("score_summary_text")}</p>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 shadow-lg"
        >
          {translate("back_to_experiment")}
        </button>
      </div>
    );

  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-xl font-bold text-gray-800">{translate(quizTitleKey)}</h3>
        <p className="mt-1 text-sm text-gray-600">
          {translate("question_of")} {currentQuestion + 1} {translate("of")} {questions.length}
        </p>
      </div>

      <div className="h-2 rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-blue-600 transition-all"
          style={{ width: ((currentQuestion + 1) / questions.length) * 100 + "%" }}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-base font-semibold text-gray-800">
        {translate(question.questionKey)}
      </div>

      <div className="space-y-3">
        {question.optionKeys.map((optionKey, index) => {
          let style = "border-gray-200 bg-white text-gray-800 hover:border-blue-400";
          if (selectedAnswer !== null) {
            if (index === question.correct) {
              style = "border-green-500 bg-green-50 text-green-800 font-bold";
            } else if (index === selectedAnswer) {
              style = "border-red-500 bg-red-50 text-red-800";
            } else {
              style = "border-gray-200 bg-gray-50 text-gray-400";
            }
          }
          return (
            <button
              key={optionKey}
              onClick={() => answerQuestion(index)}
              disabled={selectedAnswer !== null}
              className={"w-full rounded-xl border p-4 text-left transition-all " + style}
            >
              {translate(optionKey)}
            </button>
          );
        })}
      </div>

      {selectedAnswer !== null && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <p className="font-bold text-blue-950 mb-1">{translate("explanation_label") || "Explanation"}:</p>
          <p>{translate(question.explanationKey)}</p>
        </div>
      )}

      {selectedAnswer !== null && (
        <button
          onClick={nextQuestion}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 shadow-md"
        >
          {currentQuestion === questions.length - 1
            ? translate("finish_quiz") || "Finish Quiz"
            : translate("next_question") || "Next Question"}
        </button>
      )}
    </div>
  );
};

export default QuizContent;
