# Setup Guide - Google Authentication with Supabase

This guide will walk you through setting up the complete authentication system.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works perfectly)
- A Google Cloud Console account

---

## Step 1: Install Dependencies

```bash
npm install
```

This will install:
- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Server-Side Rendering utilities for Supabase

---

## Step 2: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Fill in:
   - **Project name**: Your project name (e.g., "auth-test")
   - **Database password**: Choose a secure password
   - **Region**: Choose the closest region to your users
4. Click "Create new project"
5. Wait for the project to be provisioned (2-3 minutes)

---

## Step 3: Configure Google OAuth in Supabase

### 3.1 Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API"
   - Click "Enable"
4. Configure OAuth consent screen:
   - Go to "APIs & Services" > "OAuth consent screen"
   - Choose "External" (or "Internal" if using Google Workspace)
   - Fill in required fields (App name, User support email, Developer contact)
   - Add scopes: `email`, `profile`, `openid`
   - Save and continue
5. Create OAuth credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client ID"
   - Application type: **Web application**
   - Name: "Supabase Auth"
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (for development)
     - Your production URL (e.g., `https://yourapp.com`)
   - **Authorized redirect URIs**:
     - `https://YOUR_SUPABASE_PROJECT_REF.supabase.co/auth/v1/callback`
     - Replace `YOUR_SUPABASE_PROJECT_REF` with your actual Supabase project reference
   - Click "Create"
6. Copy the **Client ID** and **Client Secret**

### 3.2 Configure Google Provider in Supabase

1. In your Supabase dashboard, go to "Authentication" > "Providers"
2. Find "Google" and click to expand
3. Enable "Google enabled"
4. Paste your **Client ID** and **Client Secret**
5. Click "Save"

---

## Step 4: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.local.example .env.local
   ```

2. Get your Supabase credentials:
   - In Supabase dashboard, go to "Settings" > "API"
   - Copy the **Project URL** (e.g., `https://abcdefghijk.supabase.co`)
   - Copy the **anon/public** key (long string)

3. Edit `.env.local` and fill in the values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   NEXT_PUBLIC_BACKEND_API_URL=https://api.yourbackend.com/api/users/register
   ```

4. **Important**: The `NEXT_PUBLIC_BACKEND_API_URL` should point to your actual backend endpoint. This is where user registration data (address, phone, user ID) will be sent.

---

## Step 5: Update Supabase Redirect URLs

1. In Supabase dashboard, go to "Authentication" > "URL Configuration"
2. Add your redirect URLs:
   - **Site URL**: `http://localhost:3000` (development)
   - **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/**` (wildcard for all routes)
3. For production, add your production URLs as well

---

## Step 6: Run the Application

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

---

## Authentication Flow

### For New Users:
1. User clicks "Registrarse con Google" on home page
2. Redirected to Google OAuth consent screen
3. After approval, redirected to `/auth/callback`
4. System detects new user (no `profile_completed` flag)
5. Redirected to `/complete-profile` form
6. User fills in address and phone number
7. Data submitted to backend API (configured in env variables)
8. User metadata updated in Supabase with `profile_completed: true`
9. Redirected to `/welcome` page

### For Returning Users:
1. User clicks "Iniciar sesión con Google" on home page
2. Redirected to Google OAuth
3. After approval, redirected to `/auth/callback`
4. System detects existing user (`profile_completed: true`)
5. Directly redirected to `/welcome` page

---

## Backend API Integration

Your backend endpoint should accept POST requests with this payload:

```typescript
{
  "supabase_user_id": "uuid-string",
  "email": "user@example.com",
  "address": "User's address",
  "phone": "+1234567890",
  "google_id": "google-oauth-id" // optional
}
```

Expected response:

```typescript
{
  "success": true,
  "message": "User registered successfully"
}
```

Or on error:

```typescript
{
  "success": false,
  "error": "Error message"
}
```

---

## Project Structure

```
D:\supabase+auth\authtest\
├── app/
│   ├── auth/
│   │   ├── callback/
│   │   │   └── route.ts          # OAuth callback handler
│   │   └── signout/
│   │       └── route.ts          # Sign-out handler
│   ├── complete-profile/
│   │   └── page.tsx               # Registration form
│   ├── welcome/
│   │   └── page.tsx               # Welcome page
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home/login page
│   └── globals.css
├── components/
│   └── auth/
│       └── GoogleSignInButton.tsx # Reusable Google auth button
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Client-side Supabase
│   │   └── server.ts              # Server-side Supabase
│   └── api/
│       └── backend.ts             # Backend API utility
├── types/
│   └── user.ts                    # TypeScript types
├── middleware.ts                  # Auth middleware
├── .env.local.example             # Environment template
└── package.json
```

---

## Troubleshooting

### Error: "Auth session missing!"
- Make sure you've configured the redirect URLs correctly in Supabase
- Check that your `.env.local` file has the correct Supabase credentials

### Error: "Invalid redirect URL"
- Add your redirect URL to Supabase "Authentication" > "URL Configuration"
- Make sure it matches exactly (including protocol and port)

### Google OAuth Error: "redirect_uri_mismatch"
- Add `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` to Google Cloud Console authorized redirect URIs
- Replace `YOUR_PROJECT_REF` with your actual Supabase project reference

### Backend API not receiving data
- Check that `NEXT_PUBLIC_BACKEND_API_URL` is set correctly
- Verify your backend endpoint is accessible and accepts POST requests
- Check browser console for CORS errors

### User redirected to home page after login
- This usually means the auth session is not being persisted
- Check that cookies are enabled in your browser
- Verify middleware is running correctly

---

## Security Notes

1. **Never commit `.env.local`** - This file contains sensitive credentials
2. The `NEXT_PUBLIC_SUPABASE_ANON_KEY` is safe to expose in the browser (it's designed for client-side use)
3. Use Supabase Row Level Security (RLS) policies to protect your database
4. For production, always use HTTPS
5. Consider implementing rate limiting on your backend API

---

## Next Steps

1. Customize the UI to match your brand
2. Add additional user fields to the profile form
3. Implement user profile editing functionality
4. Add email verification if needed
5. Set up Supabase RLS policies for additional security
6. Add error tracking (e.g., Sentry)
7. Implement loading states and better error messages

---

## Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Supabase SSR Guide](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Next.js 16 Documentation](https://nextjs.org/docs)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)

---

## Support

If you encounter issues:
1. Check the browser console for errors
2. Check the terminal running `npm run dev` for server errors
3. Verify all environment variables are set correctly
4. Check Supabase logs in the dashboard
