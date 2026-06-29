/** Matches backend finance visibility (director, admin, accountant). */
export function canViewFinancial(role: string | null): boolean {
  return role === 'director' || role === 'admin' || role === 'accountant'
}

export function canManageStudents(role: string | null): boolean {
  return role === 'director' || role === 'admin'
}

export function canManageTeachers(role: string | null): boolean {
  return role === 'director' || role === 'admin'
}
