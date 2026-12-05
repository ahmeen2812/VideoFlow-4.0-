# VideoFlow — Google OAuth & Identity Setup Guide

This guide provides step-by-step instructions for configuring **Google OAuth 2.0** and **Google Identity Services** with VideoFlow.

Official documentation:
- Google Identity Services: [https://developers.google.com/identity/gsi/web](https://developers.google.com/identity/gsi/web)
- Google OAuth 2.0 Web Server: [https://developers.google.com/identity/protocols/oauth2/web-server](https://developers.google.com/identity/protocols/oauth2/web-server)

---

## 1. Google Cloud Console Setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one:
   - Click the project dropdown at the top left &rarr; **New Project**.
   - Project Name: `VideoFlow` &rarr; Click **Create**.
3. Select your newly created project.

---

## 2. Configure OAuth Consent Screen

1. In the left navigation, go to **APIs & Services** &rarr; **OAuth consent screen**.
2. Select **External** user type &rarr; Click **Create**.
3. Fill in the **App Information**:
   - **App name**: `VideoFlow`
   - **User support email**: Your support or admin email (e.g., `support@videoflow.io` or your personal Gmail).
   - **App logo**: Optional during development; upload `public/icon.png` for production verification.
   - **Application home page**: `https://videoflow.io` (or `http://localhost:3000` for testing).
   - **Application privacy policy link**: `https://videoflow.io/privacy`
   - **Application terms of service link**: `https://videoflow.io/terms`
   - **Authorized domains**: Add `videoflow.io` (Note: Google does not allow `localhost` under authorized domains; that is set in redirect URIs).
   - **Developer contact information**: Your email address.
4. Click **Save and Continue**.
5. **Scopes**:
   - Click **Add or Remove Scopes**.
   - Select the following non-sensitive scopes:
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
     - `openid`
   - Click **Update** &rarr; **Save and Continue**.
6. **Test Users** (while in "Testing" publishing status):
   - Add your own Google email address and any test emails.
   - Click **Save and Continue** &rarr; **Back to Dashboard**.

---

## 3. Create OAuth 2.0 Credentials

1. In the left navigation, go to **APIs & Services** &rarr; **Credentials**.
2. Click **+ Create Credentials** &rarr; **OAuth client ID**.
3. **Application type**: Select **Web application**.
4. **Name**: `VideoFlow Web Client`.
5. **Authorized JavaScript origins**:
   - For local development:
     ```
     http://localhost:3000
     ```
   - For production:
     ```
     https://videoflow.io
     ```
6. **Authorized redirect URIs**:
   - For local development:
     ```
     http://localhost:3000/api/auth/google/callback
     ```
   - For production:
     ```
     https://videoflow.io/api/auth/google/callback
     ```
7. Click **Create**.
8. A modal will appear displaying your **Client ID** and **Client Secret**.

---

## 4. Configure Environment Variables

Copy your credentials into your `.env` (or `.env.local`):

```bash
# Google OAuth Credentials
GOOGLE_CLIENT_ID="your-client-id-here.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-client-secret-here"

# Public URL used to construct the callback URL dynamically
APP_URL="http://localhost:3000" # Change to "https://videoflow.io" in production
```

---

## 5. How Google Login Works in VideoFlow

```
[User clicks 'Continue with Google']
               │
               ▼
   [GET /api/auth/google]
   Generates secure random CSRF `state` cookie
   Redirects browser to Google Accounts OAuth 2.0
               │
               ▼
   [Google Consent Screen]
   User chooses account & grants openid/profile/email
               │
               ▼
   [GET /api/auth/google/callback?code=...&state=...]
   1. Validates CSRF `state` against cookie.
   2. Exchanges `code` for Google ID Token + Access Token.
   3. Cryptographically verifies Google ID Token.
   4. Upserts user in Database (finds by googleId or email).
   5. Generates session record & sets secure HttpOnly `vf_session_token` cookie.
   6. Redirects user to /dashboard.
```

---

## 6. Troubleshooting Common Issues

### Error: `redirect_uri_mismatch`
- **Cause**: The redirect URI sent by VideoFlow does not exactly match the Authorized Redirect URI in Google Cloud Console.
- **Fix**: Check `APP_URL` in `.env`. Ensure that `http://localhost:3000/api/auth/google/callback` (or your production URL) is listed under **Authorized redirect URIs** in Google Cloud Console, down to the exact scheme (`http` vs `https`) and port.

### Error: `Access blocked: App has not completed the Google verification process`
- **Cause**: While the Google Cloud app is in "Testing" status, only users listed in the **Test Users** tab can log in.
- **Fix**: Add the testing Google account under **OAuth consent screen** &rarr; **Test users**, or publish the app to production.

### Error: `invalid_client`
- **Cause**: Invalid `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` in `.env`.
- **Fix**: Re-copy the client credentials from the Credentials tab.
