# VideoFlow 3.0 Architecture & System Design

## 1. Modular Architecture Overview
VideoFlow 3.0 is a specialized, enterprise-grade Universal Video Downloader built with Next.js 14 (App Router), React 18, TypeScript, Prisma ORM, and FFmpeg.

The platform is strictly dedicated to link-based video analysis and genuine browser-native media downloading. It features zero file uploads, zero editing bloat, and zero permanent media storage on server disks.

```
+-----------------------------------------------------------------------------------+
|                                  USER BROWSER                                     |
|  Universal Hero Input  |  Quality Selector (4K-360p)  |  Discover (PK)  |  Queue  |
+------------------------------------------+----------------------------------------+
                                           | HTTP Requests (/api/detect, /api/download/stream)
                                           v
+-----------------------------------------------------------------------------------+
|                              VIDEOFLOW 3.0 BACKEND                                |
|                                                                                   |
|  +---------------------------+       +-----------------------------------------+  |
|  | SSRF Security Guard       | ----> | Downloader Engine                       |  |
|  | - DNS Pinning & Private IP|       | - Platform Recognition (10+ Networks)   |  |
|  | - Scheme Validation       |       | - Metadata & Channel Intelligence       |  |
|  +---------------------------+       +-------------------+---------------------+  |
|                                                          |                        |
|                                                          v                        |
|                                      +-----------------------------------------+  |
|                                      | Provider Registry & Fallback Pipeline   |  |
|                                      | - Direct Media Provider (MP4/WebM)      |  |
|                                      | - Official API Provider (Vimeo, DM, YT) |  |
|                                      | - External Engine Provider (yt-dlp)     |  |
|                                      +-------------------+---------------------+  |
|                                                          |                        |
|                                                          v                        |
|                                      +-----------------------------------------+  |
|                                      | Format Resolver                         |  |
|                                      | - Video/Audio Stream Pairing (DASH)     |  |
|                                      | - Unified Quality Grouping (4K to MP3)  |  |
|                                      +-------------------+---------------------+  |
+----------------------------------------------------------|------------------------+
                                                           |
                                                           v
+-----------------------------------------------------------------------------------+
|                        STREAM DELIVERY ENGINE (ZERO DISK)                         |
|                                                                                   |
|  * Progressive Single-Stream:                                                     |
|    Proxies remote upstream media with HTTP Range (206) support.                   |
|                                                                                   |
|  * Adaptive DASH (Separate Video + Audio) Muxing:                                 |
|    Spawns FFmpeg:                                                                 |
|    ffmpeg -i <videoUrl> -i <audioUrl> -c:v copy -c:a aac -f mp4 pipe:1            |
|    Pipes in-memory directly to browser response with Content-Disposition:         |
|    attachment; filename="..."                                                     |
|                                                                                   |
|  -> BROWSER NATIVE DOWNLOAD MANAGER SAVES DIRECTLY TO USER'S LOCAL DISK           |
+-----------------------------------------------------------------------------------+
```

---

## 2. Core Architectural Components

### 1. Presentation Layer (`app/`, `components/`)
- **Monochromatic Software Design**: Strictly `#F7F7F5` background, `#FFFFFF` surfaces, `#171717` primary accents, `#737373` muted typography, `#E5E5E5` clean borders.
- **Dedicated Link Input**: Auto-detects URLs, strips tracker parameters, and provides instantaneous platform detection.
- **Quality Selector**: Displays available resolutions (4K, 1440p, 1080p, 720p, 480p, 360p, MP3) with direct download action buttons.
- **YouTube Channel Intelligence**: Shows channel avatar, title, verified badges, subscriber counts, latest uploads, and channel playlists.
- **Discover Page (`/discover`)**: Curated trending media and playlists with default region set to Pakistan (`PK`).
- **Smart Download Queue (`/queue`)**: High-throughput multi-URL queue with live status tracking, individual downloads, and one-click ZIP packaging.

### 2. Downloader Engine & Providers (`lib/downloader/`, `lib/providers/`)
- **`DownloaderEngine`**: Master orchestrator matching incoming URLs against registered platform adapters, verifying security, and resolving streams.
- **`DirectMediaProvider`**: Detects and extracts progressive MP4, WebM, and MOV URLs.
- **`OfficialApiProvider`**: Leverages oEmbed and developer endpoints for YouTube, Vimeo (config HLS/progressive), Dailymotion, and Pakistan regional discovery.
- **`ExternalProvider`**: High-fidelity stream extractor powered by `yt-dlp` to extract direct video/audio URLs and DASH streams across YouTube, TikTok, Facebook, Instagram, X, Reddit, and Vimeo.
- **`FormatResolver`**: Analyzes media streams, pairs separate adaptive video and audio tracks, and organizes quality profiles into standard clean resolutions.

### 3. Stream Delivery & Muxing (`lib/downloader/download-delivery.ts`)
- **Zero Permanent Disk Storage**: Media is never cached or stored on the server's filesystem or database.
- **Real-Time On-The-Fly Muxing**: For 1080p+ DASH streams where video and audio are delivered separately, FFmpeg is spawned with `pipe:1` output format. The transmuxed MP4 stream is piped directly into the HTTP response.
- **HTTP Range Requests**: Proxies progressive streams with `206 Partial Content` support for fast seeking and browser download resumption.
- **Content-Disposition Enforcement**: Every response sends `attachment; filename="..."` so the file downloads immediately to the user's computer or mobile device.

### 4. Security & Guard Rails (`lib/security/`)
- **Strict SSRF Defense**: Verifies all resolved IP addresses, blocks IPv4 loopback (`127.0.0.0/8`), RFC 1918 private subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local IPv6, and cloud metadata endpoints (`169.254.169.254`).
- **No Shell Execution**: Subprocesses are spawned directly with sanitized arguments arrays (`execFile` / `spawn`), completely preventing shell injection attacks.
