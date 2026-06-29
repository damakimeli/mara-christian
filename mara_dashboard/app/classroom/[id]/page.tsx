'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CLASSROOMS, FILES } from '@/lib/mock-data'
import { ArrowLeft, Users, BookOpen, FileText } from 'lucide-react'
import Link from 'next/link'

export default function ClassroomDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const classroomId = params.id as string

  const [classroom, setClassroom] = useState<any>(null)

  useEffect(() => {
    const found = CLASSROOMS.find(c => c.id === classroomId)
    setClassroom(found)
  }, [classroomId])

  if (!classroom) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex flex-col flex-1">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Classroom not found</p>
          </main>
        </div>
      </div>
    )
  }

  const classFiles = FILES.filter(f => f.classroomId === classroom.id)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Header />
        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => router.back()} className="gap-1">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{classroom.name}</h1>
              <p className="text-muted-foreground mt-1">{classroom.grade} • {classroom.teacherName}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total Students
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-foreground">{classroom.studentCount}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Class Coordinator</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-foreground">{classroom.teacherName}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-foreground">{classFiles.length}</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="students" className="space-y-4">
            <TabsList className="bg-secondary">
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="feed">Class Feed</TabsTrigger>
              <TabsTrigger value="files">Files & Resources</TabsTrigger>
            </TabsList>

            {/* Students Tab */}
            <TabsContent value="students" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Class Roster</CardTitle>
                  <CardDescription>Students enrolled in {classroom.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  {classroom.students && classroom.students.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-3 px-4 font-semibold">Name</th>
                            <th className="text-left py-3 px-4 font-semibold">Student ID</th>
                            <th className="text-left py-3 px-4 font-semibold">Type</th>
                            <th className="text-left py-3 px-4 font-semibold">Contact</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classroom.students.map((student: any) => (
                            <tr key={student.id} className="border-b border-border hover:bg-secondary/30">
                              <td className="py-3 px-4 font-medium">{student.name}</td>
                              <td className="py-3 px-4 text-xs">{student.studentID}</td>
                              <td className="py-3 px-4">
                                <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-semibold rounded">
                                  {student.type}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-xs">{student.phone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No students in this class yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Feed Tab */}
            <TabsContent value="feed" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Class Feed</CardTitle>
                  <CardDescription>Recent activity and announcements</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-secondary/50 rounded-lg border border-border">
                      <p className="text-sm text-muted-foreground italic">No feed items yet. Start by uploading resources or creating announcements.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Files Tab */}
            <TabsContent value="files" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Class Resources</CardTitle>
                  <CardDescription>Files and materials for {classroom.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  {classFiles.length > 0 ? (
                    <div className="space-y-2">
                      {classFiles.map(file => (
                        <div
                          key={file.id}
                          className="p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors flex items-center justify-between"
                        >
                          <div>
                            <p className="font-medium text-foreground">{file.name}</p>
                            <p className="text-xs text-muted-foreground">Uploaded by {file.uploadedBy}</p>
                          </div>
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                            {file.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No files uploaded yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
