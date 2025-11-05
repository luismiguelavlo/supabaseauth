# Architecture Documentation

## Overview

This document explains the architectural decisions and patterns used in this Google authentication system with Supabase.

---

## Core Architectural Principles

### 1. Scope Rule for Component Placement

**Rule**: Components are placed based on their usage scope:
- **GLOBAL placement**: Used by 2+ features → `/components/` or `/lib/`
- **LOCAL placement**: Used by 1 feature → within that feature's directory

**Applied in this project**:
- `GoogleSignInButton` → `/components/auth/` (GLOBAL - reusable across login/register)
- Supabase clients → `/lib/supabase/` (GLOBAL - used throughout the app)
- Backend API utility → `/lib/api/` (GLOBAL - shared service)
- Page components → `/app/[feature]/` (FEATURE-SPECIFIC)

### 2. Screaming Architecture

The directory structure immediately reveals functionality:
```
app/
├── auth/          # Authentication operations
├── complete-profile/  # Profile completion feature
└── welcome/       # Welcome/dashboard feature
```

Just by looking at folder names, you understand what the app does.

### 3. Separation of Concerns

**Clear boundaries between layers**:
- **Presentation**: React components (UI rendering)
- **Business Logic**: Service utilities (`submitUserRegistration`)
- **Data Access**: Supabase clients (database/auth operations)
- **Routing**: Next.js App Router + Middleware

### 4. Server-Side vs Client-Side Rendering

**Server Components** (default in Next.js 16):
- `app/welcome/page.tsx` - Fetches user data server-side
- `app/auth/callback/route.ts` - Processes OAuth callback on server

**Client Components** (`'use client'`):
- `GoogleSignInButton.tsx` - Needs browser APIs and state
- `app/complete-profile/page.tsx` - Form with interactive state

**Rationale**: Use Server Components for data fetching, Client Components only when needed for interactivity.

---

## Authentication Flow Architecture

### Flow Diagram

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ 1. Click "Sign in with Google"
       ↓
┌─────────────────────────────┐
│  GoogleSignInButton.tsx     │
│  (Client Component)         │
│  - Calls supabase.auth      │
│    .signInWithOAuth()       │
└──────┬──────────────────────┘
       │
       │ 2. Redirect to Google OAuth
       ↓
┌─────────────────────────────┐
│   Google OAuth Consent      │
│   - User approves access    │
└──────┬──────────────────────┘
       │
       │ 3. Redirect with code
       ↓
┌─────────────────────────────┐
│  /auth/callback/route.ts    │
│  (Route Handler)            │
│  - Exchange code for session│
│  - Check profile_completed  │
└──────┬──────────────────────┘
       │
       ├─→ NEW USER (profile_completed: false)
       │   ↓
       │   ┌─────────────────────────────┐
       │   │ /complete-profile/page.tsx  │
       │   │ (Client Component)          │
       │   │ - Form: address, phone      │
       │   └──────┬──────────────────────┘
       │          │
       │          │ 4. Submit form
       │          ↓
       │   ┌─────────────────────────────┐
       │   │ submitUserRegistration()    │
       │   │ (lib/api/backend.ts)        │
       │   │ - POST to backend API       │
       │   └──────┬──────────────────────┘
       │          │
       │          │ 5. Update Supabase metadata
       │          ↓
       │   ┌─────────────────────────────┐
       │   │ supabase.auth.updateUser()  │
       │   │ - Set profile_completed:true│
       │   └──────┬──────────────────────┘
       │          │
       └──────────┼─→ REDIRECT
                  │
                  ↓
       ┌─────────────────────────────┐
       │ /welcome/page.tsx           │
       │ (Server Component)          │
       │ - Display user info         │
       └─────────────────────────────┘
```

### Key Decision Points

**1. Why check `profile_completed` in callback route?**
- **Decision**: Check metadata flag immediately after OAuth
- **Rationale**: Ensures proper routing before user sees any page
- **Alternative considered**: Check on each page (rejected - duplicated logic)

**2. Why update both backend AND Supabase metadata?**
- **Decision**: Send to backend API first, then update Supabase
- **Rationale**:
  - Backend stores full user data in your system
  - Supabase metadata is for quick profile status checks
  - Decoupled: Backend can be separate microservice
- **Alternative considered**: Only store in backend (rejected - would need API call on every page load)

**3. Why use middleware for auth checks?**
- **Decision**: Global middleware at edge
- **Rationale**:
  - Runs before pages render (fast redirects)
  - Single source of truth for auth logic
  - Automatically refreshes sessions
- **Alternative considered**: Per-page auth checks (rejected - duplicated code)

---

## Data Flow

### User Registration Data Flow

```
┌──────────────────┐
│  User fills form │
│  - address       │
│  - phone         │
└────────┬─────────┘
         │
         ↓
