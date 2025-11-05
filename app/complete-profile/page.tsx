/**
 * Registration Form Page
 * Collects address and phone number from new users
 * Submits data to backend API and updates Supabase user metadata
 */

'use client'

import { createClient } from '@/lib/supabase/client'
import { submitUserRegistration } from '@/lib/api/backend'
import type { RegistrationFormData, BackendUserPayload } from '@/types/user'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function CompleteProfilePage() {
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState<RegistrationFormData>({
    address: '',
    phone: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Not authenticated, redirect to home
        router.push('/')
        return
      }

      // Check if profile is already completed
      if (user.user_metadata?.profile_completed) {
        // Already completed, redirect to welcome
        router.push('/welcome')
        return
      }

      setUserEmail(user.email || null)
      setUserId(user.id)
    }

    checkAuth()
  }, [router, supabase.auth])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // Validate form data
      if (!formData.address.trim()) {
        setError('La dirección es requerida')
        setIsLoading(false)
        return
      }

      if (!formData.phone.trim()) {
        setError('El número de celular es requerido')
        setIsLoading(false)
        return
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setError('No se encontró el usuario. Por favor, inicia sesión nuevamente.')
        setIsLoading(false)
        return
      }

      // Prepare payload for backend API
      const payload: BackendUserPayload = {
        supabase_user_id: user.id,
        email: user.email || '',
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        google_id: user.user_metadata?.provider_id || user.user_metadata?.sub,
      }

      // Submit to backend API
      const backendResponse = await submitUserRegistration(payload)

      if (!backendResponse.success) {
        setError(backendResponse.error || 'Error al enviar los datos al servidor')
        setIsLoading(false)
        return
      }

      // Update Supabase user metadata to mark profile as completed
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          profile_completed: true,
          address: formData.address.trim(),
          phone: formData.phone.trim(),
        },
      })

      if (updateError) {
        console.error('Error updating user metadata:', updateError)
        setError('Datos guardados en el servidor, pero hubo un problema al actualizar tu perfil')
        setIsLoading(false)
        return
      }

      // Success - redirect to welcome page
      router.push('/welcome')
    } catch (err) {
      console.error('Error submitting form:', err)
      setError('Ocurrió un error inesperado. Por favor, inténtalo de nuevo.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-100 p-4">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Completa tu Perfil
          </h1>
          <p className="text-gray-600">
            {userEmail && (
              <span className="block text-sm">
                Registrado como: <span className="font-medium">{userEmail}</span>
              </span>
            )}
            Por favor, proporciona la siguiente información para completar tu registro
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Address Field */}
          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Dirección <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Ingresa tu dirección completa"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              required
              disabled={isLoading}
            />
          </div>

          {/* Phone Field */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Número de Celular <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+1 234 567 8900"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              required
              disabled={isLoading}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Guardando...
              </span>
            ) : (
              'Completar Registro'
            )}
          </button>
        </form>

        {/* Info Box */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Nota:</span> Esta información será enviada de forma segura
            a nuestro servidor y asociada a tu cuenta.
          </p>
        </div>
      </div>
    </div>
  )
}
