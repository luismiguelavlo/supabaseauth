# Component Map & Data Flow

Visual reference for understanding how components interact and data flows through the application.

---

## Component Hierarchy

```
┌────────────────────────────────────────────────┐
│            app/layout.tsx (Root)               │
│  - HTML structure                              │
│  - Global styles                               │
│  - Font configuration (Geist Sans & Mono)      │
└────────────────────┬───────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼──────────┐    ┌────────▼─────────────┐
│   app/page.tsx   │    │  Protected Routes    │
│   (Public)       │    │  (Auth Required)     │
│                  │    │                      │
│  ┌────────────┐  │    │  ┌────────────────┐ │
│  │ Google     │  │    │  │ /welcome       │ │
│  │ SignIn     │  │    │  │ /complete-     │ │
│  │ Button     │  │    │  │  profile       │ │
│  └────────────┘  │    │  └────────────────┘ │
└──────────────────┘    └────────────────────┘
```

---

## File Responsibility Matrix

### Core Application Logic

| File | Type | Purpose | Depends On | Used By |
|------|------|---------|------------|---------|
| `middleware.ts` | Middleware | Route protection, auth refresh | Supabase | All routes |
| `app/layout.tsx` | Server Component | Root layout | None | All pages |
| `app/page.tsx` | Server Component | Home/login page | GoogleSignInButton | User (entry point) |

### Authentication Components

| File | Type | Purpose | Depends On | Used By |
|------|------|---------|------------|---------|
| `components/auth/GoogleSignInButton.tsx` | Client Component | Google OAuth trigger | lib/supabase/client | app/page.tsx |
| `app/auth/callback/route.ts` | Route Handler | OAuth callback processing | lib/supabase/server | Supabase (redirect) |
| `app/auth/signout/route.ts` | Route Handler | Sign-out handler | lib/supabase/server | Welcome page form |

### Feature Pages

| File | Type | Purpose | Depends On | Used By |
|------|------|---------|------------|---------|
| `app/complete-profile/page.tsx` | Client Component | Profile form | lib/supabase/client, lib/api/backend | New users |
| `app/welcome/page.tsx` | Server Component | Welcome dashboard | lib/supabase/server | Authenticated users |

### Utilities & Configuration

| File | Type | Purpose | Depends On | Used By |
|------|------|---------|------------|---------|
| `lib/supabase/client.ts` | Utility | Browser Supabase client | @supabase/ssr | Client Components |
| `lib/supabase/server.ts` | Utility | Server Supabase client | @supabase/ssr | Server Components, Route Handlers |
| `lib/api/backend.ts` | Utility | Backend API calls | fetch | complete-profile/page.tsx |
| `types/user.ts` | Types | TypeScript definitions | @supabase/supabase-js | All files using user data |

---

## Data Flow Diagrams

### 1. User Sign-In Flow

```
User Action                 Component/File                   External Service
─────────────────────────────────────────────────────────────────────────────

[Click Button]
     │
     └──▶ GoogleSignInButton.tsx
          - createClient() from lib/supabase/client.ts
          - supabase.auth.signInWithOAuth()
                  │
                  └──▶ Supabase Auth Service
                          │
                          └──▶ Google OAuth
                                  │
                               [User Approves]
                                  │
                          ◀───────┘
                          │
          ◀───────────────┘
          │
          Redirect to: /auth/callback?code=xxx
          │
          └──▶ app/auth/callback/route.ts
               - createClient() from lib/supabase/server.ts
               - exchangeCodeForSession(code)
               - Check user.user_metadata.profile_completed
                   │
                   ├─▶ FALSE → Redirect /complete-profile
                   │
                   └─▶ TRUE → Redirect /welcome
```

### 2. Profile Completion Flow

```
User Action                 Component/File                   External Service
─────────────────────────────────────────────────────────────────────────────

[Load Page]
     │
     └──▶ app/complete-profile/page.tsx
          - useEffect: Check auth status
          - createClient() from lib/supabase/client.ts
          - Get current user
          │
[Fill Form: address, phone]
          │
[Submit Form]
          │
          └──▶ handleSubmit()
               │
               ├──▶ Validate form data
               │
               ├──▶ lib/api/backend.ts
               │    - submitUserRegistration()
               │         │
               │         └──▶ Backend API (POST)
               │                  │
               │         ◀────────┘
               │         │
               │    Return { success, message }
               │         │
               ◀────────┘
               │
               ├──▶ supabase.auth.updateUser()
               │    - Set profile_completed: true
               │    - Set address, phone in metadata
               │
               └──▶ router.push('/welcome')
```

### 3. Middleware Protection Flow

```
HTTP Request                Middleware                       Result
────────────────────────────────────────────────────────────────────

GET /welcome
     │
     └──▶ middleware.ts
          - createServerClient()
          - supabase.auth.getUser()
               │
               ├─▶ user EXISTS
               │   - Check profile_completed
               │        │
               │        ├─▶ TRUE → Allow access
               │        │
               │        └─▶ FALSE → Redirect /complete-profile
               │
               └─▶ user NULL
                   - Redirect to /
```

