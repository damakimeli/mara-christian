'use client'

import { useState, useEffect, useCallback } from 'react'

export function useLocalData<T>(key: string, initialData: T[]) {
  const [data, setData] = useState<T[]>(initialData)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    if (typeof window === 'undefined') return
    
    const stored = localStorage.getItem(key)
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch (error) {
        console.error(`[v0] Failed to parse ${key}:`, error)
        setData(initialData)
      }
    }
  }, [key, initialData])

  const saveData = useCallback(
    (newData: T[]) => {
      setData(newData)
      if (isMounted) {
        localStorage.setItem(key, JSON.stringify(newData))
      }
    },
    [key, isMounted]
  )

  const addRecord = useCallback(
    (record: T) => {
      const newData = [...data, record]
      saveData(newData)
      return record
    },
    [data, saveData]
  )

  const updateRecord = useCallback(
    (id: string, updates: Partial<T>) => {
      const newData = data.map((item: any) =>
        item.id === id ? { ...item, ...updates } : item
      )
      saveData(newData)
    },
    [data, saveData]
  )

  const deleteRecord = useCallback(
    (id: string) => {
      const newData = data.filter((item: any) => item.id !== id)
      saveData(newData)
    },
    [data, saveData]
  )

  const exportToJSON = useCallback(() => {
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${key}-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [data, key])

  return {
    data,
    isMounted,
    addRecord,
    updateRecord,
    deleteRecord,
    saveData,
    exportToJSON,
  }
}
