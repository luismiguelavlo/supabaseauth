import GoogleSignInButton from '@/components/auth/GoogleSignInButton'

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenido
          </h1>
          <p className="text-gray-600">
            Inicia sesión o regístrate con tu cuenta de Google
          </p>
        </div>

        {/* Authentication Sections */}
        <div className="space-y-8">
          {/* Login Section */}
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-800">
              Iniciar Sesión
            </h2>
            <p className="text-sm text-gray-600">
              ¿Ya tienes una cuenta? Inicia sesión aquí
            </p>
            <GoogleSignInButton mode="signin" className="w-full" />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">o</span>
            </div>
          </div>

          {/* Register Section */}
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-800">
              Registrarse
            </h2>
            <p className="text-sm text-gray-600">
              ¿Nuevo usuario? Crea tu cuenta
            </p>
            <GoogleSignInButton mode="signup" className="w-full" />
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Nota:</span> Ambos botones utilizan
            autenticación de Google. Si eres un usuario nuevo, se te pedirá que
            completes tu perfil después del registro.
          </p>
        </div>
      </div>
    </div>
  )
}
