import { readFile } from 'node:fs/promises';

export type VectorRecord = {
  id: string;
  vector: number[];
};

type RawRecord = {
  id?: unknown;
  vector?: unknown;
};

export function parseVectorFile(text: string): VectorRecord[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(`invalid JSON: ${(error as Error).message}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error('vector file must contain a JSON array');
  }
  if (parsed.length === 0) {
    throw new Error('vector file must contain at least one record');
  }

  const records: VectorRecord[] = [];
  const seen = new Set<string>();
  let dimensions: number | null = null;

  parsed.forEach((item, index) => {
    if (item === null || typeof item !== 'object') {
      throw new Error(`record ${index} must be an object`);
    }

    const candidate = item as RawRecord;
    if (typeof candidate.id !== 'string' || candidate.id.trim() === '') {
      throw new Error(`record ${index} needs a non-empty id`);
    }
    if (!Array.isArray(candidate.vector) || candidate.vector.length === 0) {
      throw new Error(`record ${candidate.id} needs a non-empty vector`);
    }

    const vector = candidate.vector.map((value, position) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error(`record ${candidate.id} position ${position} is not finite`);
      }
      return value;
    });

    if (dimensions === null) {
      dimensions = vector.length;
    } else if (vector.length !== dimensions) {
      throw new Error(`record ${candidate.id} has ${vector.length} dimensions, expected ${dimensions}`);
    }

    if (seen.has(candidate.id)) {
      throw new Error(`duplicate vector id: ${candidate.id}`);
    }
    seen.add(candidate.id);
    records.push({ id: candidate.id, vector });
  });

  return records;
}

export async function loadVectorFile(path: string): Promise<VectorRecord[]> {
  const text = await readFile(path, 'utf8');
  return parseVectorFile(text);
}

export function vectorDimensions(records: VectorRecord[]): number {
  return records[0]?.vector.length ?? 0;
}
