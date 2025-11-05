# Quick Reference Guide

## Project Files Overview

### Configuration Files
- `.env.local` - Environment variables (create from `.env.local.example`)
- `package.json` - Dependencies and scripts
- `middleware.ts` - Route protection and auth checks
- `tsconfig.json` - TypeScript configuration

### Core Application Files

#### Authentication
| File | Purpose | Type |
|------|---------|------|
| `lib/supabase/client.ts` | Browser Supabase instance | Client-side |
| `lib/supabase/server.ts` | Server Supabase instance | Server-side |
| `app/auth/callback/route.ts` | OAuth callback handler | Route Handler |
| `app/auth/signout/route.ts` | Sign-out handler | Route Handler |
| `components/auth/GoogleSignInButton.tsx` | Google auth button | Client Component |

#### Pages
| File | Purpose | Access |
|------|---------|--------|
| `app/page.tsx` | Home/Login page | Public |
| `app/complete-profile/page.tsx` | Registration form | Protected (new users) |
| `app/welcome/page.tsx` | Welcome dashboard | Protected (authenticated) |

#### Utilities
| File | Purpose |
|------|---------|
| `lib/api/backend.ts` | Backend API integration |
| `types/user.ts` | TypeScript type definitions |

---

## Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

---

## Environment Variables

```env
# Required
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Required for registration flow
NEXT_PUBLIC_BACKEND_API_URL=https://your-api.com/register
```

---

## Route Structure

| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/` | Home/Login page | No |
| `/auth/callback` | OAuth redirect | No |
| `/auth/signout` | Sign-out endpoint | No |
| `/complete-profile` | Profile form | Yes (new users) |
| `/welcome` | Dashboard | Yes (completed profile) |

---

## User Flow Summary

### New User Flow
```
Home → Google OAuth → Callback → Complete Profile → Welcome
```

### Returning User Flow
```
Home → Google OAuth → Callback → Welcome
```

---

## Key TypeScript Types

### User Metadata
```typescript
interface UserMetadata {
  profile_completed?: boolean
  address?: string
  phone?: string
}
```

### Registration Form Data
```typescript
interface RegistrationFormData {
  address: string
  phone: string
}
```

### Backend API Payload
```typescript
interface BackendUserPayload {
  supabase_user_id: string
  email: string
  address: string
  phone: string
  google_id?: string
}
```

---

## Supabase Client Usage

### Client Component (Browser)
```typescript
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()
const { data: { user } } = await supabase.auth.getUser()
```

### Server Component / Route Handler
```typescript
import { createClient } from '@/lib/supabase/server'

const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
```

---

## Common Operations

### Sign In with Google
```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
  },
})
```

### Update User Metadata
```typescript
const { error } = await supabase.auth.updateUser({
  data: {
    profile_completed: true,
    address: 'user address',
    phone: 'user phone',
  },
})
```

### Sign Out
```typescript
await supabase.auth.signOut()
```

### Check Auth Status
```typescript
const { data: { user } } = await supabase.auth.getUser()
if (user) {
  // User is authenticated
}
```

---

## Backend API Integration

### Endpoint Requirements
- **Method**: POST
- **Content-Type**: application/json

### Request Payload
```json
{
  "supabase_user_id": "uuid",
  "email": "user@example.com",
  "address": "123 Main St",
  "phone": "+1234567890",
  "google_id": "google-oauth-id"
}
```

### Success Response
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## Middleware Configuration

### Protected Routes
Routes that require authentication:
- `/welcome`
- `/complete-profile`

### Public Routes
Routes accessible without authentication:
- `/` (home page)
- `/auth/callback`
- `/auth/signout`

### Middleware Logic
1. Refreshes auth session
2. Checks if route requires authentication
3. Redirects if needed based on auth status and profile completion

---

## Debugging Tips

### Check Auth Status
```typescript
// In browser console
const supabase = createClient()
const { data } = await supabase.auth.getUser()
console.log(data.user)
```

### View User Metadata
```typescript
console.log(user.user_metadata)
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Infinite redirect loop | Check middleware matcher, ensure cookies are enabled |
| "Invalid redirect URL" | Add URL to Supabase dashboard redirect allowlist |
| Backend not receiving data | Verify `NEXT_PUBLIC_BACKEND_API_URL` is set |
| Google OAuth error | Check Google Cloud Console redirect URIs |

---

## File Import Paths

Using TypeScript path aliases (`@/*` = project root):

```typescript
// Components
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'

// Supabase
import { createClient } from '@/lib/supabase/client'
import { createClient } from '@/lib/supabase/server'

// API
import { submitUserRegistration } from '@/lib/api/backend'

// Types
import type { BackendUserPayload } from '@/types/user'
```

---

## Customization Quick Tips

### Change Color Scheme
Edit Tailwind classes in components:
- Blue → `bg-blue-500`, `text-blue-600`
- Green → `bg-green-500`, `text-green-600`
- Purple → `bg-purple-500`, `text-purple-600`

### Add New Form Field
1. Update `types/user.ts` - Add to `RegistrationFormData`
2. Update `types/user.ts` - Add to `BackendUserPayload`
3. Update `app/complete-profile/page.tsx` - Add input field
4. Update backend to accept new field

### Add New Auth Provider
1. Enable provider in Supabase dashboard
2. Update `GoogleSignInButton.tsx` or create new button
3. Change `provider: 'google'` to `provider: 'github'` (or other)

---

## Security Checklist

- [ ] Never commit `.env.local` to git
- [ ] Use HTTPS in production
- [ ] Enable Supabase Row Level Security (RLS)
- [ ] Validate all form inputs
- [ ] Implement rate limiting on backend
- [ ] Keep dependencies updated
- [ ] Use environment variables for all secrets
- [ ] Add CORS configuration to backend

---

## Production Deployment Checklist

- [ ] Set production environment variables
- [ ] Update Supabase redirect URLs (add production URL)
- [ ] Update Google OAuth redirect URIs (add production URL)
- [ ] Test complete auth flow in production
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure custom domain
- [ ] Enable Supabase rate limiting
- [ ] Review Supabase security settings

---

## Useful Links

- [Supabase Dashboard](https://app.supabase.com)
- [Google Cloud Console](https://console.cloud.google.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

---

## Quick Start (After Setup)

1. Create `.env.local` from example
2. Add Supabase credentials
3. Configure Google OAuth in Supabase dashboard
4. Run `npm install`
5. Run `npm run dev`
6. Navigate to `http://localhost:3000`
7. Click "Iniciar sesión con Google"
8. Complete profile form (if new user)
9. View welcome page

That's it!
