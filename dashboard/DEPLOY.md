# Deploying the AgentGuard dashboard to Vercel

## 1. Prerequisites

- A [Vercel](https://vercel.com) account
- This repo pushed to GitHub (or another Git host Vercel supports)
- The AgentGuard API already running (e.g. `https://agentguard-b449.onrender.com`)

## 2. Import the project

1. In Vercel, click **Add New… → Project**.
2. Import the AgentGuard repository.
3. Set **Root Directory** to `dashboard`.
4. Framework Preset should detect **Next.js**. Keep the default build settings (`pnpm` / `next build`).

## 3. Set the API URL

The dashboard currently reads audit logs from:

`https://agentguard-b449.onrender.com/v1/logs`

If you change that constant (or wire it to an env var such as `NEXT_PUBLIC_AGENTGUARD_API_URL`), set the matching value in Vercel:

**Project → Settings → Environment Variables**

| Name | Example value |
|------|----------------|
| `NEXT_PUBLIC_AGENTGUARD_API_URL` | `https://agentguard-b449.onrender.com` |

Use the API **base URL** (no trailing slash). Restart / redeploy after changing env vars.

## 4. Deploy

Click **Deploy**. After the build finishes, open the Vercel URL and confirm the Audit Log page loads entries from the live API.
