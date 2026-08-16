import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVectorFile } from '../src/vectors.ts';
import { cosineSimilarity, percentile, scoreRecords } from '../src/scoring.ts';
import { runBenchmark } from '../src/bench.ts';
import { parseCliArgs } from '../src/cli.ts';

const sample = [
  { id: 'a', vector: [1, 0] },
  { id: 'b', vector: [0.5, 0.5] },
  { id: 'c', vector: [0, 1] },
];

test('parses valid vector records', () => {
  const records = parseVectorFile(JSON.stringify(sample));
  assert.equal(records.length, 3);
  assert.deepEqual(records[1], { id: 'b', vector: [0.5, 0.5] });
});

test('rejects duplicate ids', () => {
  const input = JSON.stringify([
    { id: 'a', vector: [1, 0] },
    { id: 'a', vector: [0, 1] },
  ]);
  assert.throws(() => parseVectorFile(input), /duplicate vector id/);
});

test('rejects mixed dimensions', () => {
  const input = JSON.stringify([
    { id: 'a', vector: [1, 0] },
    { id: 'b', vector: [1, 0, 0] },
  ]);
  assert.throws(() => parseVectorFile(input), /dimensions/);
});

test('cosine similarity handles orthogonal vectors', () => {
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
});

test('cosine similarity rejects dimension mismatch', () => {
  assert.throws(() => cosineSimilarity([1], [1, 0]), /dimension mismatch/);
});

test('percentile uses nearest rank', () => {
  assert.equal(percentile([4, 1, 3, 2], 0.5), 2);
  assert.equal(percentile([4, 1, 3, 2], 0.95), 4);
});

test('scores and sorts records', () => {
  const ranked = scoreRecords(sample, [1, 0]);
  assert.equal(ranked[0].id, 'a');
  assert.equal(ranked[1].id, 'b');
  assert.equal(ranked[2].id, 'c');
});

test('benchmark returns p95 latency and top matches', () => {
  const result = runBenchmark(sample, { iterations: 3, top: 2, queryId: 'a' });
  assert.equal(result.iterations, 3);
  assert.equal(result.vectorCount, 3);
  assert.equal(result.dimensions, 2);
  assert.equal(result.queryId, 'a');
  assert.equal(result.summary.count, 3);
  assert.equal(result.top.length, 2);
  assert.ok(result.summary.p95 >= 0);
});

test('cli parser reads iterations and query', () => {
  const options = parseCliArgs(['vectors.json', '--iters', '50', '--query', 'a']);
  assert.equal(options.file, 'vectors.json');
  assert.equal(options.iters, 50);
  assert.equal(options.query, 'a');
});

test('cli parser rejects missing values', () => {
  assert.throws(() => parseCliArgs(['vectors.json', '--iters']), /needs a value/);
});
