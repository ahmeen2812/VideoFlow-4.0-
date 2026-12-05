import http from "http";
import { spawn } from "child_process";
import { getFfmpegPath } from "../processing/ffmpeg";

export interface StreamDeliveryOptions {
  videoUrl?: string;
  audioUrl?: string;
  filename: string;
  format?: string;
  rangeHeader?: string | null;
  signal?: AbortSignal;
  userAgent?: string;
  referer?: string;
}

const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const CHUNK_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB chunked range window
const CHUNK_TIMEOUT_MS = 20000;
const CHUNK_MAX_RETRIES = 4;

function isManifestUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes(".m3u8") ||
    lower.includes("/hls_playlist/") ||
    lower.includes("/hls_variant/") ||
    lower.includes(".mpd")
  );
}

function buildUpstreamHeaders(options: { userAgent?: string; referer?: string }): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": options.userAgent || DEFAULT_USER_AGENT,
    Accept: "*/*",
    "Accept-Language": "en-US,en;q=0.9",
  };
  if (options.referer) {
    headers["Referer"] = options.referer;
  }
  return headers;
}

async function fetchWithRetry(
  url: string,
  headers: Record<string, string>,
  externalSignal?: AbortSignal
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < CHUNK_MAX_RETRIES; attempt++) {
    try {
      const timeoutSignal = AbortSignal.timeout(CHUNK_TIMEOUT_MS);
      const combinedSignal = externalSignal
        ? AbortSignal.any([externalSignal, timeoutSignal])
        : timeoutSignal;

      const res = await fetch(url, {
        headers,
        signal: combinedSignal,
      });

      if (res.ok || res.status === 206) {
        return res;
      }

      // Do not retry non-transient 4xx errors except 408/429
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        throw new Error(`Upstream returned HTTP ${res.status}`);
      }
      lastError = new Error(`Upstream returned HTTP ${res.status}`);
    } catch (err) {
      if (externalSignal?.aborted) throw err;
      lastError = err;
    }
    // Brief exponential backoff before retry
    await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
  }
  throw lastError instanceof Error ? lastError : new Error("Failed to fetch remote media chunk.");
}

/**
 * Streams a remote URL into a Node HTTP ServerResponse using 2 MB chunked Range requests
 * with automatic retries so CDN throttling / 800KB socket drops cannot stall playback or muxing.
 */