┌────────────────────────────┐
│  RegistrationFormData      │
│  (types/user.ts)           │
└────────┬───────────────────┘
         │
         ↓
┌────────────────────────────┐
│  BackendUserPayload        │
│  + supabase_user_id        │
│  + email                   │
│  + google_id               │
└────────┬───────────────────┘
         │
         ↓
┌────────────────────────────┐
│  submitUserRegistration()  │
│  (lib/api/backend.ts)      │
│  - HTTP POST request       │
└────────┬───────────────────┘
         │
         ↓
┌────────────────────────────┐
│  Backend API               │
│  (Your external service)   │
└────────┬───────────────────┘
         │
         ↓ (on success)
┌────────────────────────────┐
│  Update Supabase metadata  │
│  - profile_completed: true │
│  - address, phone          │
└────────────────────────────┘
```

---

## File Organization Rationale

### `/lib` Directory

**Purpose**: Shared utilities and configurations used across multiple features

**Structure**:
```
lib/
├── supabase/
│   ├── client.ts    # Browser-side Supabase instance
│   └── server.ts    # Server-side Supabase instance
└── api/
    └── backend.ts   # Backend API integration
```

**Rationale**:
- Supabase clients: Used in multiple pages/components
- Backend API: Centralized external service integration
- Easy to test: Pure functions, no UI dependencies
- Easy to swap: Can replace backend without touching UI

### `/components` Directory

**Purpose**: Reusable UI components

**Structure**:
```
components/
└── auth/
    └── GoogleSignInButton.tsx
```

**Rationale**:
- Used on home page (could be reused on other pages)
- Pure presentation + interaction logic
- Can be tested independently
- Domain-organized (`/auth` subdirectory)

### `/types` Directory

**Purpose**: TypeScript type definitions

**Structure**:
```
types/
└── user.ts    # User-related types
```

**Rationale**:
- Shared across multiple files
- Single source of truth for data structures
- Enables type safety throughout the app
- Easy to generate API documentation from types

### `/app` Directory (Next.js App Router)

**Purpose**: File-system based routing + pages

**Structure**:
```
app/
├── auth/
│   ├── callback/route.ts    # OAuth callback endpoint
│   └── signout/route.ts     # Sign-out endpoint
├── complete-profile/
│   └── page.tsx             # Profile completion form
├── welcome/
│   └── page.tsx             # Welcome dashboard
├── layout.tsx               # Root layout
└── page.tsx                 # Home/login page
```

**Rationale**:
- Feature-based organization (screaming architecture)
- Route handlers separate from pages
- Each page is self-contained with its dependencies

---

## Technology Choices

### Supabase Auth

**Why chosen**:
- Built-in OAuth provider support
- Handles token refresh automatically
- Integrates with Supabase database
- Free tier sufficient for most apps
- Good TypeScript support

**Alternatives considered**:
- NextAuth.js (more complex setup)
- Auth0 (paid service)
- Custom JWT implementation (too much work)

### @supabase/ssr Package

**Why chosen**:
- Official Supabase package for Next.js SSR
- Handles cookies properly in Server Components
- Seamless client/server auth state sync
- Required for middleware integration

**How it works**:
- Client-side: Uses browser localStorage + cookies
- Server-side: Reads cookies from request headers
- Middleware: Refreshes tokens at edge before pages render

### Next.js 16 App Router

**Why chosen**:
- Latest Next.js features
- Server Components by default (better performance)
- Built-in middleware support
- Simplified data fetching

**Key patterns used**:
- Server Components for data fetching (`/welcome`)
- Client Components for interactivity (`/complete-profile`)
- Route Handlers for API endpoints (`/auth/callback`)
- Middleware for auth checks

---

## Security Architecture

### 1. Environment Variables

**Pattern**: `NEXT_PUBLIC_*` prefix for client-side vars

```typescript
// Safe to expose (client-side)
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY  // Designed for browsers

// Server-only (if needed)
SUPABASE_SERVICE_ROLE_KEY  // Never expose to client
```

**Rationale**: Supabase anon key is designed for client use with RLS protection

### 2. Authentication State Management

**Pattern**: Let Supabase handle sessions

```typescript
// Don't store auth tokens in state/localStorage manually
// Supabase manages this automatically via cookies

