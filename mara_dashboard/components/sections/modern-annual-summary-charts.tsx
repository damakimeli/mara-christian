"use client"

import { useEffect, useState } from 'react'
import { AnnualSummaryYearPicker } from './annual-summary-year-picker'
import { apiFetch } from '@/lib/api'
import { Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { AreaChart, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Area, Bar, Line, CartesianGrid } from 'recharts'

export function ModernAnnualSummaryCharts() {
  const currentYear = new Date().getFullYear()
  const [years, setYears] = useState<number[]>([])
  const [selectedYears, setSelectedYears] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const y: number[] = []
    for (let i = currentYear; i >= 2018; --i) y.push(i)
    setYears(y)
    setSelectedYears(y.slice(0, 5).reverse())
  }, [currentYear])

  useEffect(() => {
    if (!selectedYears.length) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const results: any[] = []
        for (const year of selectedYears) {
          const res = await apiFetch(`/dashboard/annual/?academic_year=${year}`)
          const json = await res.json()
          if (!json.success) throw new Error(json.error?.message || `Failed for year ${year}`)
          results.push({ year, ...json.data })
        }
        if (!cancelled) setData(results)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [selectedYears])

  if (loading) return <div className="flex items-center gap-2 text-muted-foreground py-8"><Loader2 className="h-5 w-5 animate-spin" /> Loading annual summary…</div>
  if (error) return <Card className="p-4 border-destructive/50 text-destructive">{error}</Card>
  if (!data || data.length === 0) return <div className="text-muted-foreground">No annual data available.</div>

  return (
    <>
      <AnnualSummaryYearPicker
        years={years}
        selectedYears={selectedYears}
        onChange={ys => setSelectedYears(ys.length === 2 ? years.filter(y => y >= Math.min(...ys) && y <= Math.max(...ys)) : ys)}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="font-semibold mb-2">Total Students (Yearly)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="year" />
              <YAxis allowDecimals={false} />
              <CartesianGrid strokeDasharray="3 3" />
              <Tooltip />
              <Area type="monotone" dataKey="total_students" stroke="#2563eb" fillOpacity={1} fill="url(#colorStudents)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Fees & Net Profit (Yearly)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_fees" fill="#22c55e" name="Total Fees" />
              <Bar dataKey="total_collected" fill="#2563eb" name="Collected" />
              <Bar dataKey="net_profit" fill="#f59e42" name="Net Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}
