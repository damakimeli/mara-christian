"use client"


import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { apiFetch } from "@/lib/api"
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories"
import { fetchCurrentTermId } from "@/lib/terms"
import { fetchSchools } from "@/lib/schools"


export default function ExpenseAddForm({ schoolId }: { schoolId: string }) {
  const [form, setForm] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('expenseAddForm');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Files cannot be persisted, always start empty
        return { ...parsed, files: [] };
      }
    }
    return { category: '', amount_kes: '', description: '', files: [] };
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const { files, ...persist } = form;
      window.localStorage.setItem('expenseAddForm', JSON.stringify(persist));
    }
  }, [form]);
  const [saving, setSaving] = useState(false)
  // const [termId, setTermId] = useState<number | null>(null)
  const [selectedSchool, setSelectedSchool] = useState<string>(schoolId || '')
  const [schools, setSchools] = useState<Array<{ id: string; name: string }>>([])

  useEffect(() => {
    async function loadSchools() {
      if (!schoolId) {
        const list = await fetchSchools()
        setSchools(list)
      }
    }
    loadSchools()
  }, [schoolId])



  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, files } = e.target as any
    if (name === "file" && files && files.length > 0) {
      setForm((f) => ({ ...f, files: [...f.files, ...Array.from(files)] }))
    } else {
      setForm((f) => ({ ...f, [name]: value }))
    }
  }

  const handleRemoveFile = (index: number) => {
    setForm((f) => ({ ...f, files: f.files.filter((_, i) => i !== index) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.category || !form.amount_kes || !(schoolId || selectedSchool)) {
      toast.error("Category, amount, and school are required")
      return
    }
    if (!form.description || form.description.trim() === "") {
      toast.error("Description is required and cannot be blank")
      return
    }
    setSaving(true)
    try {
      const data = new FormData()
      data.append("category", form.category)
      data.append("amount_kes", form.amount_kes)
      data.append("description", form.description)
      // data.append("term", String(termId))
      if (schoolId) data.append("school", schoolId)
      form.files.forEach((file) => data.append("evidence", file))
      const res = await apiFetch("/expenses/", {
        method: "POST",
        body: data,
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error?.message || "Failed to add expense")
      toast.success("Expense added")
      setForm({ category: '', amount_kes: '', description: '', files: [] })
      if (typeof window !== 'undefined') window.localStorage.removeItem('expenseAddForm');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6 max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-xl font-bold mb-2">Add Expense</h2>
        {!schoolId && (
          <div className="space-y-2">
            <Label htmlFor="school">School</Label>
            <select
              id="school"
              name="school"
              value={selectedSchool}
              onChange={e => setSelectedSchool(e.target.value)}
              required
              className="w-full border rounded p-2 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="" className="bg-card text-foreground">Select school…</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id} className="bg-card text-foreground">
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="space-y-2">
          {/* Debug info for troubleshooting */}
          {/* <div className="p-2 mb-2 rounded bg-yellow-50 text-xs text-yellow-900 border border-yellow-200"> */}
            {/* <div><b>Debug Info:</b></div>
            <div>schoolId (from context): <span className="font-mono">{String(schoolId)}</span></div>
            <div>selectedSchool (local): <span className="font-mono">{String(selectedSchool)}</span></div> */}
            {/* <div>termId (fetched): <span className="font-mono">{String(termId)}</span></div> */}
          {/* </div> */}
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="w-full border rounded p-2 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="" className="bg-card text-foreground">Select category…</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value} className="bg-card text-foreground">
                {cat.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount_kes">Amount</Label>
          <Input id="amount_kes" name="amount_kes" type="number" value={form.amount_kes} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <textarea id="description" name="description" className="w-full border rounded p-2" value={form.description} onChange={handleChange} />
        </div>



        {/* Term ID field removed as per user request */}
        <div className="space-y-2">
          <Label htmlFor="file">Attachments (optional)</Label>
          <Input id="file" name="file" type="file" accept="image/*,application/pdf" multiple onChange={handleChange} />
          {form.files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {form.files.map((file, idx) => (
                <li key={idx} className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{file.name}</span>
                  <Button type="button" size="sm" variant="ghost" onClick={() => handleRemoveFile(idx)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {form.files.length > 0 && (
          <div className="space-y-2">
            <Label>Preview</Label>
            {form.files.map((file, idx) => (
              <div key={idx} className="mb-2">
                {file.type.startsWith("image/") ? (
                  <img src={URL.createObjectURL(file)} alt={file.name} className="max-h-40 rounded border" />
                ) : file.type === "application/pdf" ? (
                  <embed src={URL.createObjectURL(file)} type="application/pdf" className="w-full h-40 border rounded" />
                ) : (
                  <span>{file.name}</span>
                )}
              </div>
            ))}
          </div>
        )}
        <Button type="submit" disabled={saving || !form.category || !form.amount_kes || (!schoolId && !selectedSchool)} className="w-full">{saving ? "Saving…" : "Add Expense"}</Button>
      </form>
    </Card>
  );
}
