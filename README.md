# 💌 Warm Letter App — Vercel Deployment

A beautiful serverless letter app. Write warm letters and send them as real emails.

---

## 📁 Project Structure

```
letter-app/
├── api/
│   ├── send.js          ← Serverless function: handles email sending
│   └── health.js        ← Serverless function: health check
├── public/
│   └── index.html       ← The beautiful letter UI
├── vercel.json          ← Tells Vercel how to route requests
├── package.json         ← Only needs nodemailer (no express!)
├── .env.local.example   ← Template for local secrets
└── .gitignore
```

> **Why no Express?** Vercel is serverless — each file in `/api/` becomes its own
> endpoint automatically. No server to run, no port to manage. Vercel handles all of that.

---

## 🚀 Deploy in 4 Steps

### Step 1 — Get a Gmail App Password
1. Go to https://myaccount.google.com/security
2. Turn on **2-Step Verification** (required)
3. Go to https://myaccount.google.com/apppasswords
4. Create → App: **Mail** → Device: **Other** → name: **"Letter App"**
5. Copy the **16-character password** Google shows you

### Step 2 — Push to GitHub
```bash
git init
git add .
git commit -m "💌 warm letter app"
```
Go to https://github.com/new → create a repo, then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/letter-app.git
git push -u origin main
```

### Step 3 — Deploy on Vercel
1. Go to https://vercel.com → **"Add New Project"**
2. Import your GitHub repo
3. Click **"Deploy"** — Vercel builds it automatically

### Step 4 — Add your Environment Variables
1. In your Vercel project → **Settings** → **Environment Variables**
2. Add these two:

| Name | Value |
|------|-------|
| `GMAIL_USER` | `your_email@gmail.com` |
| `GMAIL_PASS` | `abcd efgh ijkl mnop` (your App Password) |

3. Go to **Deployments** → click **"Redeploy"** to apply the new variables

Your app is live at `https://your-project.vercel.app` 🎉

---

## 💻 Run Locally (optional)

```bash
# Install Vercel CLI
npm install -g vercel

# Copy and fill in your credentials
cp .env.local.example .env.local

# Start local dev server (mirrors Vercel exactly)
vercel dev
```
Open http://localhost:3000

---

## 🛠 Troubleshooting

| Problem | Fix |
|---------|-----|
| Email not sending | Check that `GMAIL_USER` and `GMAIL_PASS` are set in Vercel → Settings → Env Vars, then redeploy |
| "Invalid login" | Make sure you're using the App Password (16 chars), not your real Gmail password |
| 404 on `/api/send` | Make sure `vercel.json` is in the root and deployed correctly |
| Email goes to spam | Ask the recipient to click "Not spam" once |

---

## ✦ How Vercel Serverless Works

Unlike Railway (which runs a permanent server), Vercel spins up your `/api/send.js`
function only when someone clicks Send. This means:
- ✅ Free tier is very generous (100GB bandwidth, 100k function calls/month)
- ✅ No server to maintain or keep alive
- ✅ Auto-scales to any traffic
- ⚠️ Cold starts (~200ms delay on first request) — not noticeable for a letter app!
