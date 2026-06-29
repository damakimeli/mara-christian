import { AppShell } from '@/components/layout/app-shell';

export default function ExpensesLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
