const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execSync } = require("child_process");

const publicDir = path.join(__dirname, "..", "public");
const iconsDir = path.join(publicDir, "icons");
const imagesDir = path.join(publicDir, "images");

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

// 1. Write public/icon.svg
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="vf-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#262626" />
      <stop offset="100%" stop-color="#141414" />
    </linearGradient>
  </defs>
  <!-- Background rounded squircle -->
  <rect width="512" height="512" rx="120" fill="url(#vf-grad)"/>
  <rect x="4" y="4" width="504" height="504" rx="116" stroke="#404040" stroke-width="8" fill="none"/>
  <!-- VideoFlow Monochromatic Glyph: Play Triangle + Download Stream -->
  <g fill="#FFFFFF">
    <path d="M190 155 C190 142 204 134 215 141 L360 244 C370 250 370 262 360 268 L215 371 C204 378 190 370 190 357 Z" />
    <circle cx="248" cy="256" r="28" fill="#171717" />
  </g>
  <!-- Modern download stream bar -->
  <path d="M160 400 L352 400" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round" fill="none"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, "icon.svg"), svgContent.trim(), "utf8");
console.log("Wrote public/icon.svg");

// 2. Write public/site.webmanifest
const manifestContent = {
  name: "VideoFlow — Universal Video Downloader",
  short_name: "VideoFlow",
  description: "Enterprise universal video downloader and media intelligence platform by Brivia Solutions",
  start_url: "/",
  display: "standalone",
  background_color: "#F7F7F5",
  theme_color: "#171717",
  icons: [
    {
      src: "/icons/icon-192x192.png",
      sizes: "192x192",
      type: "image/png"
    },
    {
      src: "/icons/icon-512x512.png",
      sizes: "512x512",
      type: "image/png"
    },
    {
      src: "/icon.png",
      sizes: "32x32",
      type: "image/png"
    },
    {
      src: "/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png"
    }
  ]
};

fs.writeFileSync(
  path.join(publicDir, "site.webmanifest"),
  JSON.stringify(manifestContent, null, 2),
  "utf8"
);
console.log("Wrote public/site.webmanifest");

// 3. PNG Generation Engine (pure Node.js with zlib)
function crc32(buf) {
  let table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
    table[i] = c;
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  return (crc ^ (-1)) >>> 0;
}

function createPng(width, height, pixelFn) {
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y, width, height);
      const pxOffset = rowOffset + 1 + x * 4;
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const deflated = zlib.deflateSync(rawData);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, "ascii");
    const crcBuf = Buffer.alloc(4);
    const crcVal = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(crcVal, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8 bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", deflated),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
}

// Pixel renderer for the VideoFlow Icon
function renderVideoFlowIcon(x, y, w, h) {
  // Normalized coordinates (0 to 1)
  const nx = x / w;
  const ny = y / h;

  // Squircle corner rounding
  const cornerRadius = 0.22;
  const dx = Math.max(0, Math.abs(nx - 0.5) - (0.5 - cornerRadius));
  const dy = Math.max(0, Math.abs(ny - 0.5) - (0.5 - cornerRadius));
  const distFromCorner = Math.sqrt(dx * dx + dy * dy);

  if (distFromCorner > cornerRadius) {
    return [0, 0, 0, 0]; // Transparent outside squircle
  }

  // Border antialiasing
  let bgR = 23, bgG = 23, bgB = 23; // #171717
  // Subtle gradient
  const grad = 1 - ny * 0.15;
  bgR = Math.round(bgR * grad);
  bgG = Math.round(bgG * grad);
  bgB = Math.round(bgB * grad);

  // Check if pixel is within Play Triangle
  // Triangle vertices roughly: (0.38, 0.28), (0.72, 0.50), (0.38, 0.72)
  const tx1 = 0.38, ty1 = 0.28;
  const tx2 = 0.72, ty2 = 0.50;
  const tx3 = 0.38, ty3 = 0.72;

  function sign(p1x, p1y, p2x, p2y, p3x, p3y) {
    return (p1x - p3x) * (p2y - p3y) - (p2x - p3x) * (p1y - p3y);
  }

  const d1 = sign(nx, ny, tx1, ty1, tx2, ty2);
  const d2 = sign(nx, ny, tx2, ty2, tx3, ty3);
  const d3 = sign(nx, ny, tx3, ty3, tx1, ty1);

  const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
  const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
  const inTriangle = !(hasNeg && hasPos);

  // Inner cutout circle at (0.48, 0.50), radius 0.05
  const cx = 0.48, cy = 0.50;
  const distCenter = Math.hypot(nx - cx, ny - cy);

  if (distCenter < 0.055) {
    return [bgR, bgG, bgB, 255];
  }

  if (inTriangle) {
    return [255, 255, 255, 255];
  }

  // Stream bar at bottom (ny between 0.78 and 0.83, nx between 0.30 and 0.70)
  if (ny >= 0.78 && ny <= 0.83 && nx >= 0.32 && nx <= 0.68) {
    return [255, 255, 255, 255];
  }

  return [bgR, bgG, bgB, 255];
}

