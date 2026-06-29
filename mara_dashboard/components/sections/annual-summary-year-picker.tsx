"use client"

import { useState } from 'react'

export function AnnualSummaryYearPicker({
  years,
  selectedYears,
  onChange,
}: {
  years: number[]
  selectedYears: number[]
  onChange: (years: number[]) => void
}) {
  const [range, setRange] = useState(false)
  const [start, setStart] = useState(selectedYears[0])
  const [end, setEnd] = useState(selectedYears[selectedYears.length - 1])

  function handleSingleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const y = Number(e.target.value)
    setStart(y)
    setEnd(y)
    onChange([y])
  }

  function handleRangeChange(e: React.ChangeEvent<HTMLSelectElement>, which: 'start' | 'end') {
    const y = Number(e.target.value)
    if (which === 'start') {
      setStart(y)
      onChange([y, end].sort((a, b) => a - b))
    } else {
      setEnd(y)
      onChange([start, y].sort((a, b) => a - b))
    }
  }

  return (
    <div className="flex items-center gap-2 mb-4">
      <label className="text-sm text-muted-foreground">Year(s):</label>
      <select
        className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        value={range ? start : selectedYears[0]}
        onChange={e => range ? handleRangeChange(e, 'start') : handleSingleChange(e)}
      >
        {years.map(y => (
          <option key={y} value={y} className="bg-card text-foreground">{y}</option>
        ))}
      </select>
      {range && (
        <>
          <span className="mx-1">to</span>
          <select
            className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={end}
            onChange={e => handleRangeChange(e, 'end')}
          >
            {years.map(y => (
              <option key={y} value={y} className="bg-card text-foreground">{y}</option>
            ))}
          </select>
        </>
      )}
      <button
        type="button"
        className="ml-2 text-xs underline text-primary"
        onClick={e => {
          e.preventDefault();
          setRange(r => !r)
          if (!range) onChange([start, end].sort((a, b) => a - b))
          else onChange([start])
        }}
      >
        {/* {range ? 'Single year' : 'Year range'} */}
      </button>
    </div>
  )
}
