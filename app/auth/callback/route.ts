/**
 * OAuth callback route handler
 * Handles the redirect from Supabase OAuth (Google authentication)
 * Distinguishes between new users and existing users
 */

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()

    // Exchange the code for a session
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('Error exchanging code for session:', error)
      return NextResponse.redirect(`${origin}?error=auth_failed`)
    }

    if (data.user) {
      // Check if user has completed their profile
      const profileCompleted = data.user.user_metadata?.profile_completed === true

      if (profileCompleted) {
        // Existing user - redirect to welcome page
        return NextResponse.redirect(`${origin}/welcome`)
      } else {
        // New user - redirect to profile completion form
        return NextResponse.redirect(`${origin}/complete-profile`)
      }
    }
  }

  // If no code or something went wrong, redirect to home
  return NextResponse.redirect(`${origin}?error=no_code`)
}
