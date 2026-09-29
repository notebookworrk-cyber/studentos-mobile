import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { tokens as darkTokens, resolveTokens } from '../dist/tokens.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read tokens from generated JSON
const tokens = JSON.parse(readFileSync(resolve(__dirname, '../tokens.json'), 'utf-8'));

test('design tokens structure', () => {
  // Background
  assert.ok(tokens.background.base.includes('#1a1f3d'));
  assert.ok(tokens.background.ambientGlow.includes('rgba'));

  // Glass surfaces
  assert.equal(tokens.glass.fill, 'rgba(255, 255, 255, 0.08)');
  assert.equal(tokens.glass.fillElevated, 'rgba(255, 255, 255, 0.12)');
  assert.equal(tokens.glass.fillInteractive, 'rgba(255, 255, 255, 0.14)');
  assert.equal(tokens.glass.border, 'rgba(255, 255, 255, 0.15)');
  assert.equal(tokens.glass.borderTopHighlight, 'rgba(255, 255, 255, 0.25)');
  assert.equal(tokens.glass.saturation, 1.4);

  // Blur values
  assert.equal(tokens.glass.blur.sm, 12);
  assert.equal(tokens.glass.blur.md, 20);
  assert.equal(tokens.glass.blur.lg, 24);
  assert.equal(tokens.glass.blur.xl, 30);

  // Glass tiers
  assert.ok(tokens.glass.tiers.background);
  assert.ok(tokens.glass.tiers.primary);
  assert.ok(tokens.glass.tiers.elevated);
  assert.ok(tokens.glass.tiers.floating);
  assert.ok(tokens.glass.tiers.interactive);
  assert.ok(tokens.glass.tiers.selected);
  assert.ok(tokens.glass.tiers.modal);
  assert.ok(tokens.glass.tiers.navigation);

  // Subject colors
  assert.equal(tokens.subject.math, '#3b82f6');
  assert.equal(tokens.subject.physics, '#f59e0b');
  assert.equal(tokens.subject.chemistry, '#ec4899');
  assert.equal(tokens.subject.biology, '#22c55e');
  assert.equal(tokens.subject.english, '#a855f7');
  assert.equal(tokens.subject.history, '#14b8a6');

  // Accent colors
  assert.ok(tokens.accent.primary.includes('#5b6ef5'));
  assert.ok(tokens.accent.primary.includes('#7c6ff0'));
  assert.equal(tokens.accent.success, '#22c55e');
  assert.equal(tokens.accent.error, '#ef4444');
  assert.equal(tokens.accent.warning, '#f59e0b');

  // Text colors
  assert.equal(tokens.text.primary, 'rgba(255, 255, 255, 1)');
  assert.equal(tokens.text.secondary, 'rgba(255, 255, 255, 0.7)');
  assert.equal(tokens.text.tertiary, 'rgba(255, 255, 255, 0.5)');
  assert.equal(tokens.text.onAccent, '#ffffff');

  // Typography
  assert.equal(tokens.font.family, 'System');
  assert.equal(tokens.font.display.size, 32);
  assert.equal(tokens.font.display.weight, '600');
  assert.equal(tokens.font.title.size, 16);
  assert.equal(tokens.font.body.size, 13);
  assert.equal(tokens.font.body.opacity, 0.7);
  assert.equal(tokens.font.numeral.size, 56);
  assert.equal(tokens.font.numeral.tabular, true);
  assert.equal(tokens.font.label.size, 12);

  // Spacing
  assert.equal(tokens.space[1], 4);
  assert.equal(tokens.space[4], 16);
  assert.equal(tokens.space[6], 24);
  assert.equal(tokens.space[10], 48);

  // Radius
  assert.equal(tokens.radius.xs, 8);
  assert.equal(tokens.radius.md, 16);
  assert.equal(tokens.radius.xl, 24);
  assert.equal(tokens.radius.pill, 9999);

  // Shadows
  assert.equal(tokens.shadow.elevated.y, 10);
  assert.equal(tokens.shadow.floating.blur, 32);
  assert.equal(tokens.shadow.modal.color, 'rgba(0,0,0,0.25)');

  // Motion
  assert.equal(tokens.motion.duration.normal, 250);
  assert.equal(tokens.motion.spring.snappy.damping, 15);

  // Z-index
  assert.equal(tokens.zIndex.nav, 100);
  assert.equal(tokens.zIndex.modal, 300);
  assert.equal(tokens.zIndex.focusMode, 500);

  // Blur budget
  assert.equal(tokens.blurBudget.maxConcurrentLayers, 3);

  console.log('✅ All design token tests passed');
});

test('resolveTokens dark returns the canonical dark tokens object', () => {
  assert.equal(resolveTokens('dark'), darkTokens);
});

test('resolveTokens light swaps the palette but keeps invariant tokens', () => {
  const light = resolveTokens('light');
  assert.equal(light.text.primary, 'rgba(23, 22, 27, 1)');
  assert.equal(light.background.stops[0], '#f7f6f3');
  assert.equal(light.accent.primaryStart, '#5b5bd6');
  assert.equal(light.accent.error, '#d14343');
  assert.notEqual(light.glass.fill, darkTokens.glass.fill);
  assert.equal(light.glass.tiers.elevated.shadow, 'elevated');
  assert.equal(light.space, darkTokens.space);
  assert.equal(light.radius, darkTokens.radius);
  assert.equal(light.subject.biology, darkTokens.subject.biology);
  assert.equal(light.font, darkTokens.font);
});