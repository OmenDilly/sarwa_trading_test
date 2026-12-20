import test from 'node:test';
import assert from 'node:assert/strict';
import { check, sources } from './boundaries.mjs';

test('reject forbidden graph edges, cycles and route helpers', () => {
  const invalid = [
    ['entities/quote/index.ts', '@/pages/markets'],
    ['entities/quote/index.ts', '../instrument'],
    ['pages/markets/index.ts', '@/entities/quote/model'],
    ['bootstrap/index.ts', '@/app/_layout'],
  ];
  for (const [file, target] of invalid) {
    assert.throws(() => check({[file]: "export type { T } from '" + target + "'"}), /boundary/);
  }
  assert.throws(() => check({'app/utils.ts':'export const helper = 1'}), /route/);
  assert.throws(() => check({'pages/m/a.ts':"import './b'",'pages/m/b.ts':"import './a'"}), /cycle/);
  check({'app/index.tsx':"export { Screen as default } from '@/pages/markets'",'pages/markets/index.ts':''});
});
test('mobile source follows the project graph', () => check(sources()));

test('D1/S1: Skia renders both stock charts', () => {
  const files = sources();
  for (const file of ['widgets/history/drawing.tsx', 'widgets/stock-list/ui/Sparkline/Sparkline.tsx']) {
    assert.match(files[file], /@shopify\/react-native-skia/);
  }
  assert.equal(Object.values(files).some(code => code.includes('react-native-svg')), false);
});
