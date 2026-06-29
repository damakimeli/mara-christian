import type { AuthUser } from '@/lib/context'

export function effectiveSchoolId(
  sessionSchoolId: string | null,
  user: AuthUser | null
): string | null {
  if (sessionSchoolId) return sessionSchoolId
  if (user?.school != null && user.school !== undefined) return String(user.school)
  return null
}
