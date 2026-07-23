import * as csv from 'csv-parser';
import { Readable } from 'stream';

export async function parseCsvBuffer(
  buffer: Buffer,
): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const results: Record<string, string>[] = [];
    const stream = Readable.from(buffer);

    stream
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (err) => {
        reject(err instanceof Error ? err : new Error(String(err)));
      });
  });
}
