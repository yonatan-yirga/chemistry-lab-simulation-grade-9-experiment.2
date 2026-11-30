// app/context/experiments/BaseExperiment.js
export default class BaseExperiment {
  constructor(id, title) {
    this.id = id;
    this.title = title;
    this.steps = [];
    this.state = {};
    this.requiredTools = [];
  }

  handleAction(action, payload) {
    return { observation: "Action not implemented" };
  }

  getInstruction(stepIndex) {
    return this.steps[stepIndex]?.instruction || "";
  }

  resetState() {
    this.state = {};
  }

  getComponents() {
    return {};
  }

  getResults() {
    return "Experiment completed.";
  }
}
