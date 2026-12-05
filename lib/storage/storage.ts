import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export class StorageManager {
  private static basePath = path.resolve(process.env.STORAGE_PATH || "./storage");

  public static init(): void {
    const dirs = [
      this.basePath,
      path.join(this.basePath, "temp"),
      path.join(this.basePath, "uploads"),
      path.join(this.basePath, "processed"),
    ];

    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  public static getTempDir(): string {
    this.init();
    return path.join(this.basePath, "temp");
  }

  public static getUploadsDir(): string {
    this.init();
    return path.join(this.basePath, "uploads");
  }

  public static getProcessedDir(): string {
    this.init();
    return path.join(this.basePath, "processed");
  }

  public static generateSafePath(folder: "temp" | "uploads" | "processed", extension: string): {
    id: string;
    filename: string;
    absolutePath: string;
  } {
    this.init();
    const id = uuidv4();
    const cleanExt = extension.replace(/^[.]+/, "").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const filename = `${id}.${cleanExt}`;
    const absolutePath = path.join(this.basePath, folder, filename);

    return { id, filename, absolutePath };
  }

  public static async cleanupExpiredFiles(ttlMinutes: number = 60): Promise<number> {
    this.init();
    const maxAgeMs = ttlMinutes * 60 * 1000;
    const now = Date.now();
    let deletedCount = 0;

    const folders = ["temp", "uploads", "processed"];

    for (const folder of folders) {
      const folderPath = path.join(this.basePath, folder);
      try {
        const files = await fs.promises.readdir(folderPath);
        for (const file of files) {
          const filePath = path.join(folderPath, file);
          const stat = await fs.promises.stat(filePath);
          if (now - stat.mtimeMs > maxAgeMs) {
            await fs.promises.unlink(filePath);
            deletedCount++;
          }
        }
      } catch {
        // Silently continue
      }
    }

    return deletedCount;
  }

  public static async getStorageStats(): Promise<{
    totalFiles: number;
    totalSizeBytes: number;
    tempCount: number;
    uploadsCount: number;
    processedCount: number;
  }> {
    this.init();
    let totalFiles = 0;
    let totalSizeBytes = 0;
    const counts: Record<string, number> = { temp: 0, uploads: 0, processed: 0 };

    for (const folder of ["temp", "uploads", "processed"]) {
      const folderPath = path.join(this.basePath, folder);
      try {
        const files = await fs.promises.readdir(folderPath);
        counts[folder] = files.length;
        totalFiles += files.length;
        for (const file of files) {
          const stat = await fs.promises.stat(path.join(folderPath, file));
          totalSizeBytes += stat.size;
        }
      } catch {
        // Ignore
      }
    }

    return {
      totalFiles,
      totalSizeBytes,
      tempCount: counts.temp,
      uploadsCount: counts.uploads,
      processedCount: counts.processed,
    };
  }
}
