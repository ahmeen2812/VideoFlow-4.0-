import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Favicons, Web Manifest & Branding Static Assets", () => {
  const publicDir = path.resolve(__dirname, "../../public");

  it("verifies public/favicon.ico exists and has valid ICO header", () => {
    const filePath = path.join(publicDir, "favicon.ico");
    expect(fs.existsSync(filePath)).toBe(true);
    const buf = fs.readFileSync(filePath);
    expect(buf.length).toBeGreaterThan(50);
    // ICO header: 00 00 01 00
    expect(buf[0]).toBe(0x00);
    expect(buf[1]).toBe(0x00);
    expect(buf[2]).toBe(0x01);
    expect(buf[3]).toBe(0x00);
  });

  it("verifies public/icon.svg exists and contains monochromatic SVG markup", () => {
    const filePath = path.join(publicDir, "icon.svg");
    expect(fs.existsSync(filePath)).toBe(true);
    const content = fs.readFileSync(filePath, "utf8");
    expect(content).toContain("<svg");
    expect(content).toContain("viewBox");
    expect(content).toContain("</svg>");
  });

  it("verifies PNG icons exist and have valid PNG signatures", () => {
    const pngFiles = [
      path.join(publicDir, "icon.png"),
      path.join(publicDir, "apple-touch-icon.png"),
      path.join(publicDir, "icons", "icon-192x192.png"),
      path.join(publicDir, "icons", "icon-512x512.png"),
    ];

    const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    for (const file of pngFiles) {
      expect(fs.existsSync(file), `Expected ${file} to exist`).toBe(true);
      const buf = fs.readFileSync(file);
      expect(buf.subarray(0, 8).equals(pngSignature), `Expected ${file} to have valid PNG header`).toBe(true);
    }
  });

  it("verifies public/site.webmanifest is valid JSON with declared icons", () => {
    const filePath = path.join(publicDir, "site.webmanifest");
    expect(fs.existsSync(filePath)).toBe(true);
    const content = fs.readFileSync(filePath, "utf8");
    const manifest = JSON.parse(content);
    expect(manifest.name).toContain("VideoFlow");
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });

  it("verifies optimized CEO portrait exists at public/images/ahmed-touqeer-raan.jpg", () => {
    const filePath = path.join(publicDir, "images", "ahmed-touqeer-raan.jpg");
    expect(fs.existsSync(filePath)).toBe(true);
    const stat = fs.statSync(filePath);
    expect(stat.size).toBeGreaterThan(10000);
  });

  it("verifies AI discovery file public/llms.txt exists and includes CEO entity details", () => {
    const filePath = path.join(publicDir, "llms.txt");
    expect(fs.existsSync(filePath)).toBe(true);
    const content = fs.readFileSync(filePath, "utf8");
    expect(content).toContain("Ahmed Touqeer Raan");
    expect(content).toContain("https://www.brivyasols.live/");
    expect(content).toContain("https://www.brivyasols.live/leadership/ahmed-touqeer-raan");
  });
});