async function pipeChunkedToNodeResponse(
  remoteUrl: string,
  baseHeaders: Record<string, string>,
  clientReq: http.IncomingMessage,
  res: http.ServerResponse,
  abortSignal?: AbortSignal
): Promise<void> {
  const reqRange = clientReq.headers.range;
  let startOffset = 0;
  let requestedEnd: number | null = null;

  if (reqRange) {
    const m = reqRange.match(/bytes=(\d+)-(\d*)/);
    if (m) {
      startOffset = parseInt(m[1], 10);
      if (m[2]) requestedEnd = parseInt(m[2], 10);
    }
  }

  // Fast path: small explicit bounded byte-range request (e.g. MP4 moov atom seek)
  if (requestedEnd !== null && requestedEnd - startOffset + 1 <= CHUNK_SIZE_BYTES) {
    const r = await fetchWithRetry(remoteUrl, { ...baseHeaders, Range: reqRange! }, abortSignal);
    const hdrs: Record<string, string> = {
      "Content-Type": r.headers.get("content-type") || "application/octet-stream",
      "Accept-Ranges": "bytes",
    };
    const cl = r.headers.get("content-length");
    const cr = r.headers.get("content-range");
    if (cl) hdrs["Content-Length"] = cl;
    if (cr) hdrs["Content-Range"] = cr;

    res.writeHead(r.status, hdrs);
    const buf = Buffer.from(await r.arrayBuffer());
    res.end(buf);
    return;
  }

  // Probe first 2 MB chunk to check total length & 206 Range support
  const firstEnd =
    requestedEnd !== null
      ? Math.min(startOffset + CHUNK_SIZE_BYTES - 1, requestedEnd)
      : startOffset + CHUNK_SIZE_BYTES - 1;

  const firstRes = await fetchWithRetry(
    remoteUrl,
    { ...baseHeaders, Range: `bytes=${startOffset}-${firstEnd}` },
    abortSignal
  );

  const cr = firstRes.headers.get("content-range");
  if (firstRes.status === 206 && cr) {
    const totalMatch = cr.match(/\/(\d+)$/);
    const total = totalMatch ? parseInt(totalMatch[1], 10) : null;

    if (total !== null) {
      const finalEnd = requestedEnd !== null ? Math.min(requestedEnd, total - 1) : total - 1;
      const expectedLen = Math.max(0, finalEnd - startOffset + 1);

      const hdrs: Record<string, string> = {
        "Content-Type": firstRes.headers.get("content-type") || "application/octet-stream",
        "Content-Length": String(expectedLen),
        "Accept-Ranges": "bytes",
      };
      if (reqRange) {
        hdrs["Content-Range"] = `bytes ${startOffset}-${finalEnd}/${total}`;
      }

      res.writeHead(reqRange ? 206 : 200, hdrs);

      const buf0 = Buffer.from(await firstRes.arrayBuffer());
      if (buf0.length > 0 && !res.destroyed) {
        if (!res.write(buf0)) {
          await new Promise<void>((resolve) => res.once("drain", resolve));
        }
      }

      let offset = startOffset + buf0.length;
      while (offset <= finalEnd) {
        if (clientReq.destroyed || res.destroyed || abortSignal?.aborted) {
          return;
        }
        const end = Math.min(offset + CHUNK_SIZE_BYTES - 1, finalEnd);
        const chunkRes = await fetchWithRetry(
          remoteUrl,
          { ...baseHeaders, Range: `bytes=${offset}-${end}` },
          abortSignal
        );
        const chunkBuf = Buffer.from(await chunkRes.arrayBuffer());
        if (chunkBuf.length === 0) break;

        if (!res.write(chunkBuf)) {
          await new Promise<void>((resolve) => res.once("drain", resolve));
        }
        offset += chunkBuf.length;
      }

      res.end();
      return;
    }
  }

  // Fallback: upstream ignored Range and returned full 200 stream
  const hdrs: Record<string, string> = {
    "Content-Type": firstRes.headers.get("content-type") || "application/octet-stream",
  };
  const cl = firstRes.headers.get("content-length");
  if (cl) hdrs["Content-Length"] = cl;
  res.writeHead(firstRes.status, hdrs);

  if (firstRes.body) {
    const reader = firstRes.body.getReader();
    while (true) {
      if (clientReq.destroyed || res.destroyed || abortSignal?.aborted) {
        try {
          await reader.cancel();
        } catch {}
        return;
      }
      const { done, value } = await reader.read();
      if (done) break;
      if (!res.write(value)) {
        await new Promise<void>((resolve) => res.once("drain", resolve));
      }
    }
  }
  res.end();
}

