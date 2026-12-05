# Platform API Integration & Credentials Guide

VideoFlow is architected so that all core features function seamlessly out-of-the-box without requiring external paid third-party API subscriptions. When you wish to enable account-authorized creator workflows or developer features for individual platforms, configure the credentials below in your `.env` or via the Admin Operations Center.

---

## 1. YouTube Data API v3 & OAuth 2.0
- **Purpose**: Channel management, creator video retrieval, high-resolution thumbnail generation.
- **Provider**: Google Cloud Console (https://console.cloud.google.com/)
- **Setup**:
  1. Create a project in Google Cloud Console.
  2. Enable the **YouTube Data API v3**.
  3. Create an **OAuth 2.0 Client ID** (Web application).
  4. Set authorized redirect URI to `https://your-domain.com/api/auth/callback/youtube`.
  5. Add credentials to `.env`:
     ```env
     YOUTUBE_CLIENT_ID="your_google_client_id"
     YOUTUBE_CLIENT_SECRET="your_google_client_secret"
     YOUTUBE_API_KEY="your_api_key_optional"
     ```

---

## 2. Meta (Instagram & Facebook) Graph API
- **Purpose**: Authorised media metrics, creator reel inspection.
- **Provider**: Meta for Developers (https://developers.facebook.com/)
- **Setup**:
  1. Register an App under Meta for Developers.
  2. Add the **Instagram Graph API** product.
  3. Configure OAuth Login with permissions: `instagram_basic`, `pages_show_list`.
  4. Add credentials to `.env`:
     ```env
     META_APP_ID="your_facebook_app_id"
     META_APP_SECRET="your_facebook_app_secret"
     ```

---

## 3. TikTok Display & Commercial API
- **Purpose**: Official creator embed access and showcase integration.
- **Provider**: TikTok for Developers (https://developers.tiktok.com/)
- **Setup**:
  1. Register as a TikTok Developer and create an App.
  2. Request the **Display API** or **Video Kit**.
  3. Add credentials to `.env`:
     ```env
     TIKTOK_CLIENT_KEY="your_tiktok_client_key"
     TIKTOK_CLIENT_SECRET="your_tiktok_client_secret"
     ```

---

## 4. X (Twitter) Developer API v2
- **Purpose**: Tweet metadata inspection, rich media syndication.
- **Provider**: X Developer Portal (https://developer.x.com/)
- **Setup**:
  1. Create an App in the Developer Portal.
  2. Generate an **App-Only Bearer Token**.
  3. Add credentials to `.env`:
     ```env
     TWITTER_BEARER_TOKEN="your_bearer_token"
     TWITTER_CLIENT_ID="your_client_id"
     TWITTER_CLIENT_SECRET="your_client_secret"
     ```

---

## 5. Vimeo Developer API
- **Purpose**: Showcase video progressive downloads and account integration.
- **Provider**: Vimeo Developer Portal (https://developer.vimeo.com/)
- **Setup**:
  1. Create an app on Vimeo Developer.
  2. Generate a Personal Access Token with scopes: `public`, `private`, `video_files`.
  3. Add credentials to `.env`:
     ```env
     VIMEO_CLIENT_ID="your_vimeo_client_id"
     VIMEO_CLIENT_SECRET="your_vimeo_client_secret"
     VIMEO_ACCESS_TOKEN="your_personal_access_token"
     ```

---

## 6. Reddit API
- **Purpose**: Rate-limit bypass for community media verification.
- **Provider**: Reddit Preferences (https://www.reddit.com/prefs/apps)
- **Setup**:
  1. Create an app (type: script).
  2. Add credentials to `.env`:
     ```env
     REDDIT_CLIENT_ID="your_reddit_client_id"
     REDDIT_CLIENT_SECRET="your_reddit_client_secret"
     ```