---

## State Management

### Authentication State

**Where**: Managed by Supabase (cookies + localStorage)

**Access Methods**:
```typescript
// Client Components
const supabase = createClient()
const { data: { user } } = await supabase.auth.getUser()

// Server Components / Route Handlers
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
```

**State Storage**:
- Session tokens → HTTP-only cookies (secure)
- User metadata → Included in session
- Profile status → `user.user_metadata.profile_completed`

### Form State

**Where**: Local component state (React useState)

**Components**:
- `app/complete-profile/page.tsx`
  - `formData` - address, phone values
  - `isLoading` - submission state
  - `error` - error messages

**Pattern**: Controlled components with onChange handlers

---

## API Integration Points

### Internal APIs (Next.js Route Handlers)

| Endpoint | Method | Purpose | Handler |
|----------|--------|---------|---------|
| `/auth/callback` | GET | OAuth callback | `app/auth/callback/route.ts` |
| `/auth/signout` | POST | Sign out user | `app/auth/signout/route.ts` |

### External APIs

| Service | Method | Purpose | Called From |
|---------|--------|---------|-------------|
| Supabase Auth | Various | Authentication | All components via client/server utils |
| Google OAuth | OAuth | User authentication | Supabase (indirectly) |
| Backend API | POST | User registration | `lib/api/backend.ts` |

---

## Type Definitions Flow

```typescript
// types/user.ts

UserMetadata
   │
   ├──▶ Used by: AppUser (extends Supabase User)
   │
   └──▶ Referenced in:
        - app/auth/callback/route.ts (check profile_completed)
        - app/complete-profile/page.tsx (read/write metadata)
        - app/welcome/page.tsx (display user info)

RegistrationFormData
   │
   └──▶ Used by:
        - app/complete-profile/page.tsx (form state)

BackendUserPayload
   │
   └──▶ Used by:
        - lib/api/backend.ts (API request)
        - app/complete-profile/page.tsx (prepare payload)

BackendApiResponse
   │
   └──▶ Used by:
        - lib/api/backend.ts (return type)
        - app/complete-profile/page.tsx (handle response)
```

---

## Environment Variables Usage

```
.env.local
   │
   ├─▶ NEXT_PUBLIC_SUPABASE_URL
   │   ├── lib/supabase/client.ts ✓
   │   ├── lib/supabase/server.ts ✓
   │   └── middleware.ts ✓
   │
   ├─▶ NEXT_PUBLIC_SUPABASE_ANON_KEY
   │   ├── lib/supabase/client.ts ✓
   │   ├── lib/supabase/server.ts ✓
   │   └── middleware.ts ✓
   │
   └─▶ NEXT_PUBLIC_BACKEND_API_URL
       └── lib/api/backend.ts ✓
```

---

## Dependency Graph

```
┌─────────────────────────────────────────────┐
│         External Dependencies               │
├─────────────────────────────────────────────┤
│  @supabase/ssr                              │
│  @supabase/supabase-js                      │
│  next (16.0.1)                              │
│  react (19.2.0)                             │
└───────────────────┬─────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼──────────┐   ┌────────▼─────────────┐
│ lib/supabase/    │   │ External Services    │
│ - client.ts      │   │ - Supabase Cloud     │
│ - server.ts      │   │ - Google OAuth       │
└───────┬──────────┘   │ - Backend API        │
        │              └──────────────────────┘
        │
        ├─────────────────┬────────────────┐
        │                 │                │
┌───────▼──────┐  ┌──────▼─────┐  ┌───────▼────────┐
│ Components   │  │ Pages      │  │ Route Handlers │
│ - Google     │  │ - Home     │  │ - callback     │
│   SignIn     │  │ - Welcome  │  │ - signout      │
│   Button     │  │ - Profile  │  └────────────────┘
└──────────────┘  └────────────┘
```

---

## Security Boundaries

```
┌──────────────────────────────────────────────────────────────┐
│                      BROWSER (Client)                         │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Client Components                                     │  │
│  │  - GoogleSignInButton.tsx                              │  │
│  │  - app/complete-profile/page.tsx                       │  │
│  │                                                         │  │
│  │  Access: lib/supabase/client.ts                        │  │
│  │  Permissions: Supabase anon key (RLS protected)       │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    SERVER (Next.js)                           │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Middleware.ts                                         │  │
│  │  - Auth checks                                         │  │
│  │  - Session refresh                                     │  │
│  │  - Route protection                                    │  │
│  └────────────────────────────────────────────────────────┘  │
│                              │                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Server Components / Route Handlers                   │  │
│  │  - app/welcome/page.tsx                                │  │
│  │  - app/auth/callback/route.ts                          │  │
│  │  - app/auth/signout/route.ts                           │  │
│  │                                                         │  │
│  │  Access: lib/supabase/server.ts                        │  │
│  │  Permissions: Full server-side access                 │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                              │
                              │ API Calls
                              ▼
┌──────────────────────────────────────────────────────────────┐
│               EXTERNAL SERVICES                               │
│                                                               │
│  - Supabase Auth (OAuth, user management)                    │
│  - Google OAuth (identity provider)                          │
│  - Your Backend API (user data storage)                      │
└──────────────────────────────────────────────────────────────┘
```

