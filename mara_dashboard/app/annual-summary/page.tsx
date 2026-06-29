'use client'


import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { FinancialSummary } from '@/components/sections/financial-summary'
import { ModernAnnualSummaryCharts } from '@/components/sections/modern-annual-summary-charts'

export default function AnnualSummaryPage() {
  const [isMounted, setIsMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return null
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* <div className="flex items-center gap-2 mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground ml-2">Director’s Intelligence Suite</h1>
        </div> */}

        {/* Demographic, Financial, Operations Boxes (cards only for summary, not for whole page) */}
        <section className="mb-12">
          <FinancialSummary schoolId={null} />
        </section>

        {/* Annual Summary Section with modern charts */}
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-2">Annual Summary (Year-over-Year)</h2>
          <p className="text-muted-foreground mb-6">Compare key metrics across years to guide long-term growth.</p>
          <ModernAnnualSummaryCharts />
        </section>
      </div>
    </div>
  )
}
