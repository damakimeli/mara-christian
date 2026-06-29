'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/context'

export default function Home() {
  const router = useRouter()
  const { isLoaded, accessToken } = useApp()

  useEffect(() => {
    if (!isLoaded) return
    if (accessToken) {
      router.replace('/dashboard')
    } else {
      router.replace('/login')
    }
  }, [isLoaded, accessToken, router])

  return null
}
