'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { apiFetch } from '@/lib/api'
import { Loader2 } from 'lucide-react'

interface SchoolExpensesProps {
  schoolId: string | null
}

type Row = { category: string; total_kes: string }
type Block = {
  school_id: number
  school_name: string
  school_code: string
  categories: Row[]
}

export function SchoolExpensesUpdated({ schoolId }: SchoolExpensesProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])

  useEffect(() => {
    let c = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const q = schoolId ? `?school=${encodeURIComponent(schoolId)}` : ''
        const res = await apiFetch(`/dashboard/expenses-by-category/${q}`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed')
        const d = json.data
        if (Array.isArray(d) && d.length > 0 && d[0] && typeof d[0] === 'object' && 'categories' in d[0]) {
          setBlocks(d as Block[])
          setRows([])
        } else if (Array.isArray(d)) {
          setRows(d as Row[])
          setBlocks([])
        } else {
          setRows([])
          setBlocks([])
        }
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
  }, [schoolId])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading expenses…
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-destructive">Expenses: {error}</Card>
  }

  const renderList = (list: Row[], key: string) => (
    <div key={key} className="space-y-2">
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">No expense data for the current term.</p>
      ) : (
        list.map((r) => (
          <div
            key={r.category}
            className="flex justify-between items-center py-2 border-b border-border last:border-0"
          >
            <span className="text-sm capitalize">{r.category.replace(/_/g, ' ')}</span>
            <span className="font-medium">{formatCurrency(Number.parseFloat(r.total_kes) || 0)}</span>
          </div>
        ))
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>School Expenses (by category)</CardTitle>
          <CardDescription>Totals by category for the current active term.</CardDescription>
        </CardHeader>
        <CardContent>
          {blocks.length > 0
            ? blocks.map((b, i) => (
                <div key={i} className="mb-6 last:mb-0">
                  {b.school_name && <h4 className="font-medium mb-2">{b.school_name}</h4>}
                  {renderList(b.categories ?? [], `b-${i}`)}
                </div>
              ))
            : renderList(rows, 'single')}
        </CardContent>
      </Card>
    </div>
  )
}
