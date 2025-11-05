'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

interface RefreshButtonProps {
  className?: string
  children?: React.ReactNode
}

export default function RefreshButton({ className = '', children }: RefreshButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleClick = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={className}
    >
      {children ?? (isPending ? 'Actualizando…' : 'Actualizar')}
    </button>
  )
}

