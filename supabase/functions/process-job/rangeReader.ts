import { unzip, type ZipEntry } from 'npm:unzipit@1';
import { type Context, storageHeaders, storageObjectUrl } from './context.ts';

/**
 * unzipit reader that fetches byte ranges of a Storage object, so an import
 * never holds the whole archive in memory. Each step re-reads only the
 * central directory (one or two small range requests).
 */
class StorageRangeReader {
  #url: string;
  #headers: Record<string, string>;
  #length?: number;

  constructor(url: string, headers: Record<string, string>) {
    this.#url = url;
    this.#headers = headers;
  }

  async getLength() {
    if (this.#length === undefined) {
      const resp = await fetch(this.#url, {
        headers: { ...this.#headers, Range: 'bytes=0-0' },
      });
      await resp.body?.cancel();

      const total = resp.headers.get('content-range')?.split('/')[1];
      if (resp.status !== 206 || !total || total === '*') {
        throw new Error(
          `Storage did not honour a range request (status ${resp.status}); cannot read the archive incrementally`
        );
      }
      this.#length = Number(total);
    }
    return this.#length;
  }

  async read(offset: number, size: number) {
    const resp = await fetch(this.#url, {
      headers: {
        ...this.#headers,
        Range: `bytes=${offset}-${offset + size - 1}`,
      },
    });
    if (resp.status !== 206) {
      await resp.body?.cancel();
      throw new Error(`Range request failed with status ${resp.status}`);
    }
    return new Uint8Array(await resp.arrayBuffer());
  }
}

export const openStorageZip = async (
  ctx: Context,
  bucket: string,
  path: string
): Promise<Record<string, ZipEntry>> => {
  const reader = new StorageRangeReader(
    storageObjectUrl(ctx, bucket, path),
    storageHeaders(ctx)
  );
  const { entries } = await unzip(reader);
  return entries;
};
