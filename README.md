# Formzet X Automation 🤖

Auto-generates and posts tweets about [Formzet.com](https://formzet.com) 3 times daily using AI.

**Stack:** Vercel (cron jobs) → Novita AI (tweet generation) → X API v2 (posting)

## Setup

### 1. Get API Keys

| Key | Where to get it |
|-----|----------------|
| `NOVITA_API_KEY` | [Novita AI Dashboard](https://novita.ai/dashboard) |
| `X_CONSUMER_KEY` | [X Developer Portal](https://developer.x.com) → Your App → Keys & Tokens |
| `X_CONSUMER_SECRET` | Same as above |
| `X_ACCESS_TOKEN` | Same as above |
| `X_ACCESS_TOKEN_SECRET` | Same as above |
| `CRON_SECRET` | Any random string |

### 2. Deploy to Vercel

```bash
npm i -g vercel
cd "formzet automation"
vercel
```

### 3. Set Environment Variables

In [Vercel Dashboard](https://vercel.com) → Project → Settings → Environment Variables, add all 6 keys listed above.

### 4. Done!

Tweets auto-post at:
- 🌅 **8:00 AM IST**
- ☀️ **1:00 PM IST**
- 🌇 **6:00 PM IST**

## Manual Test

```bash
curl https://your-project.vercel.app/api/cron/post-tweet
```

## Project Structure

```
api/
  cron/post-tweet.js    ← Main cron handler
lib/
  generate-tweet.js     ← Novita AI tweet generation
  post-to-x.js          ← X API v2 posting (OAuth 1.0a)
vercel.json             ← Cron schedule config
```
