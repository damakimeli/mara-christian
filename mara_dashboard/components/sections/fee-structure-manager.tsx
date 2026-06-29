'use client'

import { useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Edit2, Plus, Check, X } from 'lucide-react'
import { apiJson } from '@/lib/api'

type FeeStructure = {
  id: number
  term: string
  term_name?: string
  school: string
  boarder_total_kes: number
  day_scholar_total_kes: number
}

type Term = { id: string; name: string }

interface FeeStructureManagerProps {
  schoolId: string
}

export function FeeStructureManager({ schoolId }: FeeStructureManagerProps) {
  const [structures, setStructures] = useState<FeeStructure[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValues, setEditValues] = useState<Record<number, { boarder_total_kes: string; day_scholar_total_kes: string }>>({})
  const [savingId, setSavingId] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newForm, setNewForm] = useState({ term: '', boarder_total_kes: '', day_scholar_total_kes: '' })
  const [newSaving, setNewSaving] = useState(false)
  const [newError, setNewError] = useState<string | null>(null)
  const [terms, setTerms] = useState<Term[]>([])
  const [schoolName, setSchoolName] = useState<string | null>(null)

  useEffect(() => {
    async function loadStructures() {
      setLoading(true)
      setError(null)
      try {
        const data = await apiJson<FeeStructure[]>(`/fee-structures/?school=${schoolId}`)
        setStructures(data)
      } catch (e: any) {
        setError(e.message || 'Failed to load fee structures')
      } finally {
        setLoading(false)
      }
    }
    loadStructures()
  }, [schoolId])

  useEffect(() => {
    async function loadTerms() {
      try {
        const data = await apiJson<any[]>(`/terms/?school=${schoolId}`)
        setTerms(data.map((t: any) => ({ id: String(t.id), name: t.name })))
      } catch {}
    }
    if (showNew) loadTerms()
  }, [schoolId, showNew])

  useEffect(() => {
    async function loadSchool() {
      try {
        const data = await apiJson<any>(`/schools/${schoolId}/`)
        setSchoolName(data.name || String(schoolId))
      } catch {
        setSchoolName(String(schoolId))
      }
    }
    loadSchool()
  }, [schoolId])

  function startEditing(structure: FeeStructure) {
    setEditingId(structure.id)
    setEditValues(prev => ({
      ...prev,
      [structure.id]: {
        boarder_total_kes: String(structure.boarder_total_kes),
        day_scholar_total_kes: String(structure.day_scholar_total_kes),
      },
    }))
    setSaveError(null)
  }

  function cancelEditing() {
    setEditingId(null)
    setSaveError(null)
  }

  function handleEditChange(id: number, field: string, value: string) {
    setEditValues(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }))
  }

  async function saveEdit(structure: FeeStructure) {
    setSavingId(structure.id)
    setSaveError(null)
    try {
      const vals = editValues[structure.id]
      await apiJson(`/fee-structures/${structure.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boarder_total_kes: vals.boarder_total_kes,
          day_scholar_total_kes: vals.day_scholar_total_kes,
        }),
      })
      setStructures(prev =>
        prev.map(s =>
          s.id === structure.id
            ? {
                ...s,
                boarder_total_kes: Number(vals.boarder_total_kes),
                day_scholar_total_kes: Number(vals.day_scholar_total_kes),
              }
            : s
        )
      )
      setEditingId(null)
    } catch (e: any) {
      setSaveError(e.message || 'Failed to save')
    } finally {
      setSavingId(null)
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Loading fee structures...</div>
  }
  if (error) {
    return <div className="p-8 text-center text-destructive">{error}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div />
        <Dialog open={showNew} onOpenChange={setShowNew}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Structure
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form
              onSubmit={async e => {
                e.preventDefault()
                setNewSaving(true)
                setNewError(null)
                try {
                  if (!newForm.term || !newForm.boarder_total_kes || !newForm.day_scholar_total_kes) {
                    setNewError('All fields are required')
                    setNewSaving(false)
                    return
                  }
                  await apiJson('/fee-structures/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      school: schoolId,
                      term: newForm.term,
                      boarder_total_kes: newForm.boarder_total_kes,
                      day_scholar_total_kes: newForm.day_scholar_total_kes,
                    }),
                  })
                  setShowNew(false)
                  setNewForm({ term: '', boarder_total_kes: '', day_scholar_total_kes: '' })
                } catch (e: any) {
                  setNewError(e.message || 'Failed to create structure')
                } finally {
                  setNewSaving(false)
                }
              }}
              className="flex flex-col gap-3"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Term</label>
                <select
                  className="border rounded p-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  value={newForm.term}
                  onChange={e => setNewForm(f => ({ ...f, term: e.target.value }))}
                  required
                >
                  <option value="">Select term…</option>
                  {terms.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Boarder Fee (KES)</label>
                  <input
                    type="number"
                    className="border rounded p-2 w-full"
                    value={newForm.boarder_total_kes}
                    onChange={e => setNewForm(f => ({ ...f, boarder_total_kes: e.target.value }))}
                    required
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Day Scholar Fee (KES)</label>
                  <input
                    type="number"
                    className="border rounded p-2 w-full"
                    value={newForm.day_scholar_total_kes}
                    onChange={e => setNewForm(f => ({ ...f, day_scholar_total_kes: e.target.value }))}
                    required
                  />
                </div>
              </div>
              {newError && <div className="text-destructive text-sm">{newError}</div>}
              <div className="flex gap-2 mt-2">
                <Button type="submit" disabled={newSaving} className="gap-1">
                  <Plus className="h-4 w-4" /> Create
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowNew(false)} disabled={newSaving}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {structures.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No fee structures found.</div>
        ) : (
          structures.map((structure) => (
            <Card key={structure.id} className="bg-card border border-border p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-foreground text-lg">
                    Term: {structure.term_name || structure.term || '-'}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    School: {schoolName || structure.school || '-'}
                  </p>
                </div>
                <Dialog
                  open={editingId === structure.id}
                  onOpenChange={open => open ? startEditing(structure) : cancelEditing()}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEditing(structure)}
                      className="gap-1"
                      aria-label="Edit Fee Structure"
                    >
                      <Edit2 className="h-4 w-4" /> Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <form
                      onSubmit={async e => {
                        e.preventDefault()
                        await saveEdit(structure)
                      }}
                      className="flex flex-col gap-4"
                    >
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="block text-sm font-medium mb-1">Boarder Fee (KES)</label>
                          <input
                            type="number"
                            className="border rounded p-2 w-full"
                            value={editValues[structure.id]?.boarder_total_kes || ''}
                            onChange={e => handleEditChange(structure.id, 'boarder_total_kes', e.target.value)}
                            disabled={savingId === structure.id}
                            required
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-medium mb-1">Day Scholar Fee (KES)</label>
                          <input
                            type="number"
                            className="border rounded p-2 w-full"
                            value={editValues[structure.id]?.day_scholar_total_kes || ''}
                            onChange={e => handleEditChange(structure.id, 'day_scholar_total_kes', e.target.value)}
                            disabled={savingId === structure.id}
                            required
                          />
                        </div>
                      </div>
                      {saveError && (
                        <div className="text-destructive text-sm mb-2">{saveError}</div>
                      )}
                      <div className="flex gap-2 mt-2">
                        <Button type="submit" size="sm" variant="outline" disabled={savingId === structure.id} className="gap-1">
                          <Check className="h-4 w-4" /> Save
                        </Button>
                        <Button type="button" size="sm" variant="ghost" onClick={cancelEditing} disabled={savingId === structure.id} className="gap-1">
                          <X className="h-4 w-4" /> Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mb-4">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-xs uppercase text-muted-foreground">
                      <th className="py-2 px-3 font-semibold">Type</th>
                      <th className="py-2 px-3 font-semibold">Fee (KES)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-secondary transition-colors">
                      <td className="py-3 px-3 font-medium">Boarder</td>
                      <td className="py-3 px-3 text-lg font-bold text-white">
                        {formatCurrency(structure.boarder_total_kes)}
                      </td>
                    </tr>
                    <tr className="hover:bg-secondary transition-colors">
                      <td className="py-3 px-3 font-medium">Day Scholar</td>
                      <td className="py-3 px-3 text-lg font-bold text-white">
                        {formatCurrency(structure.day_scholar_total_kes)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

export default FeeStructureManager