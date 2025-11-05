# Google Authentication with Supabase - Next.js 16

A complete, production-ready authentication system using Google OAuth, Supabase Auth, and Next.js 16 App Router.

## Features

- Google OAuth authentication via Supabase
- Automatic routing for new vs returning users
- Post-registration profile completion form
- Backend API integration for user data storage
- Protected routes with middleware
- TypeScript type safety
- Server and Client Components optimization
- Responsive Tailwind CSS UI

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **React**: 19.2.0
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript
- **Fonts**: Geist Sans & Geist Mono

---

## Project Structure

```
D:\supabase+auth\authtest\
├── app/
│   ├── auth/
│   │   ├── callback/route.ts      # OAuth callback handler
│   │   └── signout/route.ts       # Sign-out endpoint
│   ├── complete-profile/
│   │   └── page.tsx                # Profile completion form
│   ├── welcome/
│   │   └── page.tsx                # Welcome dashboard
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Home/login page
│   └── globals.css
├── components/
│   └── auth/
│       └── GoogleSignInButton.tsx  # Reusable Google auth button
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Client-side Supabase
│   │   └── server.ts               # Server-side Supabase
│   └── api/
│       └── backend.ts              # Backend API utility
├── types/
│   └── user.ts                     # TypeScript type definitions
├── middleware.ts                   # Auth middleware
├── .env.local.example              # Environment template
├── package.json
├── SETUP.md                        # Detailed setup guide
├── ARCHITECTURE.md                 # Architecture documentation
├── QUICK_REFERENCE.md              # Quick reference guide
└── README.md                       # This file
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_BACKEND_API_URL=https://your-api.com/register
```

### 3. Configure Supabase & Google OAuth
See [SETUP.md](./SETUP.md) for detailed instructions on:
- Creating a Supabase project
- Setting up Google OAuth credentials
- Configuring redirect URLs

### 4. Run Development Server
```bash
npm run dev
```

Navigate to [http://localhost:3000](http://localhost:3000)

---

## Authentication Flow

### New User Registration
1. User clicks "Registrarse con Google"
2. Redirected to Google OAuth consent screen
3. After approval → `/auth/callback`
4. System detects new user (no `profile_completed` flag)
5. Redirected to `/complete-profile` form
6. User enters address and phone number
7. Data sent to backend API
8. User metadata updated in Supabase
9. Redirected to `/welcome` page

### Returning User Login
1. User clicks "Iniciar sesión con Google"
2. Redirected to Google OAuth
3. After approval → `/auth/callback`
4. System detects existing user (`profile_completed: true`)
5. Directly redirected to `/welcome` page

---

## Documentation

| Document | Description |
|----------|-------------|
| [SETUP.md](./SETUP.md) | Complete setup guide with step-by-step instructions |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Architectural decisions and patterns |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | Quick reference for common tasks |

---

## Key Features Explained

### Smart User Routing
The system automatically distinguishes between new and returning users using Supabase user metadata:
```typescript
user.user_metadata.profile_completed = true
```

### Middleware Protection
Routes are protected at the edge using Next.js middleware:
- `/welcome` - Requires completed authentication
- `/complete-profile` - Requires authentication (new users only)
- `/` - Public (redirects if already authenticated)

### Server + Client Components
Optimized for performance:
- Server Components for data fetching (`/welcome`)
- Client Components only when needed (`/complete-profile`, `GoogleSignInButton`)

### Backend Integration
Seamless integration with external backend API:
```typescript
const response = await submitUserRegistration({
  supabase_user_id: user.id,
  email: user.email,
  address: formData.address,
  phone: formData.phone,
})
```

---

## API Reference

### Backend Endpoint

Your backend should accept POST requests:

**Endpoint**: Configured in `NEXT_PUBLIC_BACKEND_API_URL`

**Request Body**:
```json
{
  "supabase_user_id": "uuid-string",
  "email": "user@example.com",
  "address": "User's address",
  "phone": "+1234567890",
  "google_id": "google-oauth-id"
}
```

**Success Response**:
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## Scripts

```bash
# Development
npm run dev          # Start dev server on localhost:3000

# Production
npm run build        # Build for production
npm start            # Start production server

# Linting
npm run lint         # Run ESLint
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `NEXT_PUBLIC_BACKEND_API_URL` | Backend API endpoint URL | Yes |

---

## Customization

### Adding New Form Fields
1. Update `types/user.ts` types
2. Add input field in `app/complete-profile/page.tsx`
3. Update backend API to accept the new field

### Changing Theme Colors
Modify Tailwind classes in components:
- Primary: `bg-blue-500`, `text-blue-600`
- Success: `bg-green-500`, `text-green-600`
- Accent: `bg-purple-500`, `text-purple-600`

### Adding More Auth Providers
1. Enable provider in Supabase dashboard (GitHub, Facebook, etc.)
2. Create/update auth button component
3. Change `provider: 'google'` to new provider

---

## Security

- Environment variables properly configured (`.env.local` not committed)
- Supabase anon key is safe for client-side use (designed for it)
- Middleware enforces server-side auth checks
- Protected routes require valid session
- HTTPS required in production

### Recommendations
- Enable Supabase Row Level Security (RLS)
- Implement rate limiting on backend API
- Add CORS configuration to backend
- Use error monitoring (Sentry, LogRocket, etc.)
- Keep dependencies updated

---

## Troubleshooting

### Common Issues

**"Invalid redirect URL"**
- Add redirect URL to Supabase dashboard: "Authentication" → "URL Configuration"

**"redirect_uri_mismatch" from Google**
- Add `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` to Google Cloud Console

**Backend not receiving data**
- Verify `NEXT_PUBLIC_BACKEND_API_URL` is set correctly
- Check browser console for CORS errors

**Infinite redirect loop**
- Check browser cookies are enabled
- Verify middleware configuration

See [SETUP.md](./SETUP.md) for more troubleshooting tips.

---

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Contributing

This is a template project. Feel free to:
- Fork and customize for your needs
- Report issues
- Submit improvements
- Share feedback

---

## License

This project is open source and available under the MIT License.

---

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js 16 Documentation](https://nextjs.org/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## Support

For setup assistance, see:
1. [SETUP.md](./SETUP.md) - Detailed setup instructions
2. [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Common operations
3. [ARCHITECTURE.md](./ARCHITECTURE.md) - How it works

---

## Acknowledgments

Built with:
- [Next.js](https://nextjs.org) by Vercel
- [Supabase](https://supabase.com) - Open source Firebase alternative
- [Tailwind CSS](https://tailwindcss.com) - Utility-first CSS framework
- [TypeScript](https://www.typescriptlang.org) - Typed JavaScript

---

## What's Next?

After setup, consider:
1. Customizing the UI to match your brand
2. Adding user profile editing functionality
3. Implementing email verification
4. Setting up analytics
5. Adding more OAuth providers
6. Creating admin dashboard
7. Implementing role-based access control

Happy coding!
