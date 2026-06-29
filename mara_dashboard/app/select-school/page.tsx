'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Building2, Loader2 } from 'lucide-react'
import { useApp } from '@/lib/context'
import { API_BASE } from '@/lib/config'

type SchoolApi = {
  id: number
  code: string
  name: string
  level_label: string
  sort_order: number
  is_active: boolean
}

const levelColors: Record<string, { bg: string; border: string; text: string }> = {
  Primary: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
  Secondary: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
  University: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
}

export default function SelectSchoolPage() {
  const router = useRouter()
  const { accessToken, setSchoolId, logout } = useApp()
  const [schools, setSchools] = useState<SchoolApi[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!accessToken) {
      router.replace('/login')
      return
    }
    let c = false
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/schools/`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed to load schools')
        if (!c) setSchools(json.data as SchoolApi[])
      } catch (e) {
        if (!c) setError(e instanceof Error ? e.message : 'Error')
      } finally {
        if (!c) setLoading(false)
      }
    }
    load()
    return () => {
      c = true
    }
  }, [accessToken, router])

  const handleSchoolSelect = (s: SchoolApi) => {
    setSchoolId(String(s.id), s.name)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-semibold text-foreground mb-2">Select School</h2>
          <p className="text-muted-foreground">Choose which school to manage.</p>
        </div>

        {loading && (
          <div className="flex justify-center py-12 text-muted-foreground gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            Loading schools…
          </div>
        )}

        {error && <p className="text-center text-destructive">{error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schools.map((school) => {
              const level = school.level_label || 'School'
              const colors = levelColors[level] ?? levelColors.Primary
              return (
                <Card
                  key={school.id}
                  className={`border-2 cursor-pointer transition-all hover:shadow-lg ${colors.bg} ${colors.border}`}
                  onClick={() => handleSchoolSelect(school)}
                >
                  <CardHeader className="text-center">
                    <div
                      className={`w-14 h-14 bg-white rounded-lg flex items-center justify-center mx-auto mb-4 border-2 ${colors.border}`}
                    >
                      <Building2 className={`h-7 w-7 ${colors.text}`} />
                    </div>
                    <CardTitle className={colors.text}>{school.name}</CardTitle>
                    <CardDescription>{level}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={() => handleSchoolSelect(school)}
                    >
                      Select
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            Skip (director consolidated)
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await logout()
              router.push('/login')
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </div>
  )
}
