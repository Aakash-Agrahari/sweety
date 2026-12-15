import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../src/utils/stats.js';

test('summarize returns highest, lowest, count and average rounded to 1 decimal', () => {
  assert.deepEqual(summarize([100, 150, 125]), { count: 3, highest: 150, lowest: 100, average: 125 });
  assert.equal(summarize([100, 101, 101]).average, 100.7); // 100.666... -> 100.7
});

test('summarize handles an empty list without NaN', () => {
  assert.deepEqual(summarize([]), { count: 0, highest: null, lowest: null, average: null });
});
