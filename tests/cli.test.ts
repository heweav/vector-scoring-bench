import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCliArgs } from '../src/cli.ts';

test('reads query flag', () => {
  const options = parseCliArgs(['vectors.json', '--iters', '5', '--query', 'b']);
  assert.equal(options.iters, 5);
  assert.equal(options.query, 'b');
});
