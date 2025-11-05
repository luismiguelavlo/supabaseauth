/**
 * Sign-out route handler
 * Handles user logout and redirects to home page
 */

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()

  // Sign out the user
  await supabase.auth.signOut()

  // Redirect to home page
  const origin = new URL(request.url).origin
  return NextResponse.redirect(`${origin}`)
}
