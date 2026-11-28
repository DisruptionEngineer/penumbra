// Pure scheduling and power simulation. No orbit maths here: inputs are per-step sunlit flags.
// Every number this module produces is SIMULATED.

export interface SatTrack {
  name: string;
  /** sunlit[t] is true when the satellite is in sunlight at step t. */
  sunlit: boolean[];
}

export interface Job {
  id: string;
  workSteps: number;
  releaseStep: number;
  /** Job must finish before step `deadlineStep` (exclusive). */
  deadlineStep: number;
}

export interface PowerModel {
  stepSec: number;
  /** Load while computing, watts. */
  computeW: number;
  /** Solar input while sunlit, watts. */
  solarW: number;
  batteryCapWh: number;
  batteryInitWh: number;
}

export type Policy = "sunlit" | "naive";

export interface SimResult {
  policy: Policy;
  completed: number;
  missed: number;
  batteryDrawnWh: number;
  solarUsedWh: number;
  /** Satellite-steps where a job was assigned but could not run for lack of power. */
  stalledSatSteps: number;
}

const EPS = 1e-9;

interface JobState {
  job: Job;
  done: number;
  missed: boolean;
}

export function simulate(
  policy: Policy,
  sats: SatTrack[],
  jobs: Job[],
  power: PowerModel,
  steps: number,
  onAssign?: (step: number, satIndex: number, jobId: string) => void,
): SimResult {
  const stepHours = power.stepSec / 3600;
  const loadWh = power.computeW * stepHours;
  const solarWh = power.solarW * stepHours;

  const battery = sats.map(() => power.batteryInitWh);
  const states: JobState[] = jobs
    .map((job) => ({ job, done: 0, missed: false }))
    .sort((a, b) => a.job.deadlineStep - b.job.deadlineStep || a.job.id.localeCompare(b.job.id));

  let batteryDrawnWh = 0;
  let solarUsedWh = 0;
  let stalledSatSteps = 0;

  for (let t = 0; t < steps; t++) {
    const ready = states.filter(
      (s) => !s.missed && s.done < s.job.workSteps && s.job.releaseStep <= t,
    );

    // Eligible satellites: the sunlit policy only uses sunlit ones; naive uses all.
    const eligible = sats
      .map((s, i) => ({ i, lit: s.sunlit[t] === true }))
      .filter((x) => policy === "naive" || x.lit)
      .map((x) => x.i);

    // Earliest-deadline-first: each eligible satellite takes at most one job.
    const assigned = new Map<number, JobState>();
    eligible.slice(0, ready.length).forEach((satIdx, k) => {
      assigned.set(satIdx, ready[k]);
      onAssign?.(t, satIdx, ready[k].job.id);
    });

    for (let i = 0; i < sats.length; i++) {
      const lit = sats[i].sunlit[t] === true;
      const solarIn = lit ? solarWh : 0;
      const job = assigned.get(i);
      const need = job ? loadWh : 0;

      // Solar feeds the load first; surplus charges the battery up to its cap.
      const fromSolar = Math.min(solarIn, need);
      solarUsedWh += fromSolar;
      const shortfall = need - fromSolar;
      const surplus = solarIn - fromSolar;

      let canRun = true;
      if (shortfall > EPS) {
        if (battery[i] + EPS >= shortfall) {
          battery[i] -= shortfall;
          batteryDrawnWh += shortfall;
        } else {
          canRun = false;
          stalledSatSteps++;
        }
      }
      battery[i] = Math.min(power.batteryCapWh, battery[i] + surplus);

      if (job && canRun) job.done++;
    }

    // A job whose deadline has passed without completion counts as missed.
    for (const s of states) {
      if (!s.missed && s.done < s.job.workSteps && t + 1 >= s.job.deadlineStep) {
        s.missed = true;
      }
    }
  }

  const completed = states.filter((s) => s.done >= s.job.workSteps).length;
  const missed = states.length - completed;
  return { policy, completed, missed, batteryDrawnWh, solarUsedWh, stalledSatSteps };
}
