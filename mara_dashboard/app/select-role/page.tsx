'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Shield, Users, BookOpen } from 'lucide-react'

export default function SelectRolePage() {
  const router = useRouter()

  const roles = [
    {
      id: 'director',
      name: 'Director',
      description: 'Financial management and school overview',
      icon: Shield,
      color: 'bg-red-50 border-red-200',
      textColor: 'text-red-700',
      iconBg: 'bg-red-100',
    },
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Student records and classroom management',
      icon: Users,
      color: 'bg-blue-50 border-blue-200',
      textColor: 'text-blue-700',
      iconBg: 'bg-blue-100',
    },
    {
      id: 'teacher',
      name: 'Office',
      description: 'Classroom content and student progress',
      icon: BookOpen,
      color: 'bg-green-50 border-green-200',
      textColor: 'text-green-700',
      iconBg: 'bg-green-100',
    },
  ]

  const handleRoleSelect = (roleId: string) => {
    sessionStorage.setItem('role', roleId)
    router.push('/select-school')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2">Mara Christian Academy</h1>
          <p className="text-lg text-muted-foreground">School Management System</p>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-2">Demo role picker (offline)</h2>
          <p className="text-muted-foreground mb-3">
            For real access, use{' '}
            <Link href="/login" className="text-primary font-medium underline">
              Sign in
            </Link>{' '}
            with your API user (roles come from the server).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon
            return (
              <Card
                key={role.id}
                className={`border-2 cursor-pointer transition-all hover:shadow-lg ${role.color}`}
                onClick={() => handleRoleSelect(role.id)}
              >
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 ${role.iconBg} rounded-lg flex items-center justify-center mx-auto mb-4`}>
                    <Icon className={`h-8 w-8 ${role.textColor}`} />
                  </div>
                  <CardTitle className={role.textColor}>{role.name}</CardTitle>
                  <CardDescription>{role.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => handleRoleSelect(role.id)}>
                    Select Role
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>© 2026 Mara Christian Academy. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
