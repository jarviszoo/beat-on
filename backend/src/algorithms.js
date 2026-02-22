export class EmaSmoother {
  constructor(alpha = 0.35) {
    if (alpha <= 0 || alpha > 1) {
      throw new Error('alpha must be in (0, 1]');
    }
    this.alpha = alpha;
    this.value = null;
  }

  update(nextValue) {
    if (typeof nextValue !== 'number' || Number.isNaN(nextValue)) {
      throw new Error('nextValue must be a valid number');
    }

    if (this.value === null) {
      this.value = nextValue;
      return this.value;
    }

    this.value = this.alpha * nextValue + (1 - this.alpha) * this.value;
    return this.value;
  }
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function calculatePaceNudge({
  targetSpm,
  actualSpm,
  thresholdSpm = 5,
  maxNudgeSpm = 5,
  baseNudgeSpm = 3,
}) {
  const lag = targetSpm - actualSpm;

  if (lag < thresholdSpm) {
    return {
      shouldNudge: false,
      targetMetronomeSpm: targetSpm,
      lagSpm: lag,
    };
  }

  const requestedNudge = Math.max(baseNudgeSpm, Math.ceil(lag / 2));
  const appliedNudge = clamp(requestedNudge, 1, maxNudgeSpm);

  return {
    shouldNudge: true,
    targetMetronomeSpm: targetSpm + appliedNudge,
    lagSpm: lag,
    appliedNudgeSpm: appliedNudge,
  };
}

export function calculateOnbeatTempo({
  mode,
  currentTrackBpm,
  targetSpm,
  smoothedSpm,
  targetSpeedMps,
  smoothedSpeedMps,
}) {
  if (mode === 'match') {
    const bpm = currentTrackBpm * (smoothedSpm / targetSpm);
    return {
      mode,
      requestedBpm: clamp(Number(bpm.toFixed(2)), 60, 220),
      reason: 'reactive-match',
    };
  }

  if (mode === 'pacer') {
    if (smoothedSpeedMps >= targetSpeedMps) {
      return {
        mode,
        requestedBpm: currentTrackBpm,
        reason: 'in-target-zone',
      };
    }

    const gapRatio = clamp((targetSpeedMps - smoothedSpeedMps) / targetSpeedMps, 0, 0.15);
    const lift = 1 + Math.max(0.02, gapRatio);
    return {
      mode,
      requestedBpm: clamp(Number((currentTrackBpm * lift).toFixed(2)), 60, 220),
      reason: 'proactive-pacer-lift',
    };
  }

  throw new Error(`Unsupported mode: ${mode}`);
}
