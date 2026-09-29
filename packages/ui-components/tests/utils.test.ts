import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withAlpha, setRgbaAlpha, getRgbaAlpha } from '../src/utils/color.ts';
import { shadowStyle } from '../src/utils/shadows.ts';
import { tokens } from '@studentos/design-tokens';

test('withAlpha parses hex and emits rgba', () => {
  assert.equal(withAlpha('#5b6ef5', 0.3), 'rgba(91, 110, 245, 0.3)');
  assert.equal(withAlpha('22c55e', 1), 'rgba(34, 197, 94, 1)');
});

test('withAlpha keeps leading-zero channels intact', () => {
  assert.equal(withAlpha('#0a0b0c', 0.5), 'rgba(10, 11, 12, 0.5)');
});

test('shadowStyle maps a token shadow onto a ViewStyle', () => {
  const s = shadowStyle('elevated');
  assert.deepEqual(s.shadowOffset, { width: 0, height: tokens.shadow.elevated.y });
  assert.equal(s.shadowRadius, tokens.shadow.elevated.blur);
  assert.equal(s.shadowColor, tokens.shadow.elevated.color);
});

test('shadowStyle approximates elevation from the blur radius', () => {
  assert.equal(shadowStyle('elevated').elevation, Math.round(tokens.shadow.elevated.blur / 3));
});

test('shadowStyle tolerates an undefined key', () => {
  assert.deepEqual(shadowStyle(undefined), {});
});

test('setRgbaAlpha replaces only the alpha channel', () => {
  assert.equal(setRgbaAlpha('rgba(255, 255, 255, 0.08)', 0.12), 'rgba(255, 255, 255, 0.12)');
});

test('setRgbaAlpha clamps out-of-range alphas', () => {
  assert.equal(setRgbaAlpha('rgba(0, 0, 0, 1)', 2), 'rgba(0, 0, 0, 1)');
  assert.equal(setRgbaAlpha('rgba(0, 0, 0, 1)', -1), 'rgba(0, 0, 0, 0)');
});

test('setRgbaAlpha passes non-rgba values through untouched', () => {
  assert.equal(setRgbaAlpha('#5b6ef5', 0.5), '#5b6ef5');
  assert.equal(setRgbaAlpha('transparent', 0.5), 'transparent');
});

test('getRgbaAlpha reads the alpha back out', () => {
  assert.equal(getRgbaAlpha('rgba(255, 255, 255, 0.08)'), 0.08);
  assert.equal(getRgbaAlpha('#5b6ef5'), null);
});
