# HomeLedger — Setup Guide

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for it to provision (~2 minutes)

## 2. Run the database schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Paste the contents of `supabase/schema.sql` and click **Run**

## 3. Configure authentication

1. Go to **Authentication → Providers**
2. Make sure **Email** is enabled (it is by default)
3. For local dev, you can disable "Confirm email" under **Auth Settings → Email** to skip email verification

## 4. Create storage bucket

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket called `work-photos`
3. Set it to **Public**

## 5. Set up environment variables

```bash
cp .env.local.example .env.local
```

Then fill in your values from the Supabase dashboard (Settings → API):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 6. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 7. Deploy to Vercel

1. Push to GitHub
2. In Vercel project settings → **Environment Variables**, add the same three variables from your `.env.local`
3. Redeploy

## User flows

- **Homeowners**: Sign up → search your address → claim it → log work (or view what contractors have logged)
- **Contractors**: Sign up as contractor → fill out your profile → log work after each job
- **Anyone**: Search any address to see its full work history (no account needed)
