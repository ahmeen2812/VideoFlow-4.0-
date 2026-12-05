import { PlatformLandingPageProps } from "@/components/seo/PlatformLandingPage";
import { siteConfig } from "@/lib/config/site";

export interface PageSeoConfig {
  slug: string;
  meta: {
    title: string;
    description: string;
    keywords: string[];
    canonical: string;
  };
  props: PlatformLandingPageProps;
}

const COMMON_RELATED = [
  { name: "YouTube Downloader", href: "/youtube-downloader", slug: "youtube" },
  { name: "Instagram Reels", href: "/instagram-reels-downloader", slug: "instagram" },
  { name: "TikTok Downloader", href: "/tiktok-downloader", slug: "tiktok" },
  { name: "Facebook Video", href: "/facebook-video-downloader", slug: "facebook" },
  { name: "X (Twitter) Video", href: "/x-video-downloader", slug: "twitter" },
  { name: "Reddit Video", href: "/reddit-video-downloader", slug: "reddit" },
  { name: "Pinterest Video", href: "/pinterest-video-downloader", slug: "pinterest" },
  { name: "Vimeo Downloader", href: "/vimeo-downloader", slug: "vimeo" },
  { name: "Dailymotion", href: "/dailymotion-downloader", slug: "dailymotion" },
];

