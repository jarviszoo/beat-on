import test from 'node:test';
import assert from 'node:assert/strict';
import { WorkoutSession } from '../src/session.js';

test('WorkoutSession emits cadence adjustments in steadystep profile', () => {
  const session = new WorkoutSession({ profile: 'steadystep', targetSpm: 170 });

  const output = session.ingestTelemetry({ spm: 160, speedMps: 2.9, ts: 1 });

  assert.equal(output.type, 'cadence_adjustment');
  assert.equal(output.profile, 'steadystep');
  assert.ok(output.command.metronomeSpm >= 170);
});

test('WorkoutSession emits tempo adjustments in onbeat profile', () => {
  const session = new WorkoutSession({
    profile: 'onbeat',
    mode: 'pacer',
    targetSpeedMps: 3.4,
    currentTrackBpm: 160,
  });

  const output = session.ingestTelemetry({ spm: 160, speedMps: 3.0, ts: 2 });

  assert.equal(output.type, 'tempo_adjustment');
  assert.equal(output.profile, 'onbeat');
  assert.ok(output.command.requestedTrackBpm >= 160);
});
