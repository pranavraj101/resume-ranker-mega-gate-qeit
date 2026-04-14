'use client'

import React from 'react'
import { FiShield } from 'react-icons/fi'

interface HeaderProps {
  useSampleData: boolean
  setUseSampleData: (v: boolean) => void
}

export default function Header({ useSampleData, setUseSampleData }: HeaderProps) {
  return (
    <header className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md px-8 py-5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[0.875rem] bg-[hsl(160,85%,35%)] flex items-center justify-center">
          <FiShield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[hsl(160,35%,8%)]">RecruitScreen AI</h1>
          <p className="text-xs text-[hsl(160,25%,40%)]">Intelligent Recruitment Screening & Scheduling</p>
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <span className="text-sm text-[hsl(160,25%,40%)] font-medium">Sample Data</span>
        <div className="relative">
          <input
            type="checkbox"
            checked={useSampleData}
            onChange={(e) => setUseSampleData(e.target.checked)}
            className="sr-only"
          />
          <div className={`w-10 h-5 rounded-full transition-colors ${useSampleData ? 'bg-[hsl(160,85%,35%)]' : 'bg-[hsl(160,25%,85%)]'}`} />
          <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${useSampleData ? 'translate-x-5' : 'translate-x-0'}`} />
        </div>
      </label>
    </header>
  )
}
