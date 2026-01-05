'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

// 1. Define the interface for the props
interface AuthGuardProps {
  children: React.ReactNode;
}

// 2. Apply the interface to the component
export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      router.push('/auth/login')
    } else {
      setIsAuthorized(true)
    }
  }, [router])

  if (!isAuthorized) {
    return null
  }

  return <>{children}</>
}