const { data: { user } } = await supabase.auth.getUser()
```

**Rationale**: Supabase handles token refresh, expiration, security

### 3. Middleware Protection

**Pattern**: Check auth at the edge, before page renders

```typescript
// middleware.ts
if (isProtectedRoute && !user) {
  return NextResponse.redirect('/login')
}
```

**Rationale**:
- Prevents protected pages from rendering without auth
- Server-side check (can't be bypassed by client)
- Fast redirects (at CDN edge with Vercel)

### 4. User Metadata for Profile Status

**Pattern**: Store boolean flag in Supabase user metadata

```typescript
user.user_metadata.profile_completed = true
```

**Rationale**:
- Fast to check (no database query)
- Updated atomically with auth session
- Survives across sessions

**Alternative considered**: Separate database table (rejected - adds complexity)

---

## Error Handling Strategy

### 1. User-Facing Errors

**Pattern**: Display friendly messages to users

```typescript
if (error) {
  setError('La dirección es requerida')
}
```

**Rationale**: Users don't care about technical details

### 2. Developer Errors

**Pattern**: Log detailed errors to console

```typescript
console.error('Error submitting user registration:', error)
```

**Rationale**: Helps debugging in development

### 3. Backend API Errors

**Pattern**: Graceful degradation with specific error messages

```typescript
if (!response.ok) {
  return { success: false, error: `HTTP error! status: ${response.status}` }
}
```

**Rationale**: Don't let backend failures crash the frontend

---

## Testing Strategy (Recommended)

### Unit Tests
- `lib/api/backend.ts` - Test API error handling
- Type definitions - Ensure correct TypeScript types

### Integration Tests
- Auth flow - Sign in → profile → welcome
- Form submission - Validate data submission
- Middleware - Test redirect logic

### E2E Tests
- Complete user journey with real Google OAuth
- Use Playwright or Cypress

---

## Performance Considerations

### 1. Server Components by Default

**Benefit**: Smaller JavaScript bundle, faster initial load

Pages rendered on server:
- `/welcome` - No client-side JS needed

### 2. Lazy Loading

**Pattern**: Client Components only load when needed

```typescript
'use client'  // Only this component has client-side JS
```

### 3. Middleware at Edge

**Benefit**: Auth checks run at CDN edge (Vercel), not origin server

---

## Scalability Considerations

### Current Architecture Supports:

1. **Microservices**: Backend API is already separate
2. **Multiple Auth Providers**: Easy to add GitHub, Facebook, etc.
3. **Additional User Fields**: Just update types and form
4. **Multi-tenancy**: Can add organization IDs to user metadata
5. **Mobile Apps**: Same Supabase project works with React Native

### Future Enhancements:

1. **Add user profile editing** - Update existing metadata
2. **Email verification** - Supabase supports this built-in
3. **Two-factor authentication** - Supabase TOTP support
4. **Role-based access control** - Store roles in user metadata
5. **Analytics** - Track auth events with PostHog/Mixpanel

---

## Maintenance Notes

### When to Update Components

1. **New auth provider** (e.g., GitHub):
   - Add button to `GoogleSignInButton.tsx` or create separate component
   - No other changes needed (Supabase handles it)

2. **Additional profile fields**:
   - Update `types/user.ts`
   - Update `/complete-profile/page.tsx` form
   - Update backend API to accept new fields

3. **Change backend endpoint**:
   - Only update `.env.local` variable
   - No code changes needed

### Dependencies to Keep Updated

- `@supabase/supabase-js` - Core client library
- `@supabase/ssr` - SSR utilities
- `next` - Framework updates
- Check for security updates regularly

---

## Common Pitfalls to Avoid

1. **Don't mix server/client Supabase instances**
   - Use `client.ts` in Client Components
   - Use `server.ts` in Server Components/Route Handlers

2. **Don't skip middleware matcher configuration**
   - Exclude static files or middleware runs too often

3. **Don't store sensitive data in user metadata**
   - Metadata is accessible client-side
   - Use separate database tables for sensitive data

4. **Don't forget to handle OAuth callback errors**
   - User might deny consent
   - Network issues can occur

5. **Don't assume auth state is immediately available**
   - Always check `if (user)` before using user data

---

## Conclusion

This architecture prioritizes:
- **Maintainability**: Clear separation of concerns
- **Scalability**: Microservices-ready
- **Security**: Server-side auth checks
- **Developer Experience**: Type safety, clear structure
- **User Experience**: Fast redirects, smooth flows

The key insight: **Use Supabase for auth state, your backend for business data**.
