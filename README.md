# vector-scoring-bench

A small TypeScript benchmark for cosine scoring over a JSON vector set. It reports p50 and p95 latency for repeated queries against the same in-memory records.

Create `vectors.json` as an array of objects with `id` and `vector` fields, then run:

```sh
node --experimental-strip-types src/cli.ts vectors.json --iters 200
```

The command prints a JSON summary with iteration count, dimensions, latency percentiles, and the top matches. Tests use Node 22.6 or newer and its built-in test runner:

```sh
npm test
```
