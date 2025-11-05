/**
 * TypeScript types for user data and authentication
 */

import { User } from '@supabase/supabase-js'

/**
 * User metadata stored in Supabase
 */
export interface UserMetadata {
  profile_completed?: boolean
  address?: string
  phone?: string
}

/**
 * Extended user type with typed metadata
 */
export interface AppUser extends User {
  user_metadata: UserMetadata
}

/**
 * Registration form data structure
 */
export interface RegistrationFormData {
  address: string
  phone: string
}

/**
 * Backend API payload for user registration
 */
export interface BackendUserPayload {
  supabase_user_id: string
  email: string
  address: string
  phone: string
  google_id?: string
}

/**
 * Backend API response
 */
export interface BackendApiResponse {
  success: boolean
  message?: string
  error?: string
}
