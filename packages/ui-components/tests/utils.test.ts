import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withAlpha } from '../src/utils/color.ts';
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
