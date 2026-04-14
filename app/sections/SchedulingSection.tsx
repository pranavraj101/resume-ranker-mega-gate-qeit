'use client'

import React from 'react'
import { FiCalendar, FiClock, FiUser, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi'

interface ScheduledInterview {
  candidate_name: string
  candidate_email: string
  interview_date: string
  interview_time: string
  duration_minutes: number
  timezone: string
  hiring_manager: string
  calendar_event_id: string
  status: string
}

interface Conflict {
  candidate_name: string
  reason: string
  suggested_alternatives: string[]
}

interface SchedulingSectionProps {
  scheduledInterviews: ScheduledInterview[]
  conflicts: Conflict[]
  totalScheduled: number
  totalConflicts: number
  scheduleSummary: string
  onReset: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

export default function SchedulingSection({
  scheduledInterviews, conflicts, totalScheduled, totalConflicts, scheduleSummary, onReset,
}: SchedulingSectionProps) {
  return (
    <div className="space-y-5">
      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 text-center">
          <p className="text-2xl font-bold text-[hsl(160,85%,35%)]">{totalScheduled ?? 0}</p>
          <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Interviews Scheduled</p>
        </div>
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 text-center">
          <p className="text-2xl font-bold text-[hsl(45,95%,40%)]">{totalConflicts ?? 0}</p>
          <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Conflicts</p>
        </div>
      </div>

      {/* Summary */}
      {scheduleSummary && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
          <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)] mb-2">Scheduling Summary</h3>
          <div className="text-sm text-[hsl(160,25%,40%)]">{renderMarkdown(scheduleSummary)}</div>
        </div>
      )}

      {/* Interview Cards */}
      {Array.isArray(scheduledInterviews) && scheduledInterviews.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)] mb-3">Scheduled Interviews</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scheduledInterviews.map((interview, idx) => (
              <div key={idx} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-[hsl(160,35%,8%)]">{interview?.candidate_name ?? 'Unknown'}</p>
                    <p className="text-xs text-[hsl(160,25%,40%)]">{interview?.candidate_email ?? ''}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[hsl(160,85%,35%)]/10 text-[hsl(160,85%,35%)]">
                    {interview?.status ?? 'Scheduled'}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-[hsl(160,25%,40%)]">
                    <FiCalendar className="w-3.5 h-3.5 text-[hsl(160,85%,35%)]" />
                    <span>{interview?.interview_date ?? 'TBD'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[hsl(160,25%,40%)]">
                    <FiClock className="w-3.5 h-3.5 text-[hsl(160,85%,35%)]" />
                    <span>{interview?.interview_time ?? 'TBD'} ({interview?.duration_minutes ?? 0} min)</span>
                  </div>
                  <div className="flex items-center gap-2 text-[hsl(160,25%,40%)]">
                    <FiUser className="w-3.5 h-3.5 text-[hsl(160,85%,35%)]" />
                    <span>{interview?.hiring_manager ?? 'N/A'}</span>
                  </div>
                </div>
                {interview?.timezone && (
                  <p className="text-[10px] text-[hsl(160,25%,40%)]">Timezone: {interview.timezone}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conflicts */}
      {Array.isArray(conflicts) && conflicts.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)] mb-3">Scheduling Conflicts</h3>
          <div className="space-y-3">
            {conflicts.map((conflict, idx) => (
              <div key={idx} className="backdrop-blur-[16px] bg-white/75 border border-[hsl(45,95%,50%)]/30 rounded-[0.875rem] shadow-md p-5">
                <div className="flex items-start gap-3">
                  <FiAlertTriangle className="w-5 h-5 text-[hsl(45,95%,40%)] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-[hsl(160,35%,8%)]">{conflict?.candidate_name ?? 'Unknown'}</p>
                    <p className="text-xs text-[hsl(160,25%,40%)] mt-1">{conflict?.reason ?? ''}</p>
                    {Array.isArray(conflict?.suggested_alternatives) && conflict.suggested_alternatives.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-1">Suggested Alternatives:</p>
                        <ul className="space-y-0.5">
                          {conflict.suggested_alternatives.map((alt, ai) => (
                            <li key={ai} className="text-xs text-[hsl(160,25%,40%)] flex items-center gap-1">
                              <FiRefreshCw className="w-2.5 h-2.5 text-[hsl(160,85%,35%)]" /> {alt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Start New Batch */}
      <div className="flex justify-center pt-2">
        <button
          onClick={onReset}
          className="px-6 py-3 rounded-[0.875rem] border-2 border-[hsl(160,85%,35%)] text-[hsl(160,85%,35%)] font-semibold text-sm hover:bg-[hsl(160,85%,35%)] hover:text-white transition-all"
        >
          Start New Batch
        </button>
      </div>
    </div>
  )
}