// Generate icon PNGs
const icon32 = createPng(32, 32, renderVideoFlowIcon);
fs.writeFileSync(path.join(publicDir, "icon.png"), icon32);
console.log("Wrote public/icon.png (32x32)");

const apple180 = createPng(180, 180, renderVideoFlowIcon);
fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), apple180);
console.log("Wrote public/apple-touch-icon.png (180x180)");

const icon192 = createPng(192, 192, renderVideoFlowIcon);
fs.writeFileSync(path.join(iconsDir, "icon-192x192.png"), icon192);
console.log("Wrote public/icons/icon-192x192.png (192x192)");

const icon512 = createPng(512, 512, renderVideoFlowIcon);
fs.writeFileSync(path.join(iconsDir, "icon-512x512.png"), icon512);
console.log("Wrote public/icons/icon-512x512.png (512x512)");

// 4. Generate public/favicon.ico embedding the 32x32 PNG
// ICO Format Header:
// 2 bytes: reserved (0)
// 2 bytes: type (1 for ico)
// 2 bytes: count of images (1)
// Directory Entry (16 bytes):
// 1 byte: width (32)
// 1 byte: height (32)
// 1 byte: palette count (0)
// 1 byte: reserved (0)
// 2 bytes: color planes (1)
// 2 bytes: bits per pixel (32)
// 4 bytes: size of image data (icon32.length)
// 4 bytes: offset of image data (6 + 16 = 22)
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0); // Reserved
icoHeader.writeUInt16LE(1, 2); // ICO format
icoHeader.writeUInt16LE(1, 4); // 1 image

const icoEntry = Buffer.alloc(16);
icoEntry.writeUInt8(32, 0); // Width 32
icoEntry.writeUInt8(32, 1); // Height 32
icoEntry.writeUInt8(0, 2);  // Colors
icoEntry.writeUInt8(0, 3);  // Reserved
icoEntry.writeUInt16LE(1, 4); // Color planes
icoEntry.writeUInt16LE(32, 6); // bpp
icoEntry.writeUInt32LE(icon32.length, 8); // Image data size
icoEntry.writeUInt32LE(22, 12); // Offset = 6 + 16 = 22

const icoBuffer = Buffer.concat([icoHeader, icoEntry, icon32]);
fs.writeFileSync(path.join(publicDir, "favicon.ico"), icoBuffer);
console.log("Wrote public/favicon.ico");

// 5. Generate Founder Placeholder Photograph: public/images/ahmed-toqeer-raan.jpg
// We will generate a stylish 400x400 PNG portrait with dark neutral gradient, executive silhouette,
// and convert it to JPEG via FFmpeg.
function renderFounderPortrait(x, y, w, h) {
  const nx = x / w;
  const ny = y / h;

  // Rich studio gradient background (#1E293B -> #0F172A)
  const grad = Math.hypot(nx - 0.5, ny - 0.4);
  let r = Math.round(30 - grad * 15);
  let g = Math.round(41 - grad * 20);
  let b = Math.round(59 - grad * 25);
  r = Math.max(15, Math.min(45, r));
  g = Math.max(20, Math.min(55, g));
  b = Math.max(30, Math.min(75, b));

  // Professional avatar silhouette
  // Head: circle at (0.50, 0.38), radius 0.16
  const headDist = Math.hypot(nx - 0.50, ny - 0.38);
  if (headDist < 0.16) {
    // Subtle skin/lighting tone
    return [220, 224, 230, 255];
  }

  // Shoulders / Torso: oval at (0.50, 0.85), rx = 0.38, ry = 0.32
  const shoulderDist = Math.hypot((nx - 0.50) / 0.38, (ny - 0.85) / 0.32);
  if (shoulderDist < 1.0) {
    // Suit/jacket tone
    return [15, 23, 42, 255];
  }

  // Border ring / subtle vignette
  return [r, g, b, 255];
}

const portraitPng = createPng(400, 400, renderFounderPortrait);
const tempPortraitPng = path.join(imagesDir, "temp-portrait.png");
fs.writeFileSync(tempPortraitPng, portraitPng);

try {
  const ffmpeg = require("@ffmpeg-installer/ffmpeg").path;
  const outJpg = path.join(imagesDir, "ahmed-toqeer-raan.jpg");
  execSync(`"${ffmpeg}" -i "${tempPortraitPng}" -q:v 2 -y "${outJpg}"`, { stdio: "ignore" });
  fs.unlinkSync(tempPortraitPng);
  console.log("Wrote public/images/ahmed-toqeer-raan.jpg via FFmpeg");
} catch (err) {
  console.warn("FFmpeg conversion failed, saving PNG copy as fallback:", err.message);
  fs.renameSync(tempPortraitPng, path.join(imagesDir, "ahmed-toqeer-raan.jpg"));
}

console.log("All static assets generated successfully!");
