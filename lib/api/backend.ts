/**
 * Backend API utility for submitting user registration data
 */

import type { BackendUserPayload, BackendApiResponse } from '@/types/user'

/**
 * Submits user registration data to the backend API
 * @param payload User data to submit
 * @returns API response
 */
export async function submitUserRegistration(
  payload: BackendUserPayload
): Promise<BackendApiResponse> {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL

  if (!backendUrl) {
    console.error('Backend API URL is not configured')
    return {
      success: false,
      error: 'Backend API URL is not configured. Please set NEXT_PUBLIC_BACKEND_API_URL in your environment variables.',
    }
  }

  try {
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return {
        success: false,
        error: errorData.message || `HTTP error! status: ${response.status}`,
      }
    }

    const data = await response.json()
    return {
      success: true,
      message: data.message || 'User registration submitted successfully',
    }
  } catch (error) {
    console.error('Error submitting user registration:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}
