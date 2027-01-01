import { computed, reactive } from "vue";
import model from "../data/model.json";
import { capacitySeries, evaluateDispatch } from "../lib/dispatch.js";

// One shared scenario for the 300 kW test and the Dispatch Lab, so changing the array
// in one place updates the other.
const state = reactive({
  arrayKw: 300,
  demandGw: 175,
});

export function useScenario() {
  const scenario = computed(() => model.scenarios.find((s) => s.arrayKw === state.arrayKw));
  const capacity = computed(() => capacitySeries(model, state.arrayKw));
  const dispatch = computed(() => evaluateDispatch(model, state.arrayKw, state.demandGw));

  function setArray(kw) {
    state.arrayKw = kw;
  }
  function setDemand(value) {
    state.demandGw = Math.max(50, Math.min(250, Number(value)));
  }

  return { state, model, scenario, capacity, dispatch, setArray, setDemand };
}
