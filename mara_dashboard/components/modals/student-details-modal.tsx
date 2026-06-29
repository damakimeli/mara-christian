'use client'

import { useEffect, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/utils'
import { apiFetch } from '@/lib/api'

interface StudentDetailsModalProps {
  studentId: string
  isOpen: boolean
  onClose: () => void
}

type StudentApi = {
  id: number
  admission_number: string
  first_name: string
  last_name: string
  class_name?: string
  grade_level?: string
  is_boarder: boolean
  is_sponsored: boolean
  is_active: boolean
  mean_grade?: string
  financial_by_term?: Array<{
    term_name: string
    academic_year: string
    total_payable_kes: string
    total_paid_kes: string
    balance_kes: string
  }> | null
}

export function StudentDetailsModal({ studentId, isOpen, onClose }: StudentDetailsModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [student, setStudent] = useState<StudentApi | null>(null)

  useEffect(() => {
    if (!isOpen || !studentId) {
      setStudent(null)
      return
    }
    let c = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch(`/students/${studentId}/`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed')
        if (!c) setStudent(json.data as StudentApi)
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
  }, [isOpen, studentId])

  if (!isOpen) return null

  const showFeesTab = student != null && student.financial_by_term != null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white dark:bg-card">
        <div className="sticky top-0 flex items-center justify-between border-b border-border bg-white dark:bg-card p-6">
          <h2 className="text-2xl font-bold text-foreground">Student details</h2>
          <button type="button" onClick={onClose} className="rounded p-1 transition-colors hover:bg-secondary">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="flex items-center gap-2 py-8 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading…
            </div>
          )}
          {error && <p className="text-destructive">{error}</p>}
          {student && !loading && (
            <Tabs defaultValue="info">
              <TabsList>
                <TabsTrigger value="info">Profile</TabsTrigger>
                {showFeesTab && <TabsTrigger value="fees">Fees by term</TabsTrigger>}
              </TabsList>
              <TabsContent value="info" className="space-y-4 pt-4">
                <div className="flex gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/20 text-xl font-bold text-primary">
                    {student.first_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">
                      {student.first_name} {student.last_name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Admission: <span className="font-mono">{student.admission_number}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Class: {student.class_name ?? '—'}{' '}
                      {student.grade_level ? `· ${student.grade_level}` : ''}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {student.is_boarder ? 'Boarder' : 'Day scholar'}
                      {student.is_sponsored ? ' · Sponsored' : ''} · {student.is_active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
              </TabsContent>
              {showFeesTab && (
                <TabsContent value="fees" className="pt-4">
                  {!student.financial_by_term?.length ? (
                    <p className="text-sm text-muted-foreground">
                      No fee data for this student for configured terms yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-md border">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="p-2 text-left">Term</th>
                            <th className="p-2 text-right">Payable</th>
                            <th className="p-2 text-right">Paid</th>
                            <th className="p-2 text-right">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {student.financial_by_term.map((row) => (
                            <tr key={row.term_name + row.academic_year} className="border-t border-border">
                              <td className="p-2">
                                {row.term_name} ({row.academic_year})
                              </td>
                              <td className="p-2 text-right">
                                {formatCurrency(Number.parseFloat(row.total_payable_kes) || 0)}
                              </td>
                              <td className="p-2 text-right">
                                {formatCurrency(Number.parseFloat(row.total_paid_kes) || 0)}
                              </td>
                              <td className="p-2 text-right font-medium">
                                {formatCurrency(Number.parseFloat(row.balance_kes) || 0)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </TabsContent>
              )}
            </Tabs>
          )}
          <div className="mt-6 flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
