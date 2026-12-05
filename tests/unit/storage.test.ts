import { describe, it, expect } from "vitest";
import { StorageManager } from "@/lib/storage/storage";

describe("Storage Manager", () => {
  it("should generate safe random paths with sanitized extensions", () => {
    const file = StorageManager.generateSafePath("temp", ".mp4");
    expect(file.id).toBeDefined();
    expect(file.filename).toMatch(/^[a-z0-9-]+\.mp4$/);
    expect(file.absolutePath).toContain("temp");

    // Path traversal attempt in extension
    const maliciousExt = StorageManager.generateSafePath("temp", "../../../etc/passwd");
    expect(maliciousExt.filename).not.toContain("..");
  });
});
