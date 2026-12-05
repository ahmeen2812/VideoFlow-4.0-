export type IntegrationStatus =
  | "FULLY_SUPPORTED"         // 1. Fully supported authorised download
  | "METADATA_AND_PREVIEW"    // 2. Metadata and preview only
  | "ACCOUNT_AUTHORISED"      // 3. Account-authorised integration
  | "NOT_CURRENTLY_SUPPORTED"; // 4. Not currently supported

export type MediaCapability =
  | "DOWNLOAD"
  | "METADATA"
  | "PREVIEW"
  | "CONVERT"
  | "STREAM";

export type AuthType = "NONE" | "API_KEY" | "OAUTH2" | "PUBLIC_OEMBED";

export interface FormatOption {
  id: string;
  label: string; // e.g. "1080p Full HD", "720p HD", "Original Quality", "Audio (MP3)"
  extension: string; // "mp4", "webm", "mp3"
  resolution?: string; // "1920x1080", "1280x720"
  fileSizeEstimate?: number; // bytes
  mimeType: string;
  hasAudio: boolean;
  hasVideo: boolean;
  downloadUrl?: string;
  isDirectStream?: boolean;
}

export interface MediaMetadata {
  id: string;
  title: string;
  description?: string;
  author?: string;
  authorUrl?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  platform: string;
  platformName: string;
  sourceUrl: string;
  canDownload: boolean;
  statusBadge: IntegrationStatus;
  statusReason?: string;
  formats: FormatOption[];
  rawMeta?: Record<string, unknown>;
}

export interface PlatformInfo {
  key: string;
  name: string;
  domains: string[];
  brandColor: string; // Official brand color for logo only
  logoSvgPath: string; // SVG path for Simple Icons or official geometry
  integrationStatus: IntegrationStatus;
  description: string;
  supportedFeatures: string[];
  capabilities: MediaCapability[];
  requiresAuth: boolean;
  authType: AuthType;
  officialDocUrl: string;
}

export interface PlatformAdapter {
  readonly key: string;
  readonly name: string;
  readonly domains: string[];
  getInfo(): PlatformInfo;
  matches(url: string): boolean;
  extractMediaId(url: string): string | null;
  fetchMetadata(url: string): Promise<MediaMetadata>;
}
