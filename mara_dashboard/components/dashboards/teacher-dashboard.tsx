'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/context'
import { CLASSROOMS, FILES } from '@/lib/mock-data'
import { BookOpen, Plus, Users } from 'lucide-react'
import Link from 'next/link'

export function TeacherDashboard() {
  const appContext = useApp()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted || !appContext) return null

  const { schoolId } = appContext

  const myClassrooms = CLASSROOMS.filter(c => c.schoolId === schoolId)
  const myFiles = FILES.filter(f => f.schoolId === schoolId && f.classroomId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Teacher Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your classrooms and student progress</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">My Classrooms</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{myClassrooms.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {myClassrooms.reduce((sum, c) => sum + c.studentCount, 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Uploaded Files</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{myFiles.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* My Classrooms */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Classrooms</CardTitle>
              <CardDescription>Manage your assigned classes</CardDescription>
            </div>
            <Button className="gap-1">
              <Plus className="h-4 w-4" />
              Add Class
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClassrooms.length > 0 ? (
              myClassrooms.map(classroom => (
                <Link
                  key={classroom.id}
                  href={`/classroom/${classroom.id}`}
                >
                  <Card className="cursor-pointer hover:border-primary hover:shadow-md transition-all">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-foreground">{classroom.name}</h4>
                          <p className="text-sm text-muted-foreground">{classroom.grade}</p>
                        </div>
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Students:</span>
                          <span className="font-medium text-foreground">{classroom.studentCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Teacher:</span>
                          <span className="font-medium text-foreground">{classroom.teacherName}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No classrooms assigned</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Files */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Resources</CardTitle>
              <CardDescription>Recently uploaded files and resources</CardDescription>
            </div>
            <Button variant="outline" className="gap-1">
              <Plus className="h-4 w-4" />
              Upload File
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {myFiles.length > 0 ? (
            <div className="space-y-2">
              {myFiles.slice(0, 5).map(file => (
                <div
                  key={file.id}
                  className="p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Uploaded by {file.uploadedBy}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                    {file.type}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No files uploaded yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