export class DownloadDelivery {
  /**
   * Streams video bytes directly to the browser.
   * Uses 2 MB chunked Range transfers with auto-retry and an ephemeral local loopback proxy
   * for dual-stream FFmpeg muxing so CDNs cannot stall downloads after ~800 KB.
   */
  public static async createStreamResponse(options: StreamDeliveryOptions): Promise<Response> {
    const {
      videoUrl,
      audioUrl,
      filename,
      format = "mp4",
      rangeHeader,
      signal,
      userAgent,
      referer,
    } = options;

    if (!videoUrl && !audioUrl) {
      return new Response("No valid media stream URL provided.", { status: 400 });
    }

    const cleanFilename = filename.replace(/[^a-zA-Z0-9._ -]/g, "_");
    const isAudioOnly = format === "mp3" || (!videoUrl && Boolean(audioUrl));
    const contentType = isAudioOnly
      ? "audio/mpeg"
      : format === "webm"
      ? "video/webm"
      : "video/mp4";

    const upstreamHeaders = buildUpstreamHeaders({ userAgent, referer });

    // CASE 1: Separate Video + Audio Streams -> Ephemeral Local Loopback + Real-time FFmpeg Muxing
    if (videoUrl && audioUrl) {
      const ffmpeg = getFfmpegPath();
      const abortCtrl = new AbortController();

      if (signal) {
        if (signal.aborted) abortCtrl.abort();
        signal.addEventListener("abort", () => abortCtrl.abort(), { once: true });
      }

      const useDirectVideoManifest = isManifestUrl(videoUrl);
      const useDirectAudioManifest = isManifestUrl(audioUrl);

      let loopbackServer: http.Server | null = null;
      let localVideoInput = videoUrl;
      let localAudioInput = audioUrl;

      // Spin up ephemeral local loopback server for all non-manifest HTTPS streams
      if (!useDirectVideoManifest || !useDirectAudioManifest) {
        loopbackServer = http.createServer((req, res) => {
          const target = req.url?.startsWith("/audio") ? audioUrl : videoUrl;
          pipeChunkedToNodeResponse(target, upstreamHeaders, req, res, abortCtrl.signal).catch(() => {
            try {
              res.destroy();
            } catch {}
          });
        });

        await new Promise<void>((resolve, reject) => {
          loopbackServer!.once("error", reject);
          loopbackServer!.listen(0, "127.0.0.1", () => {
            const addr = loopbackServer!.address();
            if (addr && typeof addr === "object") {
              if (!useDirectVideoManifest) {
                localVideoInput = `http://127.0.0.1:${addr.port}/video`;
              }
              if (!useDirectAudioManifest) {
                localAudioInput = `http://127.0.0.1:${addr.port}/audio`;
              }
            }
            resolve();
          });
        });
      }

      const args: string[] = ["-y"];

      if (useDirectVideoManifest) {
        args.push(
          "-protocol_whitelist", "file,http,https,tcp,tls,crypto",
          "-user_agent", upstreamHeaders["User-Agent"],
          "-reconnect", "1",
          "-reconnect_streamed", "1",
          "-reconnect_delay_max", "5"
        );
      }
      args.push("-i", localVideoInput);

      if (useDirectAudioManifest) {
        args.push(
          "-protocol_whitelist", "file,http,https,tcp,tls,crypto",
          "-user_agent", upstreamHeaders["User-Agent"],
          "-reconnect", "1",
          "-reconnect_streamed", "1",
          "-reconnect_delay_max", "5"
        );
      }
      args.push("-i", localAudioInput);

      args.push(
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-fflags", "+flush_packets",
        "-movflags", "+frag_keyframe+empty_moov+default_base_moof",
        "-f", "mp4",
        "pipe:1"
      );

      const proc = spawn(ffmpeg, args, { stdio: ["ignore", "pipe", "pipe"] });

      const cleanup = () => {
        abortCtrl.abort();
        try {
          proc.kill("SIGKILL");
        } catch {}
        try {
          loopbackServer?.close();
        } catch {}
      };

      abortCtrl.signal.addEventListener("abort", cleanup, { once: true });

      let stderrTail = "";
      proc.stderr.on("data", (chunk) => {
        stderrTail = (stderrTail + chunk.toString()).slice(-1500);
      });

      const webStream = new ReadableStream<Uint8Array>(
        {
          start(controller) {
            proc.stdout.on("data", (chunk: Buffer) => {
              try {
                controller.enqueue(new Uint8Array(chunk));
                if (controller.desiredSize !== null && controller.desiredSize <= 0) {
                  proc.stdout.pause();
                }
              } catch {
                cleanup();
              }
            });

            proc.stdout.on("end", () => {
              try {
                loopbackServer?.close();
              } catch {}
              try {
                controller.close();
              } catch {}
            });

            proc.stdout.on("error", (err) => {
              cleanup();
              try {
                controller.error(err);
              } catch {}
            });

            proc.on("close", (code) => {
              try {
                loopbackServer?.close();
              } catch {}
              if (code && code !== 0 && !abortCtrl.signal.aborted) {
                console.error(`[DownloadDelivery] FFmpeg exited with code ${code}: ${stderrTail}`);
              }
            });
          },
          pull() {
            if (proc.stdout.isPaused()) {
              proc.stdout.resume();
            }
          },
          cancel() {
            cleanup();
          },
        },
        { highWaterMark: 4 }
      );

      return new Response(webStream, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="${cleanFilename}"`,
          "Cache-Control": "no-cache, no-transform",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // CASE 2: Single Stream Proxy (Chunked Range Streaming with Automatic Retry)
    const targetUrl = (videoUrl || audioUrl)!;

    // If client explicitly sent a bounded small Range header (seeking), forward cleanly
    if (rangeHeader) {
      const m = rangeHeader.match(/bytes=(\d+)-(\d*)/);
      const start = m ? parseInt(m[1], 10) : 0;
      const end = m && m[2] ? parseInt(m[2], 10) : null;

      if (end !== null && end - start + 1 <= CHUNK_SIZE_BYTES) {
        const remoteRes = await fetchWithRetry(
          targetUrl,
          { ...upstreamHeaders, Range: rangeHeader },
          signal
        );

        const responseHeaders = new Headers();
        responseHeaders.set("Content-Type", contentType);
        responseHeaders.set("Content-Disposition", `attachment; filename="${cleanFilename}"`);
        responseHeaders.set("Accept-Ranges", "bytes");

        const contentLength = remoteRes.headers.get("content-length");
        if (contentLength) responseHeaders.set("Content-Length", contentLength);
        const contentRange = remoteRes.headers.get("content-range");
        if (contentRange) responseHeaders.set("Content-Range", contentRange);

        return new Response(remoteRes.body, {
          status: remoteRes.status === 206 ? 206 : 200,
          headers: responseHeaders,
        });
      }
    }

    // Probe initial chunk (2 MB) to detect Range support and exact Content-Length
    let startOffset = 0;
    if (rangeHeader) {
      const m = rangeHeader.match(/bytes=(\d+)-/);
      if (m) startOffset = parseInt(m[1], 10);
    }

    const firstRes = await fetchWithRetry(
      targetUrl,
      { ...upstreamHeaders, Range: `bytes=${startOffset}-${startOffset + CHUNK_SIZE_BYTES - 1}` },
      signal
    );

    const contentRangeHeader = firstRes.headers.get("content-range");
    if (firstRes.status === 206 && contentRangeHeader) {
      const totalMatch = contentRangeHeader.match(/\/(\d+)$/);
      const totalBytes = totalMatch ? parseInt(totalMatch[1], 10) : null;

      if (totalBytes !== null) {
        const firstChunk = new Uint8Array(await firstRes.arrayBuffer());
        let offset = startOffset + firstChunk.byteLength;
        let firstSent = false;

        const chunkedStream = new ReadableStream<Uint8Array>(
          {
            async pull(controller) {
              try {
                if (!firstSent) {
                  firstSent = true;
                  if (firstChunk.byteLength > 0) {
                    controller.enqueue(firstChunk);
                    if (offset >= totalBytes) {
                      controller.close();
                    }
                    return;
                  }
                }

                if (offset >= totalBytes || signal?.aborted) {
                  controller.close();
                  return;
                }

                const end = Math.min(offset + CHUNK_SIZE_BYTES - 1, totalBytes - 1);
                const chunkRes = await fetchWithRetry(
                  targetUrl,
                  { ...upstreamHeaders, Range: `bytes=${offset}-${end}` },
                  signal
                );
                const buf = new Uint8Array(await chunkRes.arrayBuffer());

                if (buf.byteLength === 0) {
                  controller.close();
                  return;
                }

                offset += buf.byteLength;
                controller.enqueue(buf);

                if (offset >= totalBytes) {
                  controller.close();
                }
              } catch (err) {
                controller.error(err);
              }
            },
          },
          { highWaterMark: 2 }
        );

        const remainingLength = Math.max(0, totalBytes - startOffset);
        const responseHeaders = new Headers();
        responseHeaders.set("Content-Type", contentType);
        responseHeaders.set("Content-Disposition", `attachment; filename="${cleanFilename}"`);
        responseHeaders.set("Accept-Ranges", "bytes");
        responseHeaders.set("Content-Length", String(remainingLength));
        responseHeaders.set("Cache-Control", "no-cache, no-transform");
        if (rangeHeader) {
          responseHeaders.set(
            "Content-Range",
            `bytes ${startOffset}-${totalBytes - 1}/${totalBytes}`
          );
        }

        return new Response(chunkedStream, {
          status: rangeHeader ? 206 : 200,
          headers: responseHeaders,
        });
      }
    }

    // Fallback when upstream does not return 206 Partial Content
    const fallbackHeaders = new Headers();
    fallbackHeaders.set("Content-Type", contentType);
    fallbackHeaders.set("Content-Disposition", `attachment; filename="${cleanFilename}"`);
    fallbackHeaders.set("Cache-Control", "no-cache, no-transform");
    const cl = firstRes.headers.get("content-length");
    if (cl) fallbackHeaders.set("Content-Length", cl);

    return new Response(firstRes.body, {
      status: firstRes.status === 206 ? 206 : 200,
      headers: fallbackHeaders,
    });
  }
}
