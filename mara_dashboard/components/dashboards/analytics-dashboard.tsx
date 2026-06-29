'use client'

import { ANNUAL_SUMMARIES, STUDENT_FEES, EXPENSES } from '@/lib/mock-data'
import { formatCurrency } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Users, DollarSign } from 'lucide-react'

interface AnalyticsDashboardProps {
  schoolId: string
}

export function AnalyticsDashboard({ schoolId }: AnalyticsDashboardProps) {
  const summaries = ANNUAL_SUMMARIES.filter(s => s.schoolId === schoolId).sort((a, b) => a.year - b.year)

  if (!summaries || summaries.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800 font-semibold">No annual summary data available</p>
        <p className="text-yellow-700 text-sm mt-2">Analytics will appear once financial data is recorded for the year</p>
      </div>
    )
  }

  const currentYear = summaries[summaries.length - 1]
  const previousYear = summaries.length > 1 ? summaries[summaries.length - 2] : null

  const calculateYoYChange = (current: number, previous: number | null) => {
    if (!previous) return 0
    return ((current - previous) / previous) * 100
  }

  const collectionChange = previousYear
    ? calculateYoYChange(currentYear.collectionRate, previousYear.collectionRate)
    : 0

  const profitChange = previousYear
    ? calculateYoYChange(currentYear.netProfit, previousYear.netProfit)
    : 0

  const studentChange = previousYear
    ? calculateYoYChange(currentYear.studentCount, previousYear.studentCount)
    : 0

  const getChangeColor = (change: number) => (change >= 0 ? 'text-green-600' : 'text-red-600')
  const getChangeIcon = (change: number) =>
    change >= 0 ? (
      <TrendingUp className="h-4 w-4" />
    ) : (
      <TrendingDown className="h-4 w-4" />
    )

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-6">
        <h3 className="text-2xl font-bold text-primary mb-2">Analytics & Insights</h3>
        <p className="text-muted-foreground">
          Year-over-year financial performance and operational metrics
        </p>
      </div>

      {/* Year-over-Year Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-muted-foreground uppercase">Collection Rate</p>
            <div className={`flex items-center gap-1 ${getChangeColor(collectionChange)}`}>
              {getChangeIcon(collectionChange)}
              <span className="text-xs font-bold">{Math.abs(collectionChange).toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-primary">{currentYear.collectionRate.toFixed(1)}%</p>
          <p className="text-xs text-muted-foreground mt-2">
            YoY: {previousYear ? previousYear.collectionRate.toFixed(1) : 'N/A'}%
          </p>
        </Card>

        <Card className="bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-muted-foreground uppercase">Net Profit</p>
            <div className={`flex items-center gap-1 ${getChangeColor(profitChange)}`}>
              {getChangeIcon(profitChange)}
              <span className="text-xs font-bold">{Math.abs(profitChange).toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(currentYear.netProfit)}</p>
          <p className="text-xs text-muted-foreground mt-2">
            YoY: {previousYear ? formatCurrency(previousYear.netProfit) : 'N/A'}
          </p>
        </Card>

        <Card className="bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-muted-foreground uppercase">Student Count</p>
            <div className={`flex items-center gap-1 ${getChangeColor(studentChange)}`}>
              {getChangeIcon(studentChange)}
              <span className="text-xs font-bold">{Math.abs(studentChange).toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground">{currentYear.studentCount}</p>
          <p className="text-xs text-muted-foreground mt-2">
            YoY: {previousYear ? previousYear.studentCount : 'N/A'}
          </p>
        </Card>

        <Card className="bg-card border border-border p-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase mb-3">Expense Ratio</p>
          <p className="text-3xl font-bold text-orange-600">
            {((currentYear.totalExpenses / currentYear.totalFeesCollected) * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-muted-foreground mt-2">Of collected fees</p>
        </Card>
      </div>

      {/* Financial Trend Analysis */}
      <Card className="bg-card border border-border p-6">
        <h4 className="font-semibold text-foreground mb-6">Annual Financial Summary</h4>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">Year</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Fees Payable</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Fees Collected</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Total Expenses</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Net Profit</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Collection %</th>
              </tr>
            </thead>
            <tbody>
              {summaries.map((summary, idx) => {
                const isLatest = idx === summaries.length - 1
                return (
                  <tr
                    key={summary.id}
                    className={`border-b border-border ${isLatest ? 'bg-primary/5' : ''}`}
                  >
                    <td className="py-3 px-4 font-medium text-foreground">{summary.year}</td>
                    <td className="text-right py-3 px-4 text-foreground">
                      {formatCurrency(summary.totalFeesPayable)}
                    </td>
                    <td className="text-right py-3 px-4 text-green-600 font-medium">
                      {formatCurrency(summary.totalFeesCollected)}
                    </td>
                    <td className="text-right py-3 px-4 text-foreground">
                      {formatCurrency(summary.totalExpenses)}
                    </td>
                    <td className="text-right py-3 px-4 text-green-600 font-semibold">
                      {formatCurrency(summary.netProfit)}
                    </td>
                    <td className="text-right py-3 px-4 font-medium">{summary.collectionRate.toFixed(1)}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-green-50 border border-green-200 p-6">
          <h5 className="font-semibold text-green-900 mb-3">Growth Areas</h5>
          <ul className="space-y-2 text-sm text-green-800">
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span>Collection rate improved by {(collectionChange > 0 ? '+' : '')}{collectionChange.toFixed(1)}%</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span>Student enrollment increased by {studentChange.toFixed(1)}%</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span>Net profit increased to {formatCurrency(currentYear.netProfit)}</span>
            </li>
          </ul>
        </Card>

        <Card className="bg-blue-50 border border-blue-200 p-6">
          <h5 className="font-semibold text-blue-900 mb-3">Key Metrics</h5>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold mt-0.5">•</span>
              <span>
                Average fee per student: {formatCurrency(currentYear.totalFeesPayable / currentYear.studentCount)}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold mt-0.5">•</span>
              <span>
                Average expense per student: {formatCurrency(currentYear.totalExpenses / currentYear.studentCount)}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold mt-0.5">•</span>
              <span>
                Outstanding balance: {formatCurrency(currentYear.totalFeesPayable - currentYear.totalFeesCollected)}
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
