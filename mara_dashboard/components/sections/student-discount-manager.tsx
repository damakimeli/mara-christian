'use client'

import { useState } from 'react'
import { STUDENT_DISCOUNTS, STUDENTS } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, Edit2, Calendar } from 'lucide-react'

interface StudentDiscountManagerProps {
  schoolId: string
}

export function StudentDiscountManager({ schoolId }: StudentDiscountManagerProps) {
  const [filterType, setFilterType] = useState<string | null>(null)

  const schoolStudents = STUDENTS.filter(s => s.schoolId === schoolId)
  const studentIds = new Set(schoolStudents.map(s => s.id))

  const discounts = STUDENT_DISCOUNTS.filter(d => studentIds.has(d.studentId))

  const discountTypes = ['Sibling', 'Scholarship', 'Sponsor', 'Hardship'] as const

  const filteredDiscounts = filterType
    ? discounts.filter(d => d.discountType === filterType)
    : discounts

  const getDiscountColor = (type: string) => {
    switch (type) {
      case 'Scholarship':
        return 'bg-green-50 border-green-200'
      case 'Sibling':
        return 'bg-blue-50 border-blue-200'
      case 'Sponsor':
        return 'bg-purple-50 border-purple-200'
      case 'Hardship':
        return 'bg-amber-50 border-amber-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getDiscountBadgeColor = (type: string) => {
    switch (type) {
      case 'Scholarship':
        return 'bg-green-100 text-green-700'
      case 'Sibling':
        return 'bg-blue-100 text-blue-700'
      case 'Sponsor':
        return 'bg-purple-100 text-purple-700'
      case 'Hardship':
        return 'bg-amber-100 text-amber-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const isExpired = (expiryDate: string) => new Date(expiryDate) < new Date()

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-1">Student Discount Management</h3>
            <p className="text-sm text-muted-foreground">
              Manage tuition discounts for students across all categories
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Grant Discount
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={filterType === null ? 'default' : 'outline'}
            onClick={() => setFilterType(null)}
            className="text-sm"
          >
            All Discounts ({discounts.length})
          </Button>
          {discountTypes.map(type => {
            const count = discounts.filter(d => d.discountType === type).length
            return (
              <Button
                key={type}
                variant={filterType === type ? 'default' : 'outline'}
                onClick={() => setFilterType(type)}
                className="text-sm"
              >
                {type} ({count})
              </Button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        {filteredDiscounts.length === 0 ? (
          <Card className="bg-card p-12 border border-dashed border-border flex flex-col items-center justify-center">
            <p className="text-muted-foreground">No discounts found</p>
          </Card>
        ) : (
          filteredDiscounts.map(discount => {
            const student = STUDENTS.find(s => s.id === discount.studentId)
            const expired = isExpired(discount.expiryDate)

            return (
              <Card
                key={discount.id}
                className={`border p-4 ${getDiscountColor(discount.discountType)} ${
                  expired ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-foreground">{student?.name}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getDiscountBadgeColor(discount.discountType)}`}>
                        {discount.discountType}
                      </span>
                      {expired && (
                        <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700">
                          Expired
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Discount Amount</p>
                        <p className="font-semibold text-foreground">
                          {discount.percentage}% ({formatCurrency(discount.amount)})
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                        <p className="font-medium text-sm text-foreground">{formatDate(discount.startDate)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Expiry Date
                        </p>
                        <p className="font-medium text-sm text-foreground">{formatDate(discount.expiryDate)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Approved By</p>
                        <p className="font-medium text-sm text-foreground">{discount.approvedBy}</p>
                      </div>
                    </div>

                    <p className="text-sm text-foreground mt-3">
                      <strong>Reason:</strong> {discount.reason}
                    </p>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button variant="ghost" size="sm" className="gap-1">
                      <Edit2 className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>

      <Card className="bg-blue-50 border border-blue-200 p-4">
        <p className="text-sm text-blue-900">
          <strong>Discount Rules:</strong> Multiple discounts can be applied to the same student. The total
          discount cannot exceed 50% of the fee. Sponsor students (100% discount) cannot receive additional
          discounts.
        </p>
      </Card>
    </div>
  )
}
