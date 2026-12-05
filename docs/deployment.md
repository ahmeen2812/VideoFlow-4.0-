# VideoFlow Production Deployment Guide

This guide covers deploying VideoFlow on a Linux Virtual Private Server (VPS), cloud provider (AWS, DigitalOcean, Hetzner, Linode), or via Docker Compose.

---

## 1. Quick Start with Docker Compose (Recommended)

VideoFlow comes with a production-ready `docker-compose.yml` that orchestrates:
- **web**: Next.js App Router application with native FFmpeg
- **worker**: Persistent media processing worker
- **postgres**: PostgreSQL 16 database with persistent storage
- **redis**: Redis 7 cache & BullMQ queue broker

### Steps:
```bash
# 1. Clone repository
git clone https://github.com/your-org/videoflow.git
cd videoflow

# 2. Configure production environment
cp .env.example .env
# Edit .env and set strong secrets:
# - SESSION_SECRET (64 hex characters)
# - ENCRYPTION_KEY (32/64 hex characters)
# - DATABASE_URL

# 3. Launch Docker Compose stack
docker compose up -d --build

# 4. Initialize database schema and seed default data
docker compose exec web npx prisma db push
docker compose exec web npx tsx prisma/seed.ts
```

Your platform is now live at `http://localhost:3000`.

---

## 2. Bare-Metal / VPS Deployment (Ubuntu 22.04 / 24.04 LTS)

### Prerequisites:
```bash
# Update system & install Node.js 20/22 and FFmpeg
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ffmpeg openssl nginx

# Install Node.js via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### Application Setup:
```bash
# Clone to /var/www/videoflow
sudo git clone https://github.com/your-org/videoflow.git /var/www/videoflow
cd /var/www/videoflow

# Install dependencies and build
npm ci
cp .env.example .env
# Configure production secrets in .env

# Initialize database
npx prisma db push
npx tsx prisma/seed.ts

# Build Next.js application
npm run build
```

### Systemd Service Configuration:
Create `/etc/systemd/system/videoflow.service`:
```ini
[Unit]
Description=VideoFlow Universal Media Platform
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/videoflow
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable videoflow
sudo systemctl start videoflow
```

---

## 3. Nginx Reverse Proxy & SSL Configuration
Create `/etc/nginx/sites-available/videoflow.conf`:
```nginx
server {
    server_name your-domain.com;

    client_max_body_size 500M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Disable buffering for Server-Sent Events (SSE)
        proxy_buffering off;
        proxy_read_timeout 600s;
    }
}
```

Enable and secure with Certbot:
```bash
sudo ln -s /etc/nginx/sites-available/videoflow.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
sudo certbot --nginx -d your-domain.com
```

---

## 4. Automated File Cleanup Cron
VideoFlow files have a 60-minute default TTL. Schedule a cron to purge expired files:
```bash
# Add to crontab (crontab -e)
*/15 * * * * find /var/www/videoflow/storage -type f -mmin +60 -delete
```
