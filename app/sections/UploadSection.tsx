'use client'

import React, { useRef, useState } from 'react'
import { FiUploadCloud, FiFileText, FiX, FiLoader } from 'react-icons/fi'

interface UploadSectionProps {
  jobDescription: string
  setJobDescription: (v: string) => void
  files: File[]
  setFiles: (f: File[]) => void
  hiringManagerEmail: string
  setHiringManagerEmail: (v: string) => void
  timezone: string
  setTimezone: (v: string) => void
  availability: string
  setAvailability: (v: string) => void
  duration: number
  setDuration: (v: number) => void
  onScreen: () => void
  screening: boolean
}

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Asia/Kolkata',
  'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney', 'Pacific/Auckland',
]

const AVAILABILITY_OPTIONS = [
  '9:00 AM - 12:00 PM',
  '10:00 AM - 1:00 PM',
  '1:00 PM - 5:00 PM',
  '9:00 AM - 5:00 PM',
  '2:00 PM - 6:00 PM',
]

const DURATION_OPTIONS = [30, 45, 60, 90]

export default function UploadSection({
  jobDescription, setJobDescription, files, setFiles,
  hiringManagerEmail, setHiringManagerEmail,
  timezone, setTimezone, availability, setAvailability,
  duration, setDuration, onScreen, screening,
}: UploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles) return
    const accepted = Array.from(newFiles).filter(f =>
      f.type === 'application/pdf' ||
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.name.endsWith('.pdf') || f.name.endsWith('.docx')
    )
    setFiles([...files, ...accepted])
  }

  const removeFile = (idx: number) => {
    setFiles(files.filter((_, i) => i !== idx))
  }

  const canSubmit = jobDescription.trim().length > 0 && files.length > 0 && hiringManagerEmail.trim().length > 0 && !screening

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Job Description */}
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-6">
          <label className="block text-sm font-semibold text-[hsl(160,35%,8%)] mb-2">Job Description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here. Include required skills, experience levels, certifications, and any must-have qualifications..."
            className="w-full h-52 resize-none rounded-[0.875rem] border border-[hsl(160,28%,88%)] bg-white/50 backdrop-blur-sm px-4 py-3 text-sm text-[hsl(160,35%,8%)] placeholder:text-[hsl(160,25%,40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)] transition-all"
          />
        </div>

        {/* Resume Upload */}
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-[hsl(160,35%,8%)]">Candidate Resumes</label>
            {files.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[hsl(45,95%,50%)] text-[hsl(160,35%,8%)]">
                {files.length} file{files.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div
            className={`relative h-36 border-2 border-dashed rounded-[0.875rem] flex flex-col items-center justify-center cursor-pointer transition-all ${dragOver ? 'border-[hsl(160,85%,35%)] bg-[hsl(160,85%,35%)]/5' : 'border-[hsl(160,28%,88%)] hover:border-[hsl(160,85%,35%)]/50'}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
          >
            <FiUploadCloud className="w-8 h-8 text-[hsl(160,85%,35%)] mb-2" />
            <p className="text-sm text-[hsl(160,25%,40%)]">Drag & drop or click to upload</p>
            <p className="text-xs text-[hsl(160,25%,40%)] mt-1">PDF or DOCX files</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mt-3 max-h-28 overflow-y-auto space-y-1.5">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs bg-[hsl(160,30%,93%)] rounded-lg px-3 py-1.5">
                  <FiFileText className="w-3.5 h-3.5 text-[hsl(160,85%,35%)] shrink-0" />
                  <span className="truncate flex-1 text-[hsl(160,35%,8%)]">{f.name}</span>
                  <button onClick={(e) => { e.stopPropagation(); removeFile(i) }} className="text-[hsl(160,25%,40%)] hover:text-[hsl(0,84%,60%)] transition-colors">
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Config Bar */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[hsl(160,35%,8%)] mb-1.5">Hiring Manager Email *</label>
            <input
              type="email"
              value={hiringManagerEmail}
              onChange={(e) => setHiringManagerEmail(e.target.value)}
              placeholder="manager@company.com"
              className="w-full rounded-lg border border-[hsl(160,28%,88%)] bg-white/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)] transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[hsl(160,35%,8%)] mb-1.5">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-[hsl(160,28%,88%)] bg-white/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)] transition-all"
            >
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[hsl(160,35%,8%)] mb-1.5">Availability Window</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-lg border border-[hsl(160,28%,88%)] bg-white/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)] transition-all"
            >
              {AVAILABILITY_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[hsl(160,35%,8%)] mb-1.5">Interview Duration</label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full rounded-lg border border-[hsl(160,28%,88%)] bg-white/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)] transition-all"
            >
              {DURATION_OPTIONS.map(d => <option key={d} value={d}>{d} minutes</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="flex justify-center">
        <button
          onClick={onScreen}
          disabled={!canSubmit}
          className="flex items-center gap-2 bg-[hsl(160,85%,35%)] hover:bg-[hsl(160,85%,30%)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-8 py-3.5 rounded-[0.875rem] shadow-lg shadow-[hsl(160,85%,35%)]/20 transition-all text-sm"
        >
          {screening ? (
            <>
              <FiLoader className="w-4 h-4 animate-spin" />
              Screening Candidates...
            </>
          ) : (
            'Screen & Rank Candidates'
          )}
        </button>
      </div>

      {/* Skeleton Loading */}
      {screening && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-6 space-y-4">
          <div className="animate-pulse space-y-3">
            <div className="h-5 bg-[hsl(160,25%,90%)] rounded-lg w-1/3" />
            <div className="h-3 bg-[hsl(160,25%,90%)] rounded-lg w-full" />
            <div className="h-3 bg-[hsl(160,25%,90%)] rounded-lg w-5/6" />
            <div className="grid grid-cols-4 gap-3 mt-4">
              {[1,2,3,4].map(n => (
                <div key={n} className="h-16 bg-[hsl(160,25%,90%)] rounded-lg" />
              ))}
            </div>
            <div className="h-3 bg-[hsl(160,25%,90%)] rounded-lg w-2/3 mt-2" />
            <div className="h-3 bg-[hsl(160,25%,90%)] rounded-lg w-4/5" />
          </div>
          <p className="text-xs text-center text-[hsl(160,25%,40%)]">Analyzing resumes and ranking candidates — this may take a moment...</p>
        </div>
      )}
    </div>
  )
}
