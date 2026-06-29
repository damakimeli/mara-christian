'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { StudentFeesUpdated } from '@/components/sections/student-fees-updated'
import { SchoolExpensesUpdated } from '@/components/sections/school-expenses-updated'
import ExpenseAddForm from '@/components/sections/expense-add-form'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { ExpenseTable } from '@/components/sections/expense-table'
import { FinancialSummary } from '@/components/sections/financial-summary'
import { StudentDetailsModal } from '@/components/modals/student-details-modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { Settings, Users, GraduationCap, Layers } from 'lucide-react'
import { Card } from '@/components/ui/card'

export function DirectorDashboard() {
  const appContext = useApp()
  const [activeTab, setActiveTab] = useState('summary')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted || !appContext) return null

  const { schoolId, user, role } = appContext
  const effectiveSchoolId = schoolId ?? (user?.school != null ? String(user.school) : null)
  const summarySchoolId = role === 'director' && !schoolId && !user?.school ? null : effectiveSchoolId

  const welcomeName =
    role === 'accountant'
      ? 'Accountant'
      : role === 'director'
        ? 'Director'
        : role === 'admin'
          ? 'Administrator'
          : 'Team'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-6 flex-1">
          <h3 className="text-2xl font-bold text-primary mb-2">Welcome, {welcomeName}</h3>
          <p className="text-muted-foreground">
            Financial overview and school management. Use the school selector in the header to focus on one school or
            view all schools (directors).
          </p>
        </div>
        {(role === 'director' || role === 'admin') && (
          <Link href="/director-settings" className="shrink-0">
            <Button className="gap-2 w-full lg:w-auto">
              <Settings className="h-4 w-4" />
              Users &amp; access
            </Button>
          </Link>
        )}
      </div>

      {user && (
        <Card className="p-4 border-border">
          <h4 className="text-sm font-semibold text-foreground mb-3">Your account</h4>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-muted-foreground">Username</dt>
              <dd className="font-medium text-foreground">{user.username}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium text-foreground">{user.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-medium text-foreground">
                {`${user.first_name} ${user.last_name}`.trim() || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium text-foreground capitalize">{user.role}</dd>
            </div>
          </dl>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/students" className="flex flex-col items-center text-center gap-2 h-full">
            <GraduationCap className="h-8 w-8 text-primary" />
            <h4 className="font-semibold text-foreground">Students</h4>
            <p className="text-xs text-muted-foreground">Manage student records & admissions</p>
          </Link>
        </Card>
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/teachers" className="flex flex-col items-center text-center gap-2 h-full">
            <Users className="h-8 w-8 text-primary" />
            <h4 className="font-semibold text-foreground">Teachers</h4>
            <p className="text-xs text-muted-foreground">Manage staff & qualifications</p>
          </Link>
        </Card>
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/classes" className="flex flex-col items-center text-center gap-2 h-full">
            <Layers className="h-8 w-8 text-primary" />
            <h4 className="font-semibold text-foreground">Classes</h4>
            <p className="text-xs text-muted-foreground">Manage class assignments</p>
          </Link>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="summary">Financial Summary</TabsTrigger>
          <TabsTrigger value="fees">Student Fees</TabsTrigger>
          <TabsTrigger value="expenses">School Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4">
          <FinancialSummary schoolId={summarySchoolId} />
        </TabsContent>

        <TabsContent value="fees" className="space-y-4">
          <StudentFeesUpdated
            schoolId={effectiveSchoolId}
            onStudentClick={setSelectedStudentId}
          />
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">School Expenses</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="default">Add Expense</Button>
              </DialogTrigger>
              <DialogContent showCloseButton>
                <ExpenseAddForm schoolId={summarySchoolId} />
              </DialogContent>
            </Dialog>
          </div>
          <ExpenseTable schoolId={summarySchoolId} />
          <SchoolExpensesUpdated schoolId={summarySchoolId} />
        </TabsContent>
      </Tabs>

      <StudentDetailsModal
        studentId={selectedStudentId || ''}
        isOpen={!!selectedStudentId}
        onClose={() => setSelectedStudentId(null)}
      />
    </div>
  )
}
