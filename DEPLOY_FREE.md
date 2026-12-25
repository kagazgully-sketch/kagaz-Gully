# Kagaz Gully — 100% Free Deployment Guide (₹0/month)

## Stack
- **Frontend (`frontend/`)**: Vercel (Free Hobby Plan — auto country detection built-in via `x-vercel-ip-country`)
- **Backend (`backend/`)**: Render (Free Web Service — Singapore region)
- **Database**: MongoDB Atlas (M0 Free 512MB — Mumbai `ap-south-1`)
- **Media & Private PDFs**: Cloudinary (Free Plan)
- **Keep-Alive (No Sleep)**: UptimeRobot (Free Plan — 10 min ping to `/api/health`)

---

## Step 1: Push to GitHub (Private Repo)
Push the full `c:\kgazgully` folder to a **Private** GitHub repository. Make sure `.env` files are **not** committed.

## Step 2: Deploy Backend on Render (Free)
1. Go to [render.com](https://render.com) → **New** → **Blueprint** (or **Web Service**).
2. Connect your GitHub repo (`render.yaml` is already configured!).
3. Fill in the secret environment variables:
   - `MONGODB_URI`
   - `CLIENT_URL` *(your Vercel URL, e.g. `https://kagaz-gully.vercel.app`)*
   - `ADMIN_API_KEY` *(long random string)*
   - `USER_SESSION_SECRET` *(long random string)*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `SMTP_USER`, `SMTP_PASS` *(Gmail 16-char App Password)*
4. After deploy, copy your backend URL (e.g. `https://kagaz-gully-backend.onrender.com`).

> **Note:** `NODE_ENV=production` and `ALLOW_TEST_CHECKOUT=false` automatically lock down the dev payment bypass!

## Step 3: Deploy Frontend on Vercel (Free)
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add these Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://kagaz-gully-backend.onrender.com/api`
   - `BACKEND_API_URL` = `https://kagaz-gully-backend.onrender.com/api`
   - `NEXT_PUBLIC_SITE_URL` = `https://kagaz-gully.vercel.app` *(or your custom domain)*
   - `ADMIN_API_KEY` = *(same value as Render)*
   - `NEXT_PUBLIC_USD_INR_RATE` = `84`
   - `NEXT_PUBLIC_USD_MARKUP_INR` = `100`
4. Click **Deploy**!
5. Go back to **Render** → update `CLIENT_URL` to your exact Vercel domain (comma-separated if you also attach a custom domain).

## Step 4: Prevent Render Sleep (Free 24×7 Warm Server)
1. Create a free account at [uptimerobot.com](https://uptimerobot.com).
2. Add Monitor:
   - **Type:** HTTP(s)
   - **URL:** `https://kagaz-gully-backend.onrender.com/api/health`
   - **Interval:** Every `10` minutes
3. Done! 31 days × 24 hrs = **744 hrs/month** (stays inside Render's **750 free hrs/month** limit, < 1 MB bandwidth).

## Step 5: Razorpay Live Webhook (Optional Backup)
In Razorpay Dashboard → Webhooks → Add Webhook:
- **URL:** `https://kagaz-gully-backend.onrender.com/api/orders/webhook`
- **Secret:** Same as `RAZORPAY_WEBHOOK_SECRET`
- **Events:** `payment.captured`, `order.paid`
