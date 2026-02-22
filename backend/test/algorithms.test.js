import test from 'node:test';
import assert from 'node:assert/strict';
import { EmaSmoother, calculateOnbeatTempo, calculatePaceNudge } from '../src/algorithms.js';

test('EmaSmoother calculates rolling EMA', () => {
  const smoother = new EmaSmoother(0.5);
  assert.equal(smoother.update(100), 100);
  assert.equal(smoother.update(120), 110);
  assert.equal(smoother.update(80), 95);
});

test('calculatePaceNudge returns nudge when lag exceeds threshold', () => {
  const result = calculatePaceNudge({
    targetSpm: 165,
    actualSpm: 157,
    thresholdSpm: 5,
    maxNudgeSpm: 5,
  });

  assert.equal(result.shouldNudge, true);
  assert.equal(result.targetMetronomeSpm, 169);
});

test('calculatePaceNudge does not nudge in-range cadence', () => {
  const result = calculatePaceNudge({
    targetSpm: 165,
    actualSpm: 162,
    thresholdSpm: 5,
    maxNudgeSpm: 5,
  });

  assert.equal(result.shouldNudge, false);
  assert.equal(result.targetMetronomeSpm, 165);
});

test('calculateOnbeatTempo match mode scales BPM to cadence', () => {
  const result = calculateOnbeatTempo({
    mode: 'match',
    currentTrackBpm: 160,
    targetSpm: 160,
    smoothedSpm: 150,
    targetSpeedMps: 3,
    smoothedSpeedMps: 2.8,
  });

  assert.equal(result.requestedBpm, 150);
  assert.equal(result.reason, 'reactive-match');
});

test('calculateOnbeatTempo pacer mode lifts BPM below target speed', () => {
  const result = calculateOnbeatTempo({
    mode: 'pacer',
    currentTrackBpm: 160,
    targetSpm: 165,
    smoothedSpm: 160,
    targetSpeedMps: 3.4,
    smoothedSpeedMps: 3.0,
  });

  assert.equal(result.reason, 'proactive-pacer-lift');
  assert.ok(result.requestedBpm > 160);
});
