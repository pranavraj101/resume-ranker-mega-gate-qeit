'use client'

import React, { useState } from 'react'
import { FiChevronDown, FiChevronUp, FiCheckSquare, FiSquare, FiAlertCircle, FiLoader } from 'react-icons/fi'

interface RankedCandidate {
  rank: number
  candidate_name: string
  email: string
  match_score: number
  status: string
  key_strengths: string[]
  areas_of_concern: string[]
  matched_criteria: string[]
  screening_notes: string
  ranking_rationale: string
}

interface RejectedCandidate {
  candidate_name: string
  email: string
  unmatched_criteria: string[]
  screening_notes: string
}

interface ResultsSectionProps {
  rankedShortlist: RankedCandidate[]
  rejectedCandidates: RejectedCandidate[]
  summary: string
  totalScreened: number
  totalQualified: number
  totalRejected: number
  averageMatchScore: number
  selectedCandidates: Set<number>
  setSelectedCandidates: (s: Set<number>) => void
  onSchedule: () => void
  scheduling: boolean
}

function statusBadgeClass(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s.includes('qualified') && !s.includes('below') && !s.includes('marginal'))
    return 'bg-[hsl(45,95%,50%)] text-[hsl(160,35%,8%)]'
  if (s.includes('marginal'))
    return 'bg-[hsl(160,25%,90%)] text-[hsl(160,25%,40%)]'
  return 'bg-[hsl(0,84%,60%)] text-white'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function ResultsSection({
  rankedShortlist, rejectedCandidates, summary,
  totalScreened, totalQualified, totalRejected, averageMatchScore,
  selectedCandidates, setSelectedCandidates, onSchedule, scheduling,
}: ResultsSectionProps) {
  const [expandedRow, setExpandedRow] = useState<number | null>(null)
  const [showRejected, setShowRejected] = useState(false)

  const allSelected = rankedShortlist.length > 0 && selectedCandidates.size === rankedShortlist.length
  const toggleAll = () => {
    if (allSelected) {
      setSelectedCandidates(new Set())
    } else {
      setSelectedCandidates(new Set(rankedShortlist.map((_, i) => i)))
    }
  }
  const toggleOne = (idx: number) => {
    const next = new Set(selectedCandidates)
    if (next.has(idx)) next.delete(idx)
    else next.add(idx)
    setSelectedCandidates(next)
  }

  return (
    <div className="space-y-5">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Screened', value: totalScreened, color: 'text-[hsl(160,35%,8%)]' },
          { label: 'Qualified', value: totalQualified, color: 'text-[hsl(160,85%,35%)]' },
          { label: 'Rejected', value: totalRejected, color: 'text-[hsl(0,84%,60%)]' },
          { label: 'Avg Match Score', value: `${(averageMatchScore ?? 0).toFixed(1)}%`, color: 'text-[hsl(45,95%,40%)]' },
        ].map(stat => (
          <div key={stat.label} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-[hsl(160,25%,40%)] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Summary Text */}
      {summary && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
          <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)] mb-2">Screening Summary</h3>
          <div className="text-sm text-[hsl(160,25%,40%)]">{renderMarkdown(summary)}</div>
        </div>
      )}

      {/* Ranked Table */}
      {rankedShortlist.length > 0 && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md overflow-hidden">
          <div className="p-4 border-b border-[hsl(160,28%,88%)] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Ranked Shortlist</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[hsl(160,25%,40%)]">{selectedCandidates.size} selected</span>
              <button
                onClick={onSchedule}
                disabled={selectedCandidates.size === 0 || scheduling}
                className="flex items-center gap-1.5 bg-[hsl(160,85%,35%)] hover:bg-[hsl(160,85%,30%)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg text-xs transition-all"
              >
                {scheduling ? <><FiLoader className="w-3 h-3 animate-spin" /> Scheduling...</> : 'Schedule Interviews'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[hsl(160,30%,93%)]/50 text-left">
                  <th className="px-4 py-3 w-10">
                    <button onClick={toggleAll} className="text-[hsl(160,85%,35%)]">
                      {allSelected ? <FiCheckSquare className="w-4 h-4" /> : <FiSquare className="w-4 h-4" />}
                    </button>
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-[hsl(160,25%,40%)] w-14">Rank</th>
                  <th className="px-3 py-3 text-xs font-semibold text-[hsl(160,25%,40%)]">Candidate</th>
                  <th className="px-3 py-3 text-xs font-semibold text-[hsl(160,25%,40%)] w-28">Match Score</th>
                  <th className="px-3 py-3 text-xs font-semibold text-[hsl(160,25%,40%)]">Key Matches</th>
                  <th className="px-3 py-3 text-xs font-semibold text-[hsl(160,25%,40%)] w-28">Status</th>
                  <th className="px-3 py-3 w-10" />
                </tr>
              </thead>
              <tbody>
                {rankedShortlist.map((c, idx) => (
                  <React.Fragment key={idx}>
                    <tr className={`border-t border-[hsl(160,28%,88%)] hover:bg-[hsl(160,30%,93%)]/30 transition-colors ${selectedCandidates.has(idx) ? 'bg-[hsl(160,85%,35%)]/5' : ''}`}>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleOne(idx)} className="text-[hsl(160,85%,35%)]">
                          {selectedCandidates.has(idx) ? <FiCheckSquare className="w-4 h-4" /> : <FiSquare className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="px-3 py-3 font-bold text-[hsl(160,35%,8%)]">#{c?.rank ?? idx + 1}</td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-[hsl(160,35%,8%)]">{c?.candidate_name ?? 'Unknown'}</p>
                        <p className="text-xs text-[hsl(160,25%,40%)]">{c?.email ?? ''}</p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-[hsl(160,25%,90%)] rounded-full overflow-hidden">
                            <div className="h-full bg-[hsl(160,85%,35%)] rounded-full transition-all" style={{ width: `${Math.min(c?.match_score ?? 0, 100)}%` }} />
                          </div>
                          <span className="text-xs font-bold text-[hsl(160,35%,8%)] w-10 text-right">{(c?.match_score ?? 0).toFixed(0)}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(c?.matched_criteria) && c.matched_criteria.slice(0, 3).map((m, mi) => (
                            <span key={mi} className="px-2 py-0.5 text-[10px] rounded-full bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)]">{m}</span>
                          ))}
                          {Array.isArray(c?.matched_criteria) && c.matched_criteria.length > 3 && (
                            <span className="px-2 py-0.5 text-[10px] rounded-full bg-[hsl(160,25%,90%)] text-[hsl(160,25%,40%)]">+{c.matched_criteria.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadgeClass(c?.status ?? '')}`}>
                          {c?.status ?? 'N/A'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <button onClick={() => setExpandedRow(expandedRow === idx ? null : idx)} className="text-[hsl(160,25%,40%)] hover:text-[hsl(160,35%,8%)] transition-colors">
                          {expandedRow === idx ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                    {expandedRow === idx && (
                      <tr className="bg-[hsl(160,30%,93%)]/20">
                        <td colSpan={7} className="px-6 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <p className="font-semibold text-[hsl(160,35%,8%)] mb-1">Key Strengths</p>
                              <ul className="space-y-0.5">
                                {Array.isArray(c?.key_strengths) && c.key_strengths.map((s, si) => (
                                  <li key={si} className="text-[hsl(160,25%,40%)] flex items-start gap-1">
                                    <span className="text-[hsl(160,85%,35%)] mt-0.5">*</span> {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="font-semibold text-[hsl(160,35%,8%)] mb-1">Areas of Concern</p>
                              <ul className="space-y-0.5">
                                {Array.isArray(c?.areas_of_concern) && c.areas_of_concern.map((a, ai) => (
                                  <li key={ai} className="text-[hsl(0,84%,60%)] flex items-start gap-1">
                                    <FiAlertCircle className="w-3 h-3 mt-0.5 shrink-0" /> <span className="text-[hsl(160,25%,40%)]">{a}</span>
                                  </li>
                                ))}
                                {(!Array.isArray(c?.areas_of_concern) || c.areas_of_concern.length === 0) && (
                                  <li className="text-[hsl(160,25%,40%)]">None noted</li>
                                )}
                              </ul>
                            </div>
                            <div>
                              <p className="font-semibold text-[hsl(160,35%,8%)] mb-1">Screening Notes</p>
                              <div className="text-[hsl(160,25%,40%)]">{renderMarkdown(c?.screening_notes ?? '')}</div>
                              {c?.ranking_rationale && (
                                <>
                                  <p className="font-semibold text-[hsl(160,35%,8%)] mb-1 mt-2">Ranking Rationale</p>
                                  <div className="text-[hsl(160,25%,40%)]">{renderMarkdown(c.ranking_rationale)}</div>
                                </>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rejected Candidates */}
      {Array.isArray(rejectedCandidates) && rejectedCandidates.length > 0 && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md overflow-hidden">
          <button
            onClick={() => setShowRejected(!showRejected)}
            className="w-full px-5 py-3 flex items-center justify-between text-left"
          >
            <span className="text-sm font-semibold text-[hsl(160,35%,8%)]">Rejected Candidates ({rejectedCandidates.length})</span>
            {showRejected ? <FiChevronUp className="w-4 h-4 text-[hsl(160,25%,40%)]" /> : <FiChevronDown className="w-4 h-4 text-[hsl(160,25%,40%)]" />}
          </button>
          {showRejected && (
            <div className="px-5 pb-4 space-y-3">
              {rejectedCandidates.map((r, ri) => (
                <div key={ri} className="p-3 rounded-lg bg-[hsl(0,84%,60%)]/5 border border-[hsl(0,84%,60%)]/10">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm text-[hsl(160,35%,8%)]">{r?.candidate_name ?? 'Unknown'}</p>
                    <span className="text-xs text-[hsl(160,25%,40%)]">{r?.email ?? ''}</span>
                  </div>
                  {Array.isArray(r?.unmatched_criteria) && r.unmatched_criteria.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-1">
                      {r.unmatched_criteria.map((u, ui) => (
                        <span key={ui} className="px-2 py-0.5 text-[10px] rounded-full bg-[hsl(0,84%,60%)]/10 text-[hsl(0,84%,60%)]">{u}</span>
                      ))}
                    </div>
                  )}
                  {r?.screening_notes && <p className="text-xs text-[hsl(160,25%,40%)]">{r.screening_notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
