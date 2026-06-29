import type { LucideIcon } from 'lucide-react'
import { BarChart3, GraduationCap, LayoutDashboard, Layers, Settings, Users, DollarSign, ReceiptText, BookOpen } from 'lucide-react'

export type NavSlug =
  | 'dashboard'
  | 'teachers'
  | 'students'
  | 'classes'
  | 'annual-summary'
  | 'fees-balances'
  | 'expenses'
  | 'fee-structures'
  | 'dossiers'
  | 'director-settings'
  | 'user-management'

export type NavItemDef = {
  slug: NavSlug
  href: string
  label: string
  icon: LucideIcon
  /** Roles that may ever see this item (server still enforces APIs). */
  roles: string[]
}

export const NAV_ITEMS: NavItemDef[] = [
  { slug: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['director', 'admin', 'accountant', 'teacher', 'staff'] },
  { slug: 'teachers', href: '/teachers', label: 'Teachers', icon: Users, roles: ['director', 'admin', 'accountant'] },
  { slug: 'students', href: '/students', label: 'Students', icon: GraduationCap, roles: ['director', 'admin', 'accountant', 'teacher', 'staff'] },
  { slug: 'classes', href: '/classes', label: 'Classes', icon: Layers, roles: ['director', 'admin', 'accountant', 'teacher', 'staff'] },
  { slug: 'annual-summary', href: '/annual-summary', label: 'Annual summary', icon: BarChart3, roles: ['director', 'admin', 'accountant'] },
  { slug: 'fees-balances', href: '/fees-balances', label: 'Fees & Balances', icon: DollarSign, roles: ['director', 'admin', 'accountant'] },
  { slug: 'expenses', href: '/expenses', label: 'Expenses', icon: ReceiptText, roles: ['director', 'admin', 'accountant'] },
  { slug: 'fee-structures', href: '/fee-structures', label: 'Fee Structures', icon: DollarSign, roles: ['director', 'admin'] },
  { slug: 'dossiers', href: '/dossiers', label: 'Student Dossiers', icon: BookOpen, roles: ['director', 'admin', 'accountant'] },
  { slug: 'director-settings', href: '/director-settings', label: 'Users & access', icon: Settings, roles: ['director', 'admin'] },
  { slug: 'user-management', href: '/user-management', label: 'User Management', icon: Users, roles: ['director', 'admin'] },
]

const ROLE_DEFAULT_SLUGS: Record<string, NavSlug[]> = {
  director: ['dashboard', 'teachers', 'students', 'classes', 'annual-summary', 'fees-balances', 'expenses', 'fee-structures', 'dossiers', 'director-settings'],
  admin: ['dashboard', 'teachers', 'students', 'classes', 'annual-summary', 'fees-balances', 'expenses', 'fee-structures', 'dossiers', 'director-settings'],
  accountant: ['dashboard', 'teachers', 'students', 'classes', 'annual-summary', 'fees-balances', 'expenses', 'dossiers'],
  teacher: ['dashboard', 'students', 'classes'],
  staff: ['dashboard', 'students'],
}

function normalizeSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.map((x) => String(x))
}

/**
 * Visible sidebar entries: optional per-user nav_slugs from Django (subset of role defaults).
 */
export function visibleNavItems(role: string | null, navSlugs: string[] | null | undefined): NavItemDef[] {
  const r = role ?? 'staff'
  const allowedSlugs = new Set(ROLE_DEFAULT_SLUGS[r] ?? ROLE_DEFAULT_SLUGS.staff)
  const custom = normalizeSlugs(navSlugs)
  const useSlugs =
    custom.length > 0 ? custom.filter((s) => allowedSlugs.has(s as NavSlug)) : [...allowedSlugs]

  const slugSet = new Set(useSlugs)
  return NAV_ITEMS.filter((item) => item.roles.includes(r) && slugSet.has(item.slug))
}

export function rolePortalLabel(role: string | null): string {
  switch (role) {
    case 'director':
      return 'Director portal'
    case 'admin':
      return 'Administrator'
    case 'teacher':
      return 'Teacher dashboard'
    case 'accountant':
      return 'Accountant portal'
    case 'staff':
      return 'Staff portal'
    default:
      return 'Dashboard'
  }
}