export const LANDING_PAGES: Record<string, PageSeoConfig> = {
  "youtube-downloader": {
    slug: "youtube-downloader",
    meta: {
      title: "YouTube Video Downloader — Fast 4K, 1080p & MP3 Downloads",
      description:
        "Download YouTube videos in crisp 4K, 1440p, 1080p Full HD or extract high-bitrate MP3 audio. Free, zero server retention, powered by Brivia Solutions.",
      keywords: [
        "youtube video downloader",
        "download youtube video 4k",
        "youtube to mp4 1080p",
        "youtube to mp3 converter",
        "online youtube downloader",
      ],
      canonical: `${siteConfig.app.url}/youtube-downloader`,
    },
    props: {
      platformName: "YouTube",
      platformKey: "youtube",
      pageTitle: "YouTube Video Downloader",
      badgeText: "YouTube Full HD & 4K Engine",
      h1Title: "Free YouTube Video Downloader in 4K, 1080p & MP3",
      metaDescription:
        "Paste any public YouTube video link to inspect available qualities and download the actual video directly to your PC, Mac, iPhone, or Android.",
      inputPlaceholder: "Paste YouTube link (e.g. https://www.youtube.com/watch?v=...)",
      exampleUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      maxQuality: "4K (2160p 60fps)",
      audioExtraction: true,
      supportedFormats: ["MP4 (H.264/AAC)", "WebM (VP9)", "MP3 (320kbps)"],
      steps: [
        {
          step: 1,
          title: "Copy YouTube Link",
          description: "Open YouTube in your browser or mobile app, tap Share, and select 'Copy Link'.",
        },
        {
          step: 2,
          title: "Paste URL into VideoFlow",
          description: "Paste the URL into the input field above. VideoFlow detects the platform instantly.",
        },
        {
          step: 3,
          title: "Choose Quality Option",
          description: "Select 4K, 1440p, 1080p, 720p, or MP3 audio from the detected media streams.",
        },
        {
          step: 4,
          title: "Download to Storage",
          description: "Click Download. The video streams directly through your browser's native download manager.",
        },
      ],
      features: [
        { title: "Adaptive Stream Muxing", description: "Merges separate DASH video and audio tracks in-memory with zero disk lag." },
        { title: "Channel Intelligence", description: "Displays channel subscriber count, verified badge, and recent uploads." },
        { title: "Zero Ads or Popups", description: "Clean monochromatic interface without disruptive deceptive ads." },
        { title: "Resumable Downloads", description: "Supports HTTP Range requests for seamless pausing and resumption." },
      ],
      restrictions: [
        "Private, unlisted, or age-restricted videos requiring Google login cannot be bypassed.",
        "Paid YouTube Premium movies or copyrighted rentals are strictly excluded.",
        "Users are solely responsible for respecting content creator copyright permissions.",
      ],
      faqs: [
        {
          question: "Can I download 1080p and 4K YouTube videos with audio?",
          answer:
            "Yes! YouTube serves 1080p and 4K as separate video and audio streams. VideoFlow transmuxes them in-memory using FFmpeg so your browser receives a complete MP4 with full audio.",
        },
        {
          question: "Is there any software or browser extension to install?",
          answer: "No. VideoFlow runs entirely online in your web browser. Nothing needs to be installed on your device.",
        },
        {
          question: "Are YouTube video downloads stored on your servers?",
          answer:
            "Never. All downloads stream in real-time straight to your browser. No video files are permanently saved to our servers.",
        },
      ],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "youtube"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "YouTube Downloader", url: "/youtube-downloader" },
      ],
    },
  },

  "youtube-shorts-downloader": {
    slug: "youtube-shorts-downloader",
    meta: {
      title: "YouTube Shorts Downloader — HD Vertical Video Downloads",
      description:
        "Download YouTube Shorts videos in high definition MP4 without quality loss. Free, instant, and mobile friendly.",
      keywords: ["youtube shorts downloader", "download youtube shorts", "shorts to mp4", "save youtube shorts"],
      canonical: `${siteConfig.app.url}/youtube-shorts-downloader`,
    },
    props: {
      platformName: "YouTube Shorts",
      platformKey: "youtube",
      pageTitle: "YouTube Shorts Downloader",
      badgeText: "YouTube Shorts Vertical HD",
      h1Title: "Download YouTube Shorts in Full 1080p HD",
      metaDescription:
        "Easily download short vertical videos from YouTube. Copy any YouTube Shorts link and save the original MP4 video to your camera roll or desktop.",
      inputPlaceholder: "Paste YouTube Shorts URL (e.g. https://www.youtube.com/shorts/...)",
      exampleUrl: "https://www.youtube.com/shorts/360pShortsID",
      maxQuality: "1080p Full HD",
      audioExtraction: true,
      supportedFormats: ["MP4 (H.264)", "MP3 Audio"],
      steps: [
        { step: 1, title: "Copy Shorts Link", description: "Tap the Share button on the YouTube Short and click 'Copy Link'." },
        { step: 2, title: "Paste into VideoFlow", description: "Paste the URL into the search box. The Shorts media is analyzed." },
        { step: 3, title: "Select Format", description: "Choose 1080p HD MP4 or extract the sound track as MP3." },
        { step: 4, title: "Instant Save", description: "The vertical video saves immediately to your phone or computer." },
      ],
      features: [
        { title: "Direct Mobile Save", description: "Compatible with iOS Safari and Android Chrome native downloads." },
        { title: "Audio Extraction", description: "Extract the background audio or trending sound as high-bitrate MP3." },
        { title: "Original 9:16 Aspect Ratio", description: "Preserves the original vertical aspect ratio without letterboxing." },
      ],
      restrictions: [
        "Private Shorts or geo-restricted content cannot be retrieved.",
        "Respect the original creator's copyright when sharing downloaded content.",
      ],
      faqs: [
        {
          question: "Can I save YouTube Shorts directly to my iPhone?",
          answer:
            "Yes! On iOS Safari, click Download and confirm. The file will be available in your Files app and can be saved to your Camera Roll.",
        },
        {
          question: "Does this remove watermarks?",
          answer: "YouTube Shorts do not embed hardcoded video watermarks like TikTok, so you receive clean original quality.",
        },
      ],
      relatedPlatforms: COMMON_RELATED,
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "YouTube Shorts Downloader", url: "/youtube-shorts-downloader" },
      ],
    },
  },

  "instagram-downloader": {
    slug: "instagram-downloader",
    meta: {
      title: "Instagram Video Downloader — Save Reels, Posts & Stories",
      description:
        "Download public Instagram videos, reels, and carousel clips in original 1080p resolution. Fast, free, and secure.",
      keywords: ["instagram video downloader", "download instagram videos", "instagram to mp4", "ig video save"],
      canonical: `${siteConfig.app.url}/instagram-downloader`,
    },
    props: {
      platformName: "Instagram",
      platformKey: "instagram",
      pageTitle: "Instagram Video Downloader",
      badgeText: "Instagram Media Engine",
      h1Title: "Download Instagram Videos & Reels in 1080p HD",
      metaDescription:
        "Save public Instagram videos, reels, and video posts directly to your phone or computer in original crystal-clear quality.",
      inputPlaceholder: "Paste Instagram URL (e.g. https://www.instagram.com/reel/...)",
      exampleUrl: "https://www.instagram.com/reel/C1234567890/",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4 Progressive"],
      steps: [
        { step: 1, title: "Copy Post Link", description: "Open Instagram, tap the three dots or paper plane on the post, and copy link." },
        { step: 2, title: "Paste into VideoFlow", description: "Paste the Instagram link into VideoFlow to inspect the media source." },
        { step: 3, title: "Choose Resolution", description: "Select HD 1080p or standard definition MP4." },
        { step: 4, title: "Save Video", description: "Download starts immediately to your device's downloads folder." },
      ],
      features: [
        { title: "Full Audio Track", description: "Preserves the original reel music and sound effects." },
        { title: "No Login Needed", description: "Download public content without sharing your Instagram account credentials." },
        { title: "Multi-Platform Support", description: "Works on Windows, macOS, Android, and iOS." },
      ],
      restrictions: [
        "Private accounts cannot be accessed without owner authorization.",
        "Expired temporary 24-hour stories that have disappeared cannot be retrieved.",
      ],
      faqs: [
        {
          question: "Can I download videos from private Instagram accounts?",
          answer:
            "No. VideoFlow strictly respects Instagram's privacy protections. Only public posts and reels can be inspected and downloaded.",
        },
        {
          question: "Do I need to log into my Instagram account?",
          answer: "No. You never need to enter your Instagram login or password.",
        },
      ],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "instagram"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Instagram Downloader", url: "/instagram-downloader" },
      ],
    },
  },

  "instagram-reels-downloader": {
    slug: "instagram-reels-downloader",
    meta: {
      title: "Instagram Reels Downloader — Download IG Reels in HD",
      description:
        "Download Instagram Reels with audio in original 1080p resolution. Free online IG Reels video saver by Brivia Solutions.",
      keywords: ["instagram reels downloader", "download ig reels", "instagram reel to mp4", "save reels video"],
      canonical: `${siteConfig.app.url}/instagram-reels-downloader`,
    },
    props: {
      platformName: "Instagram Reels",
      platformKey: "instagram",
      pageTitle: "Instagram Reels Downloader",
      badgeText: "IG Reels HD Downloader",
      h1Title: "Download Instagram Reels with Audio in Full HD",
      metaDescription:
        "Save public Instagram Reels with crystal-clear audio to your smartphone or PC. Simply paste the Reel URL.",
      inputPlaceholder: "Paste Instagram Reel link (https://www.instagram.com/reel/...)",
      exampleUrl: "https://www.instagram.com/reel/C1234567890/",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4 (H.264/AAC)"],
      steps: [
        { step: 1, title: "Copy Reel URL", description: "On the Instagram Reel, tap the Share icon and click 'Copy Link'." },
        { step: 2, title: "Paste URL", description: "Paste the link into VideoFlow. The Reel stream is extracted." },
        { step: 3, title: "Select Quality", description: "Choose 1080p or 720p HD." },
        { step: 4, title: "Direct Download", description: "Save the MP4 directly to your camera roll or hard drive." },
      ],
      features: [
        { title: "Original Audio", description: "Preserves the complete original reel sound without desync." },
        { title: "Direct Browser Delivery", description: "No redirects or pop-under advertising." },
      ],
      restrictions: [
        "Private accounts and disappearing direct message videos cannot be downloaded.",
      ],
      faqs: [
        {
          question: "Why does the download say 'Video Unavailable'?",
          answer:
            "If the Reel is from a private account or has been deleted by the author, VideoFlow cannot access the underlying media.",
        },
      ],
      relatedPlatforms: COMMON_RELATED,
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Instagram Reels Downloader", url: "/instagram-reels-downloader" },
      ],
    },
  },

  "tiktok-downloader": {
    slug: "tiktok-downloader",
    meta: {
      title: "TikTok Video Downloader — Clean HD MP4 Downloads",
      description:
        "Download TikTok videos in original HD quality. Save viral TikTok clips and audio fast and free.",
      keywords: ["tiktok video downloader", "download tiktok videos", "tiktok to mp4", "tiktok sound download"],
      canonical: `${siteConfig.app.url}/tiktok-downloader`,
    },
    props: {
      platformName: "TikTok",
      platformKey: "tiktok",
      pageTitle: "TikTok Video Downloader",
      badgeText: "TikTok HD Media Engine",
      h1Title: "Download TikTok Videos in Original HD Quality",
      metaDescription:
        "Fast and free TikTok video downloader. Copy any TikTok video or sound link, inspect stream details, and download to any device.",
      inputPlaceholder: "Paste TikTok link (e.g. https://www.tiktok.com/@user/video/...)",
      exampleUrl: "https://www.tiktok.com/@creator/video/71234567890",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4", "MP3 Sound"],
      steps: [
        { step: 1, title: "Copy TikTok Link", description: "Open TikTok, tap the Share arrow on the video, and tap 'Copy Link'." },
        { step: 2, title: "Paste into VideoFlow", description: "Paste the link into VideoFlow. We resolve the official media stream." },
        { step: 3, title: "Choose Format", description: "Select HD MP4 video or extract the audio track as MP3." },
        { step: 4, title: "Save Locally", description: "Your browser saves the clean video directly." },
      ],
      features: [
        { title: "Sound Extraction", description: "Download the original TikTok sound or song as MP3." },
        { title: "Works on Mobile & PC", description: "Fully responsive on iOS, Android, macOS, and Windows." },
      ],
      restrictions: [
        "Private TikTok videos and regionally restricted clips cannot be downloaded.",
      ],
      faqs: [
        {
          question: "Can I extract only the audio/sound from a TikTok?",
          answer: "Yes, select the MP3 audio format option to download just the sound file.",
        },
      ],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "tiktok"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "TikTok Downloader", url: "/tiktok-downloader" },
      ],
    },
  },

  "facebook-video-downloader": {
    slug: "facebook-video-downloader",
    meta: {
      title: "Facebook Video Downloader — Download FB Videos in HD",
      description:
        "Download public Facebook videos and reels in high definition 1080p or 720p MP4. Free and safe.",
      keywords: ["facebook video downloader", "download facebook video", "fb video download", "facebook reels download"],
      canonical: `${siteConfig.app.url}/facebook-video-downloader`,
    },
    props: {
      platformName: "Facebook",
      platformKey: "facebook",
      pageTitle: "Facebook Video Downloader",
      badgeText: "Facebook Video & Reels Engine",
      h1Title: "Download Facebook Videos in 1080p & 720p HD",
      metaDescription:
        "Save public Facebook videos, live streams, and reels directly to your computer or phone with verified audio.",
      inputPlaceholder: "Paste Facebook video URL (e.g. https://www.facebook.com/.../videos/...)",
      exampleUrl: "https://www.facebook.com/watch/?v=123456789",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4 (HD/SD)"],
      steps: [
        { step: 1, title: "Copy Video Link", description: "Click Share on the Facebook post and select 'Copy link'." },
        { step: 2, title: "Paste URL", description: "Paste the URL into VideoFlow to inspect available HD and SD streams." },
        { step: 3, title: "Select Quality", description: "Choose 1080p HD or 720p." },
        { step: 4, title: "Download", description: "The video downloads to your local storage." },
      ],
      features: [
        { title: "HD & SD Formats", description: "Select higher bitrate HD or lightweight SD." },
        { title: "Public Group & Page Support", description: "Download videos from public pages and open groups." },
      ],
      restrictions: [
        "Private group videos and closed profile posts cannot be accessed.",
      ],
      faqs: [
        {
          question: "Can I download videos from private Facebook groups?",
          answer: "No. VideoFlow only downloads publicly accessible Facebook media.",
        },
      ],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "facebook"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Facebook Downloader", url: "/facebook-video-downloader" },
      ],
    },
  },

  "facebook-reels-downloader": {
    slug: "facebook-reels-downloader",
    meta: {
      title: "Facebook Reels Downloader — Download FB Reels in HD",
      description: "Download Facebook Reels in crisp 1080p HD MP4 format. Free online video saver.",
      keywords: ["facebook reels downloader", "download fb reels", "facebook short videos", "fb reels mp4"],
      canonical: `${siteConfig.app.url}/facebook-reels-downloader`,
    },
    props: {
      platformName: "Facebook Reels",
      platformKey: "facebook",
      pageTitle: "Facebook Reels Downloader",
      badgeText: "FB Reels HD Downloader",
      h1Title: "Download Facebook Reels in High Definition",
      metaDescription: "Download public Facebook Reels directly to your mobile device or desktop.",
      inputPlaceholder: "Paste Facebook Reel URL (https://www.facebook.com/reel/...)",
      exampleUrl: "https://www.facebook.com/reel/123456789",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4"],
      steps: [
        { step: 1, title: "Copy Reel Link", description: "Tap Share on the FB Reel and choose 'Copy link'." },
        { step: 2, title: "Paste Link", description: "Paste the link into the hero input." },
        { step: 3, title: "Choose Resolution", description: "Select HD 1080p." },
        { step: 4, title: "Save File", description: "Download starts immediately." },
      ],
      features: [
        { title: "Fast Streaming", description: "Direct streaming delivery without waiting in long server queues." },
      ],
      restrictions: ["Private reels cannot be accessed."],
      faqs: [{ question: "Is this free?", answer: "Yes, VideoFlow is 100% free for individual downloads." }],
      relatedPlatforms: COMMON_RELATED,
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Facebook Reels Downloader", url: "/facebook-reels-downloader" },
      ],
    },
  },

  "x-video-downloader": {
    slug: "x-video-downloader",
    meta: {
      title: "X (Twitter) Video Downloader — Download X Videos & GIFs in HD",
      description: "Download videos and GIFs from X (Twitter) in 1080p, 720p, or 480p MP4. Free and instant.",
      keywords: ["x video downloader", "twitter video downloader", "download x videos", "x to mp4"],
      canonical: `${siteConfig.app.url}/x-video-downloader`,
    },
    props: {
      platformName: "X (Twitter)",
      platformKey: "twitter",
      pageTitle: "X (Twitter) Video Downloader",
      badgeText: "X Media Engine",
      h1Title: "Download X (Twitter) Videos and GIFs in HD",
      metaDescription: "Save public videos, broadcast clips, and animated GIFs from X (Twitter) directly to your device.",
      inputPlaceholder: "Paste X (Twitter) post link (https://x.com/.../status/...)",
      exampleUrl: "https://x.com/user/status/1234567890",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4"],
      steps: [
        { step: 1, title: "Copy Tweet Link", description: "Tap the Share icon on the post on X and select 'Copy link'." },
        { step: 2, title: "Paste Link", description: "Paste the URL into VideoFlow." },
        { step: 3, title: "Select Quality", description: "Choose from 1080p, 720p, or 480p MP4." },
        { step: 4, title: "Save Locally", description: "The video downloads to your device." },
      ],
      features: [
        { title: "GIF Conversion", description: "Downloads animated GIFs as lightweight MP4 video files." },
        { title: "Multiple Bitrates", description: "Provides multiple quality options to match your bandwidth." },
      ],
      restrictions: ["Protected accounts cannot be accessed."],
      faqs: [{ question: "Can I download GIFs?", answer: "Yes, GIFs on X are delivered as MP4 video files." }],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "twitter"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "X Downloader", url: "/x-video-downloader" },
      ],
    },
  },

  "twitter-video-downloader": {
    slug: "twitter-video-downloader",
    meta: {
      title: "Twitter Video Downloader — Fast MP4 Video Downloads",
      description: "Save Twitter videos in high quality MP4 format. Free online Twitter media downloader.",
      keywords: ["twitter video downloader", "save twitter video", "download twitter gif"],
      canonical: `${siteConfig.app.url}/twitter-video-downloader`,
    },
    props: {
      platformName: "Twitter",
      platformKey: "twitter",
      pageTitle: "Twitter Video Downloader",
      badgeText: "Twitter Media Saver",
      h1Title: "Download Twitter Videos in Original Quality",
      metaDescription: "Easily download videos from Twitter posts to your smartphone or desktop.",
      inputPlaceholder: "Paste Twitter link (https://twitter.com/.../status/...)",
      exampleUrl: "https://twitter.com/user/status/1234567890",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4"],
      steps: [
        { step: 1, title: "Copy Link", description: "Copy the Twitter post URL." },
        { step: 2, title: "Paste URL", description: "Paste into the input field." },
        { step: 3, title: "Select HD", description: "Pick your preferred resolution." },
        { step: 4, title: "Download", description: "Save directly to your computer." },
      ],
      features: [{ title: "Clean MP4", description: "Universal compatibility with all media players." }],
      restrictions: ["Protected tweets are not accessible."],
      faqs: [{ question: "Is Twitter supported?", answer: "Yes, both twitter.com and x.com URLs are supported." }],
      relatedPlatforms: COMMON_RELATED,
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Twitter Downloader", url: "/twitter-video-downloader" },
      ],
    },
  },

  "reddit-video-downloader": {
    slug: "reddit-video-downloader",
    meta: {
      title: "Reddit Video Downloader with Audio — Fast MP4 Downloads",
      description: "Download Reddit videos with sound merged in 1080p HD. Never lose audio on Reddit video downloads again.",
      keywords: ["reddit video downloader", "download reddit video with audio", "reddit to mp4", "v.redd.it downloader"],
      canonical: `${siteConfig.app.url}/reddit-video-downloader`,
    },
    props: {
      platformName: "Reddit",
      platformKey: "reddit",
      pageTitle: "Reddit Video Downloader",
      badgeText: "Reddit Audio-Merged Engine",
      h1Title: "Download Reddit Videos with Sound in Full HD",
      metaDescription:
        "Reddit hosts video and audio separately. VideoFlow automatically merges video and audio tracks in-memory so you always get full sound.",
      inputPlaceholder: "Paste Reddit post link (https://www.reddit.com/r/.../comments/...)",
      exampleUrl: "https://www.reddit.com/r/videos/comments/abcde/cool_video/",
      maxQuality: "1080p Full HD",
      audioExtraction: true,
      supportedFormats: ["MP4 (Audio Merged)"],
      steps: [
        { step: 1, title: "Copy Reddit Link", description: "Click Share on the Reddit post and copy the link." },
        { step: 2, title: "Paste into VideoFlow", description: "Paste the URL. VideoFlow locates the DASH video and audio tracks." },
        { step: 3, title: "Automatic Merge", description: "VideoFlow transmuxes video and sound into a single complete MP4." },
        { step: 4, title: "Save with Audio", description: "Download to your device with crystal clear synchronized sound." },
      ],
      features: [
        { title: "Audio Sync Guarantee", description: "Always delivers Reddit videos with working audio." },
        { title: "Direct Reddit Link Support", description: "Supports both reddit.com and v.redd.it URLs." },
      ],
      restrictions: ["Quarantined or deleted Reddit posts cannot be extracted."],
      faqs: [
        {
          question: "Why do Reddit videos usually download without sound elsewhere?",
          answer:
            "Reddit uses DASH streaming, which stores audio and video in separate files. VideoFlow uses server-side in-memory transmuxing to merge them into one file with full sound.",
        },
      ],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "reddit"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Reddit Downloader", url: "/reddit-video-downloader" },
      ],
    },
  },

  "pinterest-video-downloader": {
    slug: "pinterest-video-downloader",
    meta: {
      title: "Pinterest Video Downloader — Save Pinterest Videos in HD",
      description: "Download Pinterest videos, ideas, and story pins in 720p/1080p MP4. Free and instant.",
      keywords: ["pinterest video downloader", "download pinterest videos", "save pinterest pin video", "pinterest to mp4"],
      canonical: `${siteConfig.app.url}/pinterest-video-downloader`,
    },
    props: {
      platformName: "Pinterest",
      platformKey: "pinterest",
      pageTitle: "Pinterest Video Downloader",
      badgeText: "Pinterest Video Saver",
      h1Title: "Download Pinterest Videos in Original MP4",
      metaDescription: "Save public Pinterest video pins and idea clips directly to your phone or PC in crisp quality.",
      inputPlaceholder: "Paste Pinterest link (https://www.pinterest.com/pin/... or https://pin.it/...)",
      exampleUrl: "https://www.pinterest.com/pin/123456789/",
      maxQuality: "1080p HD",
      audioExtraction: true,
      supportedFormats: ["MP4 Progressive"],
      steps: [
        { step: 1, title: "Copy Pin Link", description: "On the Pinterest pin, tap the share icon and select 'Copy link'." },
        { step: 2, title: "Paste URL", description: "Paste into VideoFlow to inspect the progressive video stream." },
        { step: 3, title: "Select Quality", description: "Choose 1080p or 720p HD." },
        { step: 4, title: "Download", description: "Save directly to your camera roll or downloads directory." },
      ],
      features: [
        { title: "Short Link Support", description: "Fully supports short pin.it links as well as full pinterest.com URLs." },
      ],
      restrictions: ["Secret boards and private pins cannot be accessed."],
      faqs: [{ question: "Do pin.it short links work?", answer: "Yes, VideoFlow automatically follows pin.it redirects." }],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "pinterest"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Pinterest Downloader", url: "/pinterest-video-downloader" },
      ],
    },
  },

  "vimeo-downloader": {
    slug: "vimeo-downloader",
    meta: {
      title: "Vimeo Video Downloader — Download Vimeo in 4K & 1080p",
      description: "Download public Vimeo videos in 4K, 1080p, 720p, or 540p MP4. Fast, high-bitrate video downloader.",
      keywords: ["vimeo video downloader", "download vimeo videos", "vimeo 4k download", "vimeo to mp4"],
      canonical: `${siteConfig.app.url}/vimeo-downloader`,
    },
    props: {
      platformName: "Vimeo",
      platformKey: "vimeo",
      pageTitle: "Vimeo Video Downloader",
      badgeText: "Vimeo High-Bitrate Engine",
      h1Title: "Download Vimeo Videos in 4K & Full HD",
      metaDescription: "Save creative, cinematic, and showcase Vimeo videos in pristine original quality.",
      inputPlaceholder: "Paste Vimeo URL (https://vimeo.com/...)",
      exampleUrl: "https://vimeo.com/76979871",
      maxQuality: "4K (2160p)",
      audioExtraction: true,
      supportedFormats: ["MP4 (2160p, 1080p, 720p)"],
      steps: [
        { step: 1, title: "Copy Vimeo URL", description: "Copy the link from your browser or Vimeo player." },
        { step: 2, title: "Paste Link", description: "Paste the URL into VideoFlow." },
        { step: 3, title: "Pick Resolution", description: "Select from 4K, 1080p, or 720p." },
        { step: 4, title: "Save Video", description: "The video downloads directly to your device." },
      ],
      features: [
        { title: "Cinematic High Bitrate", description: "Accesses highest quality progressive streams provided by Vimeo." },
      ],
      restrictions: ["Password-protected and domain-restricted Vimeo videos cannot be bypassed."],
      faqs: [{ question: "Can I download password-protected videos?", answer: "No, password-protected videos are restricted." }],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "vimeo"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Vimeo Downloader", url: "/vimeo-downloader" },
      ],
    },
  },

  "dailymotion-downloader": {
    slug: "dailymotion-downloader",
    meta: {
      title: "Dailymotion Video Downloader — 1080p & 720p HD Downloads",
      description: "Download Dailymotion videos in 1080p and 720p HD. Free, online, and instant.",
      keywords: ["dailymotion video downloader", "download dailymotion video", "dailymotion to mp4"],
      canonical: `${siteConfig.app.url}/dailymotion-downloader`,
    },
    props: {
      platformName: "Dailymotion",
      platformKey: "dailymotion",
      pageTitle: "Dailymotion Video Downloader",
      badgeText: "Dailymotion HD Downloader",
      h1Title: "Download Dailymotion Videos in Full HD",
      metaDescription: "Save public Dailymotion videos directly to your PC, Mac, or mobile device.",
      inputPlaceholder: "Paste Dailymotion link (https://www.dailymotion.com/video/...)",
      exampleUrl: "https://www.dailymotion.com/video/x8abcdef",
      maxQuality: "1080p Full HD",
      audioExtraction: true,
      supportedFormats: ["MP4 (1080p, 720p, 480p)"],
      steps: [
        { step: 1, title: "Copy Link", description: "Copy the Dailymotion video link." },
        { step: 2, title: "Paste into VideoFlow", description: "Paste into the input field." },
        { step: 3, title: "Select Quality", description: "Choose 1080p or 720p." },
        { step: 4, title: "Download", description: "Save the MP4 to your device." },
      ],
      features: [{ title: "dai.ly Short Link Support", description: "Supports both official web and mobile short links." }],
      restrictions: ["Geo-blocked videos cannot be accessed."],
      faqs: [{ question: "Is Dailymotion free to download?", answer: "Yes, free with zero software installation." }],
      relatedPlatforms: COMMON_RELATED.filter((p) => p.slug !== "dailymotion"),
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Platforms", url: "/#platforms" },
        { name: "Dailymotion Downloader", url: "/dailymotion-downloader" },
      ],
    },
  },
};
