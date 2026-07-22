import type { VectorRecord } from './vectors.ts';

export type ScoredRecord = {
  id: string;
  score: number;
};

export type LatencySummary = {
  count: number;
  min: number;
  mean: number;
  p50: number;
  p95: number;
  max: number;
};

export function dotProduct(a: number[], b: number[]): number {
  let total = 0;
  for (let index = 0; index < a.length; index += 1) {
    total += a[index] * b[index];
  }
  return total;
}

export function magnitude(vector: number[]): number {
  return Math.sqrt(dotProduct(vector, vector));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`dimension mismatch: ${a.length} vs ${b.length}`);
  }
  const denominator = magnitude(a) * magnitude(b);
  if (denominator === 0) {
    return 0;
  }
  return dotProduct(a, b) / denominator;
}

export function scoreRecords(records: VectorRecord[], query: number[]): ScoredRecord[] {
  return records
    .map((record) => ({
      id: record.id,
      score: cosineSimilarity(record.vector, query),
    }))
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));
}

export function percentile(values: number[], ratio: number): number {
  if (values.length === 0) {
    throw new Error('cannot take percentile of empty samples');
  }
  if (ratio < 0 || ratio > 1) {
    throw new Error('percentile ratio must be between 0 and 1');
  }
  const ordered = [...values].sort((left, right) => left - right);
  const index = Math.min(ordered.length - 1, Math.max(0, Math.ceil(ratio * ordered.length) - 1));
  return ordered[index];
}

export function summarizeLatencies(samples: number[]): LatencySummary {
  if (samples.length === 0) {
    throw new Error('cannot summarize empty samples');
  }
  const total = samples.reduce((sum, value) => sum + value, 0);
  return {
    count: samples.length,
    min: Math.min(...samples),
    mean: total / samples.length,
    p50: percentile(samples, 0.5),
    p95: percentile(samples, 0.95),
    max: Math.max(...samples),
  };
}
