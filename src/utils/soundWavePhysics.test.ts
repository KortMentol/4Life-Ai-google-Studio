import assert from "node:assert/strict";
import test from "node:test";
import {
  BAR_CENTERS_X,
  createInitialEqualizerState,
  IDLE_BAR_HEIGHTS,
  MAX_PLAYING_BAR_HEIGHT,
  MIN_PLAYING_BAR_HEIGHT,
  stepEqualizerPhysics,
} from "./soundWavePhysics";

test("equalizer geometry exports 5 symmetric bars centered in 20x18 viewport", () => {
  assert.deepEqual([...BAR_CENTERS_X], [3, 6.5, 10, 13.5, 17]);
  assert.deepEqual([...IDLE_BAR_HEIGHTS], [4, 7, 11, 7, 4]);
});

test("stepEqualizerPhysics is refresh-rate independent between 60Hz and 240Hz", () => {
  const simulate = (hz: number) => {
    const dt = 1 / hz;
    let state = createInitialEqualizerState();
    for (let frame = 0; frame < hz; frame++) {
      const next = stepEqualizerPhysics(state, {
        dt,
        nowMs: 1000 + frame * dt * 1000,
        isPlaying: true,
        isHovered: false,
        duckMode: "full",
        duckAmplitude: 4.2,
      });
      state = { phase: next.phase, energy: next.energy, heights: next.heights };
    }
    return state;
  };

  const at60 = simulate(60);
  const at240 = simulate(240);

  assert.ok(
    Math.abs(at60.phase - at240.phase) < 0.01,
    `Expected phase parity: ${at60.phase} vs ${at240.phase}`,
  );
  assert.ok(
    Math.abs(at60.energy - at240.energy) < 0.03,
    `Expected energy parity: ${at60.energy} vs ${at240.energy}`,
  );
  for (let i = 0; i < 5; i++) {
    assert.ok(
      Math.abs(at60.heights[i]! - at240.heights[i]!) < 0.35,
      `Expected bar ${i} parity: ${at60.heights[i]} vs ${at240.heights[i]}`,
    );
  }
});

test("stepEqualizerPhysics keeps playing bar heights within 3.5px..14.5px bounds across full 6s breath", () => {
  let state = createInitialEqualizerState();
  for (let frame = 0; frame < 360; frame++) {
    const res = stepEqualizerPhysics(state, {
      dt: 1 / 60,
      nowMs: frame * (1000 / 60),
      isPlaying: true,
      isHovered: false,
      duckMode: "full",
      duckAmplitude: 4.2,
    });
    assert.equal(res.isSettled, false);
    for (const h of res.heights) {
      assert.ok(
        h >= MIN_PLAYING_BAR_HEIGHT - 0.001 && h <= MAX_PLAYING_BAR_HEIGHT + 0.001,
        `Bar height out of bounds: ${h}`,
      );
    }
    state = { phase: res.phase, energy: res.energy, heights: res.heights };
  }
});

test("stepEqualizerPhysics supports continuous 45% hover preview and settles smoothly to idle [4,7,11,7,4]", () => {
  let state = createInitialEqualizerState();

  // Hover for 0.8s at 60Hz -> rises smoothly toward 0.45 energy without settling
  for (let i = 0; i < 48; i++) {
    const res = stepEqualizerPhysics(state, {
      dt: 1 / 60,
      nowMs: i * 16.67,
      isPlaying: false,
      isHovered: true,
      duckMode: "full",
      duckAmplitude: 4.2,
    });
    assert.equal(res.isSettled, false);
    state = { phase: res.phase, energy: res.energy, heights: res.heights };
  }
  assert.ok(state.energy > 0.4 && state.energy <= 0.46, `Expected hover energy ~0.45, got ${state.energy}`);

  // Leave hover -> settles smoothly back to exact idle heights within ~0.75s
  let settledFrame = -1;
  for (let i = 0; i < 60; i++) {
    const res = stepEqualizerPhysics(state, {
      dt: 1 / 60,
      nowMs: 1000 + i * 16.67,
      isPlaying: false,
      isHovered: false,
      duckMode: "full",
      duckAmplitude: 4.2,
    });
    state = { phase: res.phase, energy: res.energy, heights: res.heights };
    if (res.isSettled) {
      settledFrame = i;
      assert.deepEqual([...res.heights], [4, 7, 11, 7, 4]);
      assert.equal(res.energy, 0);
      break;
    }
  }
  assert.ok(settledFrame > 0 && settledFrame < 55, `Expected smooth settle ~0.5s, got frame ${settledFrame}`);
});
