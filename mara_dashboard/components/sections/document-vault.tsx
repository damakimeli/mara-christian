'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { API_BASE } from '@/lib/config'
import { STUDENTS } from '@/lib/mock-data'
import { apiJson } from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Lock, Download, Trash2, Plus } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

interface DocumentVaultProps {
  studentId: string
  schoolId: string
}

export function DocumentVault({ studentId, schoolId }: DocumentVaultProps) {
    const { toast } = useToast();
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const student = STUDENTS.find(s => s.id === studentId)
  const [documents, setDocuments] = useState<any[]>([])
  const [loadingDocs, setLoadingDocs] = useState(false)
  const documentTypes = [
    { label: 'Midterm Results', value: 'midterm' },
    { label: 'Disciplinary Letter', value: 'disciplinary' },
    { label: 'Medical Record', value: 'medical' },
    { label: 'Other', value: 'other' },
  ] as const;
  const [uploadType, setUploadType] = useState<string>(documentTypes[0].value);

  async function fetchDocuments() {
    setLoadingDocs(true)
    try {
      const docs = await apiJson<any[]>(`/student-documents/?student=${studentId}`)
      setDocuments(docs)
    } catch (e) {
      setDocuments([])
    } finally {
      setLoadingDocs(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId])

  const filteredDocuments = selectedType
    ? documents.filter(d => d.documentType === selectedType)
    : documents

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-1">Document Vault</h3>
            <p className="text-sm text-muted-foreground">
              {student?.name}'s confidential document storage
            </p>
          </div>
          <Button onClick={() => setShowUploadForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={selectedType === null ? 'default' : 'outline'}
            onClick={() => setSelectedType(null)}
            className="text-sm"
          >
            All Documents ({documents.length})
          </Button>
          {documentTypes.map(type => {
            const count = documents.filter(d => d.documentType === type.value).length
            return (
              <Button
                key={type.value}
                variant={selectedType === type.value ? 'default' : 'outline'}
                onClick={() => setSelectedType(type.value)}
                className="text-sm"
              >
                {type.label} ({count})
              </Button>
            )
          })}
        </div>

        <div className="space-y-3">
          {loadingDocs ? (
            <Card className="bg-card p-12 border border-dashed border-border flex flex-col items-center justify-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Loading documents…</p>
            </Card>
          ) : filteredDocuments.length === 0 ? (
            <Card className="bg-card p-12 border border-dashed border-border flex flex-col items-center justify-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No documents found</p>
            </Card>
          ) : (
            filteredDocuments.map(doc => {
              // Defensive: fallback for uploader and date
              const uploader = doc.uploadedBy || doc.uploaded_by || 'Unknown';
              let dateStr = '';
              if (doc.uploadDate || doc.uploaded_at) {
                const dateVal = doc.uploadDate || doc.uploaded_at;
                const dateObj = new Date(dateVal);
                dateStr = isNaN(dateObj.getTime()) ? '' : dateObj.toLocaleDateString('en-KE');
              }
              return (
                <Card key={doc.id} className="bg-card border border-border p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{doc.fileName}</h4>
                          {doc.confidential && (
                            <Lock className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {doc.documentType} • Uploaded by {uploader}{dateStr ? ` on ${dateStr}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={async () => {
                          if (!window.confirm('Are you sure you want to delete this document?')) return;
                          try {
                            const token = typeof window !== 'undefined' ? sessionStorage.getItem('access') : null;
                            const headers: Record<string, string> = {};
                            if (token) headers['Authorization'] = `Bearer ${token}`;
                            const resp = await fetch(`${API_BASE}/student-documents/${doc.id}/`, {
                              method: 'DELETE',
                              headers,
                            });
                            if (!resp.ok) throw new Error('Failed to delete document');
                            fetchDocuments();
                          } catch (err) {
                            alert('Failed to delete document');
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={showUploadForm} onOpenChange={setShowUploadForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={async e => {
              e.preventDefault()
              setUploading(true)
              setUploadError(null)
              try {
                if (!uploadFile) throw new Error('No file selected')
                if (!uploadTitle.trim()) throw new Error('Title is required')
                const formData = new FormData()
                formData.append('student', studentId)
                formData.append('doc_type', uploadType)
                formData.append('title', uploadTitle)
                formData.append('file', uploadFile)
                const token = typeof window !== 'undefined' ? sessionStorage.getItem('access') : null;
                const headers: Record<string, string> = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const resp = await fetch(`${API_BASE}/student-documents/`, {
                  method: 'POST',
                  headers,
                  body: formData,
                })
                if (!resp.ok) throw new Error('Failed to upload document')
                setShowUploadForm(false)
                setUploadFile(null)
                setUploadTitle('')
                setUploadType(documentTypes[0].value)
                fetchDocuments()
                toast({
                  title: 'Upload Successful',
                  description: 'Document dossier uploaded successfully.',
                  duration: 4000,
                });
              } catch (err: any) {
                setUploadError(err.message || 'Failed to upload document')
              } finally {
                setUploading(false)
              }
            }}
          >
            <div>
              <label className="block text-sm font-medium mb-1">Document Type</label>
              <select
                className="border rounded p-2 w-full"
                value={uploadType}
                onChange={e => setUploadType(e.target.value)}
                required
              >
                {documentTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                className="border rounded p-2 w-full"
                value={uploadTitle}
                onChange={e => setUploadTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">File</label>
              <input
                type="file"
                className="border rounded p-2 w-full"
                onChange={e => setUploadFile(e.target.files?.[0] || null)}
                required
              />
            </div>
            {uploadError && <div className="text-destructive text-sm">{uploadError}</div>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowUploadForm(false)} disabled={uploading}>Cancel</Button>
              <Button type="submit" disabled={uploading || !uploadFile || !uploadTitle.trim()} className="gap-1">
                {uploading ? 'Uploading…' : 'Upload'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}