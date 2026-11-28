import { sunlitSeries, toSatrec, type TleRecord } from "./orbit";
import { simulate, type Job, type PowerModel, type SatTrack, type SimResult } from "./scheduler";

export interface ComparisonConfig {
  startMs: number;
  stepSec: number;
  hours: number;
  jobCount: number;
  jobWorkSteps: number;
  jobWindowSteps: number;
  power: PowerModel;
}

export interface ComparisonOutput {
  config: ComparisonConfig;
  satelliteCount: number;
  sunlitFraction: number;
  sunlit: SimResult;
  naive: SimResult;
}

/** Deterministic synthetic jobs: evenly spaced releases, fixed work and window. */
export function syntheticJobs(cfg: ComparisonConfig, steps: number): Job[] {
  const jobs: Job[] = [];
  for (let k = 0; k < cfg.jobCount; k++) {
    const release = Math.floor((k * (steps - cfg.jobWindowSteps)) / Math.max(1, cfg.jobCount));
    jobs.push({
      id: `job-${String(k).padStart(3, "0")}`,
      workSteps: cfg.jobWorkSteps,
      releaseStep: release,
      deadlineStep: release + cfg.jobWindowSteps,
    });
  }
  return jobs;
}

export function runComparison(tles: TleRecord[], cfg: ComparisonConfig): ComparisonOutput {
  const steps = Math.round((cfg.hours * 3600) / cfg.stepSec);
  const sats: SatTrack[] = tles.map((t) => ({
    name: t.name,
    sunlit: sunlitSeries(toSatrec(t), cfg.startMs, cfg.stepSec, steps),
  }));
  const litCount = sats.reduce((n, s) => n + s.sunlit.filter(Boolean).length, 0);
  const jobs = syntheticJobs(cfg, steps);
  return {
    config: cfg,
    satelliteCount: sats.length,
    sunlitFraction: litCount / (sats.length * steps),
    sunlit: simulate("sunlit", sats, jobs, cfg.power, steps),
    naive: simulate("naive", sats, jobs, cfg.power, steps),
  };
}
