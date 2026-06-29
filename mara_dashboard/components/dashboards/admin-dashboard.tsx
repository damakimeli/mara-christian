'use client'

import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/lib/context'
import { StudentDirectory } from '@/components/sections/student-directory'
import { ClassesOverview } from '@/components/sections/classes-overview'
import { StudentDetailsModal } from '@/components/modals/student-details-modal'

export function AdminDashboard() {
  const appContext = useApp()
  const [activeTab, setActiveTab] = useState('students')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted || !appContext) return null

  const { schoolId, user } = appContext
  const effectiveSchoolId = schoolId ?? (user?.school != null ? String(user.school) : null)

  if (!effectiveSchoolId) return null

  return (
    <div className="space-y-6">
      <div className="border border-blue-200 rounded-lg p-6">
        <h3 className="text-2xl font-bold text-white mb-2">Administrator Dashboard</h3>
        <p className="text-white 800">
          Manage students, classrooms, and school records efficiently.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="students">Student Directory</TabsTrigger>
          <TabsTrigger value="classes">Classes</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-4">
          <StudentDirectory
            schoolId={effectiveSchoolId}
            onStudentClick={setSelectedStudentId}
          />
        </TabsContent>

        <TabsContent value="classes" className="space-y-4">
          <ClassesOverview schoolId={effectiveSchoolId} />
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
