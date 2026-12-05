# VideoFlow 4.0 — Production Deployment & Operations Guide

This guide outlines the production deployment architecture for VideoFlow 4.0, including Linux VPS provisioning, Docker Compose, Nginx reverse proxy, SSL, Redis background workers, and production credentials checklist.

---

## 1. System Architecture & Prerequisites

- **Server**: Ubuntu 22.04 LTS or Debian 12 VPS (Minimum 2 vCPU, 4GB RAM, 40GB SSD).
- **Runtimes**:
  - Node.js v20.x or v22.x LTS
  - Python 3.10+ with `yt-dlp` (`pip install -U yt-dlp`)
  - FFmpeg & FFprobe (system binary or bundled)
  - PostgreSQL 16+ (Production database)
  - Redis 7+ (Queue and job state tracking)
  - Nginx (Reverse proxy and SSL termination)

---

## 2. Production Environment Checklist (`.env`)

In production, ensure `.env` contains secure values:

```env
# 1. URLs & Branding
APP_NAME="VideoFlow"
APP_URL="https://videoflow.io"
NEXT_PUBLIC_APP_URL="https://videoflow.io"
NODE_ENV="production"

COMPANY_NAME="Brivia Solutions"
COMPANY_URL="https://briviasols.com"
FOUNDER_NAME="Ahmed Toqeer Raan"
FOUNDER_ROLE="CEO & Co-Founder"

# 2. Database & Cache
DATABASE_URL="postgresql://videoflow_user:SecurePassword123!@localhost:5432/videoflow?schema=public"
REDIS_URL="redis://localhost:6379"

# 3. Security Secrets (Generate using openssl rand -hex 32)
SESSION_SECRET="64_character_random_hex_string"
ENCRYPTION_KEY="64_character_random_hex_string"

# 4. Search Console & Bing Verification
GOOGLE_SITE_VERIFICATION="your_google_token"
BING_SITE_VERIFICATION="your_bing_token"

# 5. Authentication
GOOGLE_CLIENT_ID="your_google_client_id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
EMAIL_PROVIDER="resend" # or smtp
EMAIL_API_KEY="re_..."
EMAIL_FROM="VideoFlow <no-reply@videoflow.io>"

# 6. Subscription Billing (Paddle Billing Only)
PAYMENT_PROVIDER="PADDLE"
PADDLE_ENVIRONMENT="production"
PADDLE_API_KEY="..."
PADDLE_CLIENT_TOKEN="..."
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN="..."
PADDLE_WEBHOOK_SECRET="..."
PADDLE_PRICE_PRO_MONTHLY="pri_..."
PADDLE_PRICE_PRO_ANNUAL="pri_..."
PADDLE_PRICE_STUDIO_MONTHLY="pri_..."
PADDLE_PRICE_STUDIO_ANNUAL="pri_..."
```

---

## 3. Docker Deployment

VideoFlow includes multi-stage containerization with FFmpeg and Python dependencies baked in:

```bash
# 1. Build and launch services
docker compose -f docker-compose.yml up -d --build

# 2. Run database migrations & seed initial plans
docker compose exec web npx prisma db push
docker compose exec web npx tsx prisma/seed.ts

# 3. Verify logs
docker compose logs -f web
```

---

## 4. Bare Metal / VPS Deployment with Systemd

### Step 1: Install Dependencies
```bash
sudo apt update && sudo apt install -y curl git python3 python3-pip ffmpeg nginx certbot python3-certbot-nginx postgresql redis-server
sudo pip3 install -U yt-dlp
```

### Step 2: Build Application
```bash
git clone https://github.com/briviasols/videoflow.git /var/www/videoflow
cd /var/www/videoflow
npm ci
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run build
```

### Step 3: Create Systemd Service (`/etc/systemd/system/videoflow.service`)
```ini
[Unit]
Description=VideoFlow 4.0 Next.js Application
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/videoflow
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5
EnvironmentFile=/var/www/videoflow/.env

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now videoflow
```

---

## 5. Nginx Configuration & Security Headers

Create `/etc/nginx/sites-available/videoflow`:

```nginx
server {
    server_name videoflow.io www.videoflow.io;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Disable buffering for chunked streaming downloads
        proxy_buffering off;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
    }

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/videoflow /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d videoflow.io -d www.videoflow.io
```

---

## 6. Database Backup & Disaster Recovery

Schedule daily PostgreSQL backups via cron:

```bash
# Add to crontab -e
0 3 * * * pg_dump -U videoflow_user videoflow | gzip > /var/backups/videoflow_$(date +\%F).sql.gz
```
