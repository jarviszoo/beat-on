import { EmaSmoother, calculateOnbeatTempo, calculatePaceNudge } from './algorithms.js';

const DEFAULT_CONFIG = {
  profile: 'steadystep',
  mode: 'match',
  targetSpm: 165,
  thresholdSpm: 5,
  maxNudgeSpm: 5,
  baseNudgeSpm: 3,
  currentTrackBpm: 160,
  targetSpeedMps: 3.2,
  terrainCompensationFactor: 0,
};

export class WorkoutSession {
  constructor(initial = {}) {
    this.config = { ...DEFAULT_CONFIG, ...initial };
    this.spmSmoother = new EmaSmoother(0.35);
    this.speedSmoother = new EmaSmoother(0.35);
  }

  updateConfig(partial) {
    this.config = { ...this.config, ...partial };
    return this.config;
  }

  ingestTelemetry(payload) {
    const spm = this.spmSmoother.update(payload.spm);
    const speedMps = this.speedSmoother.update(payload.speedMps);
    const timestamp = payload.ts ?? Date.now();

    const terrainAdjustedSpeed = Math.max(
      0,
      speedMps + (this.config.terrainCompensationFactor ?? 0),
    );

    if (this.config.profile === 'steadystep') {
      const nudge = calculatePaceNudge({
        targetSpm: this.config.targetSpm,
        actualSpm: spm,
        thresholdSpm: this.config.thresholdSpm,
        maxNudgeSpm: this.config.maxNudgeSpm,
        baseNudgeSpm: this.config.baseNudgeSpm,
      });

      return {
        type: 'cadence_adjustment',
        profile: 'steadystep',
        timestamp,
        metrics: {
          smoothedSpm: Number(spm.toFixed(2)),
          smoothedSpeedMps: Number(speedMps.toFixed(2)),
        },
        command: {
          metronomeSpm: nudge.targetMetronomeSpm,
          shouldNudge: nudge.shouldNudge,
          lagSpm: Number(nudge.lagSpm.toFixed(2)),
          appliedNudgeSpm: nudge.appliedNudgeSpm ?? 0,
        },
      };
    }

    const onbeat = calculateOnbeatTempo({
      mode: this.config.mode,
      currentTrackBpm: this.config.currentTrackBpm,
      targetSpm: this.config.targetSpm,
      smoothedSpm: spm,
      targetSpeedMps: this.config.targetSpeedMps,
      smoothedSpeedMps: terrainAdjustedSpeed,
    });

    return {
      type: 'tempo_adjustment',
      profile: 'onbeat',
      timestamp,
      metrics: {
        smoothedSpm: Number(spm.toFixed(2)),
        smoothedSpeedMps: Number(speedMps.toFixed(2)),
        terrainAdjustedSpeedMps: Number(terrainAdjustedSpeed.toFixed(2)),
      },
      command: {
        requestedTrackBpm: onbeat.requestedBpm,
        reason: onbeat.reason,
        mode: onbeat.mode,
      },
    };
  }
}
