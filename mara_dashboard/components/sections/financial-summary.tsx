'use client'

import { useEffect, useState } from 'react'
import { Users, TrendingUp, DollarSign, AlertCircle, Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { apiFetch } from '@/lib/api'

type SingleSummary = {
  school?: { id: number; name: string; code: string }
  term?: { id: number; name: string; academic_year: string } | null
  demographics: {
    total_students: number
    boarders: number
    day_scholars: number
    sponsored_students: number
    total_teachers: number
    total_classes: number
  }
  finance: {
    total_fees_payable_kes: string
    total_fees_collected_kes: string
    outstanding_arrears_kes: string
  }
  operations: {
    total_expenses_kes: string
    net_profit_kes: string
  }
  currency: string
}

interface FinancialSummaryProps {
  /** Numeric school id from API, or null for director consolidated (all schools). */
  schoolId: string | null
}

export function FinancialSummary({ schoolId }: FinancialSummaryProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [single, setSingle] = useState<SingleSummary | null>(null)
  const [multi, setMulti] = useState<SingleSummary[] | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const q = schoolId ? `?school=${encodeURIComponent(schoolId)}` : ''
        const res = await apiFetch(`/dashboard/summary/${q}`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed to load summary')
        const d = json.data
        if (d.consolidated && Array.isArray(d.schools)) {
          if (!cancelled) setMulti(d.schools as SingleSummary[])
          setSingle(null)
        } else {
          if (!cancelled) setSingle(d as SingleSummary)
          setMulti(null)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [schoolId])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading summary…
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-6 border-destructive/50 text-destructive">
        Could not load financial summary: {error}. You may need a director, admin, or accountant role to view this
        data.
      </Card>
    )
  }

  const blocks: SingleSummary[] = multi ?? (single ? [single] : [])

  return (
    <div className="space-y-8">
      {blocks.map((block, idx) => {
        const title = block.school?.name ?? `School ${idx + 1}`
        const d = block.demographics
        const f = block.finance
        const payable = Number.parseFloat(f.total_fees_payable_kes) || 0
        const collected = Number.parseFloat(f.total_fees_collected_kes) || 0
        const remaining = Number.parseFloat(f.outstanding_arrears_kes) || 0
        const collectionRate = payable > 0 ? (collected / payable) * 100 : 0

        const summaryData = [
          {
            label: 'Total Students',
            value: String(d.total_students),
            breakdown: `Boarders: ${d.boarders} | Day: ${d.day_scholars} | Sponsored: ${d.sponsored_students} | Teachers: ${d.total_teachers} | Classes: ${d.total_classes}`,
            icon: Users,
            color: 'bg-primary/10 text-primary',
          },
          {
            label: 'Total Fees Payable',
            value: formatCurrency(payable),
            breakdown: block.term ? `${block.term.name} (${block.term.academic_year})` : 'No active term',
            icon: DollarSign,
            color: 'bg-green-100 text-green-700',
          },
          {
            label: 'Fees Collected',
            value: formatCurrency(collected),
            breakdown: `${collectionRate.toFixed(1)}% of total payable`,
            icon: TrendingUp,
            color: 'bg-blue-100 text-blue-700',
          },
          {
            label: 'Outstanding Arrears',
            value: formatCurrency(remaining),
            breakdown: `${block.operations ? `Net: ${formatCurrency(Number.parseFloat(block.operations.net_profit_kes) || 0)}` : ''}`,
            icon: AlertCircle,
            color: 'bg-amber-100 text-amber-700',
          },
        ]

        return (
          <div key={block.school?.id ?? idx} className="space-y-4">
            {blocks.length > 1 && (
              <h3 className="text-lg font-semibold text-foreground border-b pb-2">{title}</h3>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryData.map((item) => {
                const Icon = item.icon
                return (
                  <Card key={item.label} className="bg-card p-6 border border-border">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg ${item.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{item.label}</p>
                    <p className="text-2xl font-bold text-foreground mb-3">{item.value}</p>
                    <p className="text-xs text-muted-foreground">{item.breakdown}</p>
                  </Card>
                )
              })}
            </div>
            {block.operations && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                <Card className="p-4">
                  Total expenses (term):{' '}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(Number.parseFloat(block.operations.total_expenses_kes) || 0)}
                  </span>
                </Card>
                <Card className="p-4">
                  Net (collected − expenses):{' '}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(Number.parseFloat(block.operations.net_profit_kes) || 0)}
                  </span>
                </Card>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
