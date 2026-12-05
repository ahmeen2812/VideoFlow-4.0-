import { describe, it, expect } from "vitest";
import { validateSafeUrl, isPrivateIp } from "@/lib/security/ssrf";

describe("SSRF Security Guard", () => {
  it("should classify private and loopback IPv4 addresses as unsafe", () => {
    expect(isPrivateIp("127.0.0.1")).toBe(true);
    expect(isPrivateIp("10.0.0.5")).toBe(true);
    expect(isPrivateIp("192.168.1.100")).toBe(true);
    expect(isPrivateIp("172.16.0.1")).toBe(true);
    expect(isPrivateIp("169.254.169.254")).toBe(true); // AWS/GCP metadata
  });

  it("should classify public IPv4 addresses as safe", () => {
    expect(isPrivateIp("8.8.8.8")).toBe(false);
    expect(isPrivateIp("1.1.1.1")).toBe(false);
  });

  it("should block localhost URLs", async () => {
    const res = await validateSafeUrl("http://localhost:3000/api");
    expect(res.isValid).toBe(false);
    expect(res.error).toContain("localhost");
  });

  it("should block cloud metadata IP URLs", async () => {
    const res = await validateSafeUrl("http://169.254.169.254/latest/meta-data");
    expect(res.isValid).toBe(false);
  });

  it("should block private RFC1918 URLs", async () => {
    const res = await validateSafeUrl("http://192.168.1.1/admin");
    expect(res.isValid).toBe(false);
  });

  it("should block non-HTTP protocols like file:// and gopher://", async () => {
    const fileRes = await validateSafeUrl("file:///etc/passwd");
    expect(fileRes.isValid).toBe(false);

    const ftpRes = await validateSafeUrl("ftp://ftp.example.com");
    expect(ftpRes.isValid).toBe(false);
  });

  it("should block URLs with embedded credentials", async () => {
    const res = await validateSafeUrl("http://admin:secret@example.com");
    expect(res.isValid).toBe(false);
  });

  it("should accept valid public HTTPS URLs", async () => {
    const res = await validateSafeUrl("https://vimeo.com/76979871");
    expect(res.isValid).toBe(true);
  });
});
