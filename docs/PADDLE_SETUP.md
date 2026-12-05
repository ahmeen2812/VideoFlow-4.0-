# VideoFlow — Paddle Billing Setup Guide

This guide provides end-to-end instructions for configuring **Paddle Billing** with VideoFlow. Paddle acts as the Merchant of Record (MoR), handling global taxes, invoicing, compliance, and hosted checkout.

---

## 1. Paddle Account Registration

1. **Sign Up**: Go to [https://www.paddle.com/](https://www.paddle.com/) and register for a Paddle account.
2. **Access Sandbox**: For development and testing, register and sign in to the **Paddle Sandbox**: [https://sandbox-vendors.paddle.com/](https://sandbox-vendors.paddle.com/).
3. In production, use the live dashboard: [https://vendors.paddle.com/](https://vendors.paddle.com/).

---

## 2. API Credentials & Client-Side Tokens

In your Paddle Dashboard (Sandbox or Production):

### A. API Secret Key (Server-Side)
1. Navigate to **Developer Tools** &rarr; **Authentication**.
2. Click **Generate new API key**.
3. Name it `VideoFlow Backend Key`.
4. Grant read/write permissions for **Products**, **Prices**, **Transactions**, **Subscriptions**, and **Customers**.
5. Copy the generated key and paste into your `.env`:
   ```bash
   PADDLE_API_KEY="paddlev2_api_key_here..."
   ```

### B. Client-Side Token (Frontend Paddle.js)
1. On the same **Authentication** page, locate **Client-side tokens**.
2. Click **Generate client-side token**.
3. Name it `VideoFlow Frontend Token`.
4. Copy the token and paste into your `.env`:
   ```bash
   PADDLE_CLIENT_TOKEN="live_... or test_..."
   NEXT_PUBLIC_PADDLE_CLIENT_TOKEN="live_... or test_..."
   ```

### C. Environment Mode
Specify whether you are running against sandbox or live:
```bash
PADDLE_ENVIRONMENT="sandbox" # Set to "production" in live deployment
```

---

## 3. Product & Price Configuration

Create the subscription plans in the Paddle Dashboard (**Catalog** &rarr; **Products**):

### Plan 1: Pro Plan
1. Click **+ New Product**.
2. Name: `VideoFlow Pro`.
3. Description: `Higher limits, 4K UHD downloads, faster processing speeds.`
4. Click **Add Price**:
   - **Monthly Price**: \$12.00 USD / Monthly recurring billing.
     - Copy the Price ID (e.g., `pri_01h...`) &rarr; Set in `.env`:
       ```bash
       PADDLE_PRICE_PRO_MONTHLY="pri_01h..."
       ```
   - **Annual Price**: \$99.00 USD / Yearly recurring billing.
     - Copy the Price ID (e.g., `pri_01h...`) &rarr; Set in `.env`:
       ```bash
       PADDLE_PRICE_PRO_ANNUAL="pri_01h..."
       ```

### Plan 2: Studio Plan
1. Click **+ New Product**.
2. Name: `VideoFlow Studio`.
3. Description: `Unlimited jobs, 8K Ultra-HD, Batch playlist downloads, API access.`
4. Click **Add Price**:
   - **Monthly Price**: \$29.00 USD / Monthly recurring billing.
     - Copy the Price ID &rarr; Set in `.env`:
       ```bash
       PADDLE_PRICE_STUDIO_MONTHLY="pri_01h..."
       ```
   - **Annual Price**: \$249.00 USD / Yearly recurring billing.
     - Copy the Price ID &rarr; Set in `.env`:
       ```bash
       PADDLE_PRICE_STUDIO_ANNUAL="pri_01h..."
       ```

---

## 4. Webhook Configuration

VideoFlow automatically listens for real-time subscription and transaction updates via webhooks.

### A. Webhook Endpoint URL
- **Production URL**:
  ```
  https://videoflow.io/api/webhooks/paddle
  ```
- **Local Development URL**:
  Use [ngrok](https://ngrok.com/) to expose port 3000:
  ```bash
  ngrok http 3000
  ```
  Register: `https://<your-ngrok-subdomain>.ngrok-free.app/api/webhooks/paddle`

### B. Registering the Endpoint in Paddle
1. Go to **Developer Tools** &rarr; **Notifications** (or **Webhooks**).
2. Click **+ New Destination**.
3. Set **Destination URL** to:
   `https://videoflow.io/api/webhooks/paddle` (or your ngrok URL).
4. Description: `VideoFlow Production Webhook`.
5. Under **Events**, select the following subscribed event types:
   - `transaction.completed` &mdash; Fired upon successful one-time or recurring payment.
   - `subscription.created` &mdash; Fired when a customer subscribes to Pro or Studio.
   - `subscription.updated` &mdash; Fired upon plan upgrades, downgrades, or renewals.
   - `subscription.canceled` &mdash; Fired when a subscription is cancelled.
   - `transaction.payment_failed` &mdash; Fired if a recurring charge fails.
6. Click **Save destination**.
7. Copy the generated **Secret key** (starts with `pdl_ntfset_...` or similar).
8. Paste it into your `.env`:
   ```bash
   PADDLE_WEBHOOK_SECRET="pdl_ntfset_..."
   ```

---

## 5. Webhook Security & Verification

VideoFlow strictly enforces cryptographic signature checks on all incoming webhook requests.
- **Header**: `Paddle-Signature: ts=1671542400;h1=5d...`
- **Algorithm**: HMAC-SHA256 of `${ts}:${rawBody}` using `PADDLE_WEBHOOK_SECRET`.
- Any webhook with an invalid or expired timestamp is rejected immediately with a `400 Bad Request`.
- Handled events are recorded idempotently in the database to prevent duplicate credits.

---

## 6. Testing Checkout with Test Cards

In Sandbox mode (`PADDLE_ENVIRONMENT="sandbox"`), test overlay checkout using standard Paddle test card details:

| Card Type | Card Number | Expiry | CVC | Postal Code |
| :--- | :--- | :--- | :--- | :--- |
| **Visa (Success)** | `4242 4242 4242 4242` | Any future date | `123` | `10001` |
| **Mastercard (Success)** | `5555 5555 5555 4444` | Any future date | `123` | `10001` |
| **Card Declined** | `4000 0000 0000 0002` | Any future date | `123` | `10001` |

---

## 7. Verification Checklist

- [ ] `PADDLE_API_KEY` set in `.env`
- [ ] `PADDLE_CLIENT_TOKEN` set in `.env`
- [ ] `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` set in `.env`
- [ ] `PADDLE_WEBHOOK_SECRET` set in `.env`
- [ ] `PADDLE_PRICE_PRO_MONTHLY` and `PADDLE_PRICE_STUDIO_MONTHLY` set in `.env`
- [ ] Webhook URL registered at `/api/webhooks/paddle`
- [ ] Webhook test event sent from Paddle dashboard receives `HTTP 200 { "received": true }`
