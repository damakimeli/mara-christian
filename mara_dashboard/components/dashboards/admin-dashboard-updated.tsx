'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/lib/context'
import { StudentDirectory } from '@/components/sections/student-directory'
import { ClassesOverview } from '@/components/sections/classes-overview'
import { StudentDetailsModal } from '@/components/modals/student-details-modal'

export function AdminDashboardUpdated() {
  const { schoolId } = useApp()
  const [activeTab, setActiveTab] = useState('students')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)

  if (!schoolId) return null

  return (
    <div className="space-y-6">
      <div className=" border-blue-200 rounded-lg p-6">
        <h3 className="text-2xl font-bold text-blue-900 mb-2">Administrator Dashboard</h3>
        <p className="text-blue-800">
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
            schoolId={schoolId}
            onStudentClick={setSelectedStudentId}
          />
        </TabsContent>

        <TabsContent value="classes" className="space-y-4">
          <ClassesOverview schoolId={schoolId} />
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