---

## Error Handling Flow

```
Error Source              Handler                      User Feedback
─────────────────────────────────────────────────────────────────────

[Google OAuth Error]
     │
     └──▶ GoogleSignInButton.tsx
          - catch block
          - setError(message)
               │
               └──▶ Display: Red error text below button

[Form Validation Error]
     │
     └──▶ app/complete-profile/page.tsx
          - Validation check
          - setError(message)
               │
               └──▶ Display: Red error box above submit button

[Backend API Error]
     │
     └──▶ lib/api/backend.ts
          - catch block
          - return { success: false, error }
               │
               └──▶ app/complete-profile/page.tsx
                    - Display error to user
                    - Keep form data (don't reset)

[Auth Check Error]
     │
     └──▶ middleware.ts
          - Redirect to home page
          - No user-visible error (security)
```

---

## Performance Optimizations Map

```
Optimization             Applied In                    Benefit
───────────────────────────────────────────────────────────────────

Server Components
  │
  ├──▶ app/welcome/page.tsx             Smaller JS bundle
  │                                      Faster initial load
  │
  └──▶ app/page.tsx                      No client JS needed
                                         for static content

Client Components
  │
  ├──▶ components/auth/GoogleSignInButton.tsx    Only where interactive
  │
  └──▶ app/complete-profile/page.tsx             Form needs state

Middleware
  │
  └──▶ middleware.ts                     Edge execution
                                         Fast redirects
                                         Session refresh

Fonts
  │
  └──▶ app/layout.tsx                    next/font optimization
                                         Automatic font loading
                                         No layout shift

Tailwind CSS
  │
  └──▶ All components                    Minimal CSS
                                         Purged unused styles
                                         Small bundle size
```

---

## Quick Component Lookup

Need to modify...? → Edit this file:

| Task | File to Edit |
|------|--------------|
| **Home page UI** | `app/page.tsx` |
| **Login button appearance** | `components/auth/GoogleSignInButton.tsx` |
| **Profile form fields** | `app/complete-profile/page.tsx` |
| **Welcome page content** | `app/welcome/page.tsx` |
| **OAuth callback logic** | `app/auth/callback/route.ts` |
| **Route protection rules** | `middleware.ts` |
| **Backend API endpoint** | `.env.local` (NEXT_PUBLIC_BACKEND_API_URL) |
| **Supabase credentials** | `.env.local` (SUPABASE vars) |
| **TypeScript types** | `types/user.ts` |
| **Backend integration** | `lib/api/backend.ts` |
| **Global styles** | `app/globals.css` |
| **Page metadata** | `app/layout.tsx` |

---

## Testing Entry Points

When testing, start from these components:

### Manual Testing
1. **Entry**: `app/page.tsx` → Click Google button
2. **New User**: Should land on `app/complete-profile/page.tsx`
3. **Form Submit**: Check `lib/api/backend.ts` network call
4. **Existing User**: Should land on `app/welcome/page.tsx`
5. **Protected Route**: Try accessing `/welcome` without auth

### Unit Testing (Recommended)
- `lib/api/backend.ts` - Mock fetch, test error handling
- `types/user.ts` - Validate type definitions
- `GoogleSignInButton.tsx` - Test button states

### Integration Testing (Recommended)
- Full flow: Home → Google → Callback → Profile → Welcome
- Middleware: Test route protection logic
- Error scenarios: Network failures, validation errors

---

## Component Communication

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  app/page.tsx                                          │
│  └─ GoogleSignInButton                                 │
│     └─ Triggers OAuth                                  │
│                                                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ OAuth Flow
                     ▼
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  app/auth/callback/route.ts                            │
│  - Receives code                                       │
│  - Creates session                                     │
│  - Decides route                                       │
│                                                         │
└──────────┬──────────────────────┬───────────────────────┘
           │                      │
           │ New User            │ Existing User
           ▼                      ▼
┌──────────────────────┐  ┌──────────────────────┐
│ complete-profile     │  │ welcome              │
│ - Read user from     │  │ - Read user from     │
│   Supabase           │  │   Supabase           │
│ - Show form          │  │ - Display data       │
│ - Submit to backend  │  └──────────────────────┘
│ - Update metadata    │
│ - Redirect welcome   │
└──────────────────────┘
```

---

This component map provides a visual reference for understanding how all pieces fit together. Use it alongside the code files for a complete picture of the application architecture.
