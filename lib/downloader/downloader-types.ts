export type PlatformKey =
  | "youtube"
  | "instagram"
  | "tiktok"
  | "facebook"
  | "twitter"
  | "reddit"
  | "vimeo"
  | "dailymotion"
  | "pinterest"
  | "direct"
  | "unknown";

export interface VideoQualityOption {
  id: string; // e.g. "1080p-mp4", "720p-mp4", "480p-mp4", "audio-mp3"
  label: string; // e.g. "1080p Full HD", "720p HD", "480p SD", "360p", "Audio Only (MP3)"
  format: "mp4" | "webm" | "mp3" | "m4a";
  resolution?: string; // "1920x1080", "1280x720"
  qualityScore: number; // For sorting: 2160, 1440, 1080, 720, 480, 360, 240, 128
  fileSizeBytes?: number;
  fileSizeEstimate?: string;
  hasAudio: boolean;
  hasVideo: boolean;
  fps?: number;
  videoCodec?: string;
  audioCodec?: string;
  downloadUrl?: string; // Direct browser download URL if available
  requiresMuxing?: boolean; // If video & audio need server-side FFmpeg combining
  videoStreamUrl?: string;
  audioStreamUrl?: string;
  userAgent?: string;
  referer?: string;
}

export interface YouTubeChannelInfo {
  id: string;
  title: string;
  customUrl?: string;
  avatarUrl: string;
  bannerUrl?: string;
  subscriberCount?: string;
  videoCount?: number;
  viewCount?: string;
  description?: string;
  channelUrl: string;
}

export interface YouTubeVideoSnippet {
  id: string;
  title: string;
  thumbnail: string;
  duration?: string;
  views?: string;
  publishedAt?: string;
  url: string;
  channelTitle?: string;
}

export interface YouTubePlaylistInfo {
  id: string;
  title: string;
  thumbnail: string;
  videoCount: number;
  channelTitle: string;
  url: string;
  items?: YouTubeVideoSnippet[];
}

export interface UnifiedMediaDetails {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  author: string;
  authorUrl?: string;
  authorAvatar?: string;
  durationSeconds: number;
  uploadDate?: string;
  views?: number | string;
  likes?: number | string;
  commentsCount?: number | string;
  category?: string;
  platform: PlatformKey;
  platformName: string;
  sourceUrl: string;
  canDownload: boolean;
  isPlaylist?: boolean;
  playlistInfo?: YouTubePlaylistInfo;
  channelInfo?: YouTubeChannelInfo;
  channelVideos?: YouTubeVideoSnippet[];
  channelPlaylists?: YouTubePlaylistInfo[];
  relatedVideos?: YouTubeVideoSnippet[];
  qualities: VideoQualityOption[];
  statusNotice?: string;
  downloadPayload?: {
    streamType: "DIRECT" | "STREAMING_PROXY" | "STREAMING_MUX";
    videoUrl?: string;
    audioUrl?: string;
    targetFormat: string;
  };
}

export interface ExtractionProviderResult {
  success: boolean;
  media?: UnifiedMediaDetails;
  error?: string;
}
