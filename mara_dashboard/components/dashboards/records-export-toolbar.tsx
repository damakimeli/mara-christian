'use client'

import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { apiDownload } from '@/lib/api'

interface Props {
  schoolId: string | null
}

export function RecordsExportToolbar({ schoolId }: Props) {
  if (!schoolId) {
    return (
      <p className="text-xs text-muted-foreground">
        Select a school from the header menu to enable Excel/PDF exports.
      </p>
    )
  }

  const q = `?school=${encodeURIComponent(schoolId)}`

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium text-muted-foreground mr-2">Export records:</span>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/students/${q}&format=xlsx`, `students-${schoolId}.xlsx`)}
      >
        <Download className="h-4 w-4" />
        Students (Excel)
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/students/${q}&format=pdf`, `students-${schoolId}.pdf`)}
      >
        <Download className="h-4 w-4" />
        Students (PDF)
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/payments/${q}&format=xlsx`, `payments-${schoolId}.xlsx`)}
      >
        Payments (Excel)
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/payments/${q}&format=pdf`, `payments-${schoolId}.pdf`)}
      >
        Payments (PDF)
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/teachers/${q}&format=xlsx`, `teachers-${schoolId}.xlsx`)}
      >
        Teachers (Excel)
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => apiDownload(`/exports/students/template/`, 'student_import_template.xlsx')}
      >
        Import template
      </Button>
    </div>
  )
}
