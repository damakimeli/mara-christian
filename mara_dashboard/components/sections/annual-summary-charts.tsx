"use client"

import { useEffect, useState } from 'react'
import { AnnualSummaryYearPicker } from './annual-summary-year-picker'
import { apiFetch } from '@/lib/api'
import { Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend)

export function AnnualSummaryCharts() {
  const currentYear = new Date().getFullYear()
  const [years, setYears] = useState<number[]>([])
  const [selectedYears, setSelectedYears] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<any[]>([])

  // On mount, set available years and default selection (last 5 years)
  useEffect(() => {
    // You may want to fetch available years from API; here we assume 2018-current
    const y: number[] = []
    for (let i = currentYear; i >= 2018; --i) y.push(i)
    setYears(y)
    setSelectedYears(y.slice(0, 5).reverse()) // last 5 years ascending
  }, [currentYear])

  // Fetch data for selected years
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

  // Example: data = [{ year: 2022, total_students: 300, total_fees: 1000000, total_collected: 900000, net_profit: 200000 }, ...]
  const yearsSorted = data.map((d) => d.year)
  const students = data.map((d) => d.total_students)
  const fees = data.map((d) => d.total_fees)
  const collected = data.map((d) => d.total_collected)
  const netProfit = data.map((d) => d.net_profit)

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
          <Bar
            data={{
              labels: yearsSorted,
              datasets: [
                { label: 'Students', data: students, backgroundColor: '#2563eb' },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { display: false } } }}
          />
        </div>
        <div>
          <h3 className="font-semibold mb-2">Fees & Net Profit (Yearly)</h3>
          <Line
            data={{
              labels: yearsSorted,
              datasets: [
                { label: 'Total Fees', data: fees, borderColor: '#22c55e', backgroundColor: '#bbf7d0', tension: 0.3 },
                { label: 'Collected', data: collected, borderColor: '#2563eb', backgroundColor: '#dbeafe', tension: 0.3 },
                { label: 'Net Profit', data: netProfit, borderColor: '#f59e42', backgroundColor: '#fef3c7', tension: 0.3 },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { position: 'top' } } }}
          />
        </div>
      </div>
    </>
  )
}
