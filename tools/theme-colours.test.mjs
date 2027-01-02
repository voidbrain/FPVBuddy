// F-025-T08: warn, danger and ok can be told apart, and each reads on the theme's surfaces.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../src/fpvbuddy-theme.css', import.meta.url), 'utf8');

function token(name) {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  assert.ok(match, `${name} is a literal hex in the theme`);
  return match[1];
}

function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function linear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// CIE76 colour difference (D65): 15 is about the least the eye tells apart in two separate patches.
function lab(hex) {
  const [r, g, b] = rgb(hex).map(linear);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

function deltaE(a, b) {
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

const surfaces = [
  '--bx-surface',
  '--bx-surface-raised',
  '--bx-surface-sunken',
  '--fb-surface-container-low',
  '--fb-surface-container-high',
  '--fb-surface-container-highest',
].map(token);

test('warn, danger and ok differ by at least 15 from each other', () => {
  const [ok, warn, danger] = ['--bx-ok', '--bx-warn', '--bx-danger'].map(token);
  for (const [name, a, b] of [
    ['warn/danger', warn, danger],
    ['warn/ok', warn, ok],
    ['danger/ok', danger, ok],
  ]) {
    assert.ok(deltaE(a, b) >= 15, `${name}: ${deltaE(a, b).toFixed(1)}`);
  }
});

test('ok, warn, danger and the series colours read at 4.5:1 on every surface', () => {
  const names = [
    '--bx-ok',
    '--bx-warn',
    '--bx-danger',
    '--bx-series-orange',
    '--bx-series-teal',
    '--bx-series-pink',
  ];
  for (const name of names) {
    for (const surface of surfaces) {
      assert.ok(contrast(token(name), surface) >= 4.5, `${name} on ${surface}`);
    }
  }
});
