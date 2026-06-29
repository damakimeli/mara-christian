'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertCircle, Lock } from 'lucide-react'

interface PasswordProtectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  title?: string
  description?: string
}

const DIRECTOR_PASSWORD = 'director2024'

export function PasswordProtectionModal({
  isOpen,
  onClose,
  onSuccess,
  title = 'Sensitive Section Access',
  description = 'This section requires director authentication. Enter your password to proceed.',
}: PasswordProtectionModalProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    setTimeout(() => {
      if (password === DIRECTOR_PASSWORD) {
        sessionStorage.setItem('directorAuth', 'true')
        sessionStorage.setItem('directorAuthTime', Date.now().toString())
        setPassword('')
        setIsLoading(false)
        onSuccess()
        onClose()
      } else {
        setError('Incorrect password. Please try again.')
        setPassword('')
        setIsLoading(false)
      }
    }, 500)
  }

  const handleClose = () => {
    setPassword('')
    setError('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Director Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              disabled={isLoading}
              autoFocus
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !password}>
              {isLoading ? 'Verifying...' : 'Unlock Access'}
            </Button>
          </div>
        </form>

        <p className="text-xs text-muted-foreground text-center pt-2">
          For demo: Use password &quot;director2024&quot;
        </p>
      </DialogContent>
    </Dialog>
  )
}
