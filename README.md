# VideoFlow 3.0 — Advanced Universal Video Downloader

> A dedicated, high-performance link-to-file video downloader platform engineered for inspecting supported media links, extracting available video streams, and downloading actual media files directly to the user's computer or mobile device.

---

## 1. Executive Summary & Design System

VideoFlow 3.0 is built exclusively for downloading videos from supported platforms through links. All legacy editing, file conversion, trimming, and upload dropzones have been completely removed.

### Monochromatic Aesthetic & Typography
- **Primary Background**: `#F7F7F5`
- **Main Surfaces & Cards**: `#FFFFFF`
- **Primary Text & Buttons**: `#171717`
- **Muted / Secondary Text**: `#737373`
- **Borders & Dividers**: `#E5E5E5`
- **Platform Brand Colors**: Reserved strictly for authentic official platform logos.
- **Strict Guidelines**: Zero neon highlights, zero gradients, zero cartoon graphics, zero emoji icons, zero fake progress bars, and zero simulated download buttons.

---

## 2. Supported Platforms & Capabilities

VideoFlow 3.0 integrates a multi-provider extraction pipeline supporting direct progressive streams, official platform APIs, and high-fidelity extraction:

| Platform | Capability Status | Download Resolutions | Audio Extraction | Channel Intelligence |
| :--- | :--- | :--- | :--- | :--- |
| **YouTube** | `FULLY_SUPPORTED` | 4K (2160p), 1440p, 1080p, 720p, 480p, 360p | MP3 Audio (320kbps) | Avatar, Sub Counts, Playlists, Uploads |
| **YouTube Shorts** | `FULLY_SUPPORTED` | 1080p, 720p HD | MP3 Audio | Creator attribution |
| **YouTube Playlists**| `FULLY_SUPPORTED` | Multi-item detection & batch queue | MP3 Audio | Full playlist item enumeration |
| **TikTok** | `FULLY_SUPPORTED` | Original HD (No Watermark where available) | MP3 Audio | Creator username & caption |
| **Instagram Reels**| `FULLY_SUPPORTED` | Original 1080p / 720p HD | Original Audio | Creator attribution |
| **Facebook Videos**| `FULLY_SUPPORTED` | HD (1080p/720p), SD (360p) | Audio stream | Author details |
| **X (Twitter)** | `FULLY_SUPPORTED` | 1080p, 720p, 480p, 320p | MP4 Progressive | Tweet author & caption |
| **Reddit** | `FULLY_SUPPORTED` | 1080p, 720p, 480p (Audio-merged) | Included | Subreddit & post title |
| **Vimeo** | `FULLY_SUPPORTED` | 4K, 1080p, 720p, 540p, 360p | High-bitrate audio | Channel & showcase info |
| **Dailymotion** | `FULLY_SUPPORTED` | 1080p, 720p, 480p, 380p | Included | Channel & duration |
| **Pinterest** | `FULLY_SUPPORTED` | 720p, 480p Progressive MP4 | Included | Pin creator & board |
| **Direct Media** | `FULLY_SUPPORTED` | Source Resolution (MP4 / WebM / MOV) | Direct stream | Content-Type & Content-Length |

---

## 3. Core Features & User Experience

### 1. Dedicated Universal Link Downloader
- **Instant Recognition**: Paste any supported link; the platform automatically detects the source network and extracts video metadata, channel details, and available quality streams.
- **Genuine Available Qualities**: Select from real resolutions (4K, 1440p, 1080p, 720p, 480p, 360p, and MP3).
- **Native Browser Downloads**: Clicking **Download** triggers an actual binary download to the user's computer via standard browser file management.

### 2. Zero Server Disk Storage & On-The-Fly Muxing
- **Zero Permanent Media Storage**: No media is ever permanently retained on the server's disk or database.
- **In-Memory Transmuxing**: High-definition streams (such as YouTube 1080p/4K) that distribute video and audio on separate DASH tracks are merged in real-time using FFmpeg (`pipe:1`) directly into the outgoing HTTP response stream.
- **HTTP Range Requests**: Supports `206 Partial Content` headers for progressive streaming and resumable downloads.

### 3. YouTube Channel & Creator Intelligence
- When analyzing a YouTube URL, VideoFlow 3.0 surfaces deep intelligence:
  - Channel name, avatar, and subscriber count.
  - Creator's latest uploaded videos with direct download shortcuts.
  - Creator's curated playlists.

### 4. Discover Page (`/discover`)
- **Curated Regional Discovery**: Explore top trending videos, categories (Music, Tech, Education, Sports, Entertainment), and featured playlists.
- **Default Region**: Configured by default to **Pakistan (`PK`)** with real trending topics and creator channels.
- **One-Click Download Action**: Instantly load any trending video into the universal downloader.

### 5. Smart Download Queue (`/queue`)
- **Multi-URL Input**: Paste multiple URLs simultaneously to build a high-throughput download queue.
- **Live Queue Monitoring**: Track real-time status across items (`Waiting`, `Analyzing`, `Ready`, `Error`).
- **Individual & Batch Downloads**: Download items individually or click **Download All (ZIP)** to package completed files into a single archive.

### 6. Dashboards (`/dashboard` & `/admin`)
- **User Dashboard**: Track personal download history, clean history, and review account tier quotas.
- **Admin Operations Center**: Platform health toggles, queue metrics, user quota adjustments, and system settings.

---

## 4. Technical Architecture

```
lib/
  downloader/
    downloader-engine.ts       # Master URL analyzer & pipeline orchestrator
    downloader-registry.ts     # Platform URL matchers & capability profiles
    downloader-types.ts        # Unified metadata, channel, and stream types
    format-resolver.ts         # Stream pairing (DASH) & resolution grouping
    download-delivery.ts       # Zero-disk in-memory stream & FFmpeg pipe:1 delivery
  providers/
    provider-registry.ts       # Provider priority management
    direct-media-provider.ts   # Progressive MP4/WebM/MOV resolver
    external-provider.ts       # yt-dlp multi-platform extraction engine
    official-api-provider.ts   # oEmbed & developer API fallback resolver
  security/
    ssrf.ts                    # SSRF defense with DNS IP pin & RFC 1918 block
```

---

## 5. Getting Started (Local Development)

### Prerequisites:
- **Node.js**: v18.18.0+ (Node.js 20 or 24 recommended)
- **npm**: v9+
- **Python**: 3.9+ with `yt-dlp` installed (`pip install -U yt-dlp`)
- **FFmpeg**: Static binary or system `ffmpeg` accessible in `PATH`

### Installation:
```bash
# 1. Clone repository
git clone https://github.com/your-org/videoflow.git
cd videoflow

# 2. Install Node dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Initialize database and seed default accounts
npx prisma db push
npx tsx prisma/seed.ts

# 5. Start the development server
npm run dev
```

Visit `http://localhost:3000` in your web browser.

---

## 6. Default User Accounts

After executing `npx tsx prisma/seed.ts`, the following accounts are pre-seeded:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@videoflow.io` | `AdminPassword123!` | `/admin` + Full Operations Center |
| **Standard User** | `creator@videoflow.io` | `UserPassword123!` | `/dashboard` + User Workspace |

---

## 7. Verification & Testing

VideoFlow 3.0 features automated unit tests covering the downloader engine, SSRF protections, platform adapters, and authentication:

```bash
# Run unit test suite with Vitest
npm test

# Run production build
npm run build
```

---

## 8. Production Deployment

### Docker Compose
```bash
docker compose up -d --build
docker compose exec web npx prisma db push
docker compose exec web npx tsx prisma/seed.ts
```

For Linux VPS, Systemd services, Nginx reverse proxy, and Redis queue scaling, refer to [`docs/deployment.md`](./docs/deployment.md).

---

## 9. Legal Notice & Compliance

VideoFlow 3.0 is a technical utility designed for downloading authorized media content. The platform does not circumvent DRM, crack content encryption, or bypass platform access controls. Users are solely responsible for ensuring they possess the necessary rights and permissions before downloading multimedia content.
