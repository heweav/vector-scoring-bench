import { performance } from 'node:perf_hooks';
import { scoreRecords, summarizeLatencies } from './scoring.ts';
import type { LatencySummary, ScoredRecord } from './scoring.ts';
import { vectorDimensions } from './vectors.ts';
import type { VectorRecord } from './vectors.ts';

export type BenchmarkOptions = {
  iterations: number;
  queryId?: string;
  top?: number;
};

export type BenchmarkResult = {
  iterations: number;
  vectorCount: number;
  dimensions: number;
  queryId: string;
  summary: LatencySummary;
  top: ScoredRecord[];
};

function findQuery(records: VectorRecord[], queryId?: string): VectorRecord {
  if (queryId === undefined) {
    return records[0];
  }
  const match = records.find((record) => record.id === queryId);
  if (match === undefined) {
    throw new Error(`query id not found: ${queryId}`);
  }
  return match;
}

export function runBenchmark(records: VectorRecord[], options: BenchmarkOptions): BenchmarkResult {
  if (records.length === 0) {
    throw new Error('at least one vector record is required');
  }
  if (!Number.isInteger(options.iterations) || options.iterations <= 0) {
    throw new Error('iterations must be a positive integer');
  }
  if (options.top !== undefined && (!Number.isInteger(options.top) || options.top <= 0)) {
    throw new Error('top must be a positive integer');
  }

  const query = findQuery(records, options.queryId);
  const latencies: number[] = [];
  let latest: ScoredRecord[] = [];

  for (let index = 0; index < options.iterations; index += 1) {
    const started = performance.now();
    latest = scoreRecords(records, query.vector);
    latencies.push(performance.now() - started);
  }

  const topCount = Math.min(options.top ?? 5, records.length);
  return {
    iterations: options.iterations,
    vectorCount: records.length,
    dimensions: vectorDimensions(records),
    queryId: query.id,
    summary: summarizeLatencies(latencies),
    top: latest.slice(0, topCount),
  };
}
