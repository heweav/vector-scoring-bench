import { loadVectorFile } from './vectors.ts';
import { runBenchmark } from './bench.ts';

type CliOptions = {
  file: string;
  iters: number;
  top: number;
  query?: string;
};

function usage(): string {
  return 'usage: vbench <vectors.json> [--iters 200] [--top 5] [--query id]';
}

function parsePositiveInt(value: string | undefined, flag: string): number {
  if (value === undefined) {
    throw new Error(`${flag} needs a value`);
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${flag} must be a positive integer`);
  }
  return parsed;
}

export function parseCliArgs(argv: string[]): CliOptions {
  if (argv.length === 0) {
    throw new Error(usage());
  }

  const file = argv[0];
  let iters = 200;
  let top = 5;
  let query: string | undefined;

  for (let index = 1; index < argv.length; index += 1) {
    const flag = argv[index];
    const value = argv[index + 1];

    if (flag === '--iters') {
      iters = parsePositiveInt(value, flag);
      index += 1;
    } else if (flag === '--top') {
      top = parsePositiveInt(value, flag);
      index += 1;
    } else if (flag === '--query') {
      if (value === undefined || value.trim() === '') {
        throw new Error('--query needs a non-empty id');
      }
      query = value;
      index += 1;
    } else if (flag === '--help' || flag === '-h') {
      throw new Error(usage());
    } else {
      throw new Error(`unknown option: ${flag}\n${usage()}`);
    }
  }

  return { file, iters, top, query };
}

export async function main(argv = process.argv.slice(2)): Promise<number> {
  try {
    const options = parseCliArgs(argv);
    const records = await loadVectorFile(options.file);
    const result = runBenchmark(records, {
      iterations: options.iters,
      top: options.top,
      queryId: options.query,
    });
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n`);
    return 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const code = await main();
  process.exitCode = code;
}
