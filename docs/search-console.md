# Google Search Console & Bing Webmaster Tools Setup Guide

This guide details the exact steps to configure, verify, submit, and monitor VideoFlow with Google Search Console and Bing Webmaster Tools.

---

## 1. Google Search Console Configuration

### Step 1: Create a Search Console Property
1. Navigate to [Google Search Console](https://search.google.com/search-console).
2. Choose **Domain** property type (recommended) for full coverage across all subdomains and protocols (`https://videoflow.io`, `https://www.videoflow.io`, `http`), or choose **URL prefix** (`https://videoflow.io`).
3. Enter your domain name and click **Continue**.

### Step 2: Verify Domain Ownership
VideoFlow supports two primary verification methods:

#### Method A: DNS TXT Record (Domain Property - Recommended)
1. Copy the TXT record value provided by Google (e.g., `google-site-verification=AbCdEfGhIjKlMnOpQrStUvWxYz`).
2. Log into your DNS provider (Cloudflare, Namecheap, Route 53, GoDaddy).
3. Add a TXT record:
   - **Type**: `TXT`
   - **Name / Host**: `@` (or leave empty)
   - **Content / Value**: `google-site-verification=...`
   - **TTL**: Auto / 300 seconds
4. Click **Verify** in Google Search Console.

#### Method B: Meta Tag Verification (URL Prefix Property)
1. Copy only the verification token string (without the `<meta>` tags).
2. Add it to your `.env` or production environment configuration:
   ```env
   GOOGLE_SITE_VERIFICATION="your_token_here"
   ```
3. VideoFlow automatically injects the verification tag into the HTML `<head>` on all pages:
   ```html
   <meta name="google-site-verification" content="your_token_here" />
   ```
4. Re-deploy or restart the application and click **Verify** in Search Console.

---

### Step 3: Submit `sitemap.xml`
1. In Search Console, select your property from the top-left dropdown.
2. In the left navigation, click **Sitemaps** (under Indexing).
3. Under **Add a new sitemap**, type:
   ```
   sitemap.xml
   ```
4. Click **Submit**. Google will queue the sitemap. Status will change from *Pending* to *Success*.

---

### Step 4: URL Inspection & Requesting Indexing
1. Use the top search bar: **"Inspect any URL in 'https://videoflow.io'"**.
2. Enter key landing page URLs, for example:
   - `https://videoflow.io/`
   - `https://videoflow.io/youtube-downloader`
   - `https://videoflow.io/instagram-reels-downloader`
   - `https://videoflow.io/tiktok-downloader`
3. Click **Test Live URL** to confirm that Googlebot can render the page without blockers.
4. Click **Request Indexing**.

---

### Step 5: Monitoring Indexing, Crawl Errors & Queries
- **Pages Report**: Located under Indexing → Pages. Shows *Indexed* vs *Not indexed* reasons (e.g. Redirect, Excluded by 'noindex' tag). VideoFlow properly configures `noindex` for private routes (`/admin`, `/dashboard`, `/api/`, `/login`, `/register`).
- **Performance Report**: Shows total clicks, total impressions, average CTR, and average position for search queries like `"youtube video downloader"`, `"reddit video download with audio"`.
- **Core Web Vitals**: Located under Experience → Core Web Vitals. Monitors Largest Contentful Paint (LCP ≤ 2.5s), Interaction to Next Paint (INP ≤ 200ms), and Cumulative Layout Shift (CLS ≤ 0.1).

---

## 2. Bing Webmaster Tools Configuration

1. Navigate to [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Sign in and choose **Import from Google Search Console** (fastest) or **Add your site manually**.
3. For meta tag verification, set the token in `.env`:
   ```env
   BING_SITE_VERIFICATION="your_bing_auth_code"
   ```
4. Submit your sitemap under **Sitemaps** → `https://videoflow.io/sitemap.xml`.
5. Enable **IndexNow** for instant URL submission when new platform pages are added.
