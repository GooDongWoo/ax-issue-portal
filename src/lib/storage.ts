import path from "path";

/**
 * StorageAdapter abstraction for log/screenshot attachments.
 *
 * Milestone 2 (Study Goal): implement `save()` and `read()` using Node's
 * `fs/promises` writing into `process.env.UPLOAD_DIR` with safe filename
 * sanitization and file-size limits. Later, swap in an S3/MinIO adapter
 * without changing route handlers.
 */
export interface StoredFileMeta {
  storageKey: string;
  sizeBytes: number;
}

export interface StorageAdapter {
  save(fileName: string, data: Buffer): Promise<StoredFileMeta>;
  resolvePath(storageKey: string): string;
}

export class LocalDiskStorageAdapter implements StorageAdapter {
  private readonly baseDir: string;

  constructor(baseDir = process.env.UPLOAD_DIR || "./uploads") {
    this.baseDir = path.resolve(baseDir);
  }

  async save(fileName: string, data: Buffer): Promise<StoredFileMeta> {
    void fileName;
    void data;
    throw new Error(
      "TODO (Milestone 2): Implement LocalDiskStorageAdapter.save() with safe path sanitization and size guardrails."
    );
  }

  resolvePath(storageKey: string): string {
    const safeKey = path.basename(storageKey);
    return path.join(this.baseDir, safeKey);
  }
}

export const storageAdapter: StorageAdapter = new LocalDiskStorageAdapter();
