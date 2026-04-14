'use client'

import React, { useState } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { FiCpu, FiActivity } from 'react-icons/fi'

import Header from './sections/Header'
import UploadSection from './sections/UploadSection'
import ResultsSection from './sections/ResultsSection'
import SchedulingSection from './sections/SchedulingSection'

const SCREENING_COORDINATOR_ID = '69dde1e3020896c806048be4'
const INTERVIEW_SCHEDULER_ID = '69dde1f7592e00fa6ba0788e'

const THEME_VARS = {
  '--background': '160 35% 96%',
  '--foreground': '160 35% 8%',
  '--card': '160 30% 99%',
  '--card-foreground': '160 35% 8%',
  '--primary': '160 85% 35%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '160 30% 93%',
  '--secondary-foreground': '160 35% 12%',
  '--accent': '45 95% 50%',
  '--accent-foreground': '160 35% 8%',
  '--destructive': '0 84% 60%',
  '--muted': '160 25% 90%',
  '--muted-foreground': '160 25% 40%',
  '--border': '160 28% 88%',
  '--input': '160 25% 85%',
  '--ring': '160 85% 35%',
  '--radius': '0.875rem',
} as React.CSSProperties

interface RankedCandidate {
  rank: number; candidate_name: string; email: string; match_score: number; status: string
  key_strengths: string[]; areas_of_concern: string[]; matched_criteria: string[]
  screening_notes: string; ranking_rationale: string
}
interface RejectedCandidate {
  candidate_name: string; email: string; unmatched_criteria: string[]; screening_notes: string
}
interface ScheduledInterview {
  candidate_name: string; candidate_email: string; interview_date: string; interview_time: string
  duration_minutes: number; timezone: string; hiring_manager: string; calendar_event_id: string; status: string
}
interface Conflict {
  candidate_name: string; reason: string; suggested_alternatives: string[]
}

const SAMPLE_RANKED: RankedCandidate[] = [
  { rank: 1, candidate_name: 'Sarah Chen', email: 'sarah.chen@email.com', match_score: 92, status: 'Qualified', key_strengths: ['10+ years Python', 'AWS certified', 'Team leadership'], areas_of_concern: [], matched_criteria: ['Python', 'AWS', 'CI/CD', 'Leadership'], screening_notes: 'Excellent fit across all dimensions. Strong portfolio of distributed systems.', ranking_rationale: 'Top scorer with comprehensive skill match and leadership experience.' },
  { rank: 2, candidate_name: 'James Rodriguez', email: 'j.rodriguez@email.com', match_score: 85, status: 'Qualified', key_strengths: ['Full-stack expertise', 'React + Node', 'Agile methodology'], areas_of_concern: ['Limited cloud experience'], matched_criteria: ['JavaScript', 'React', 'Node.js', 'Agile'], screening_notes: 'Strong full-stack candidate with solid project history.', ranking_rationale: 'High technical match, minor gap in cloud infrastructure.' },
  { rank: 3, candidate_name: 'Priya Patel', email: 'priya.p@email.com', match_score: 71, status: 'Marginal', key_strengths: ['Data engineering', 'SQL mastery'], areas_of_concern: ['No frontend experience', 'Junior-level projects'], matched_criteria: ['SQL', 'Python', 'Data Pipelines'], screening_notes: 'Solid data skills but lacks required frontend capabilities.', ranking_rationale: 'Partial match -- strong in data, weak in full-stack requirements.' },
]
const SAMPLE_REJECTED: RejectedCandidate[] = [
  { candidate_name: 'Tom Baker', email: 'tom.b@email.com', unmatched_criteria: ['Python', 'Cloud', 'CI/CD'], screening_notes: 'Resume focused on manual QA testing, no development experience.' },
]
const SAMPLE_SCHEDULED: ScheduledInterview[] = [
  { candidate_name: 'Sarah Chen', candidate_email: 'sarah.chen@email.com', interview_date: '2026-04-18', interview_time: '10:00 AM', duration_minutes: 60, timezone: 'America/New_York', hiring_manager: 'manager@company.com', calendar_event_id: 'evt_001', status: 'Confirmed' },
  { candidate_name: 'James Rodriguez', candidate_email: 'j.rodriguez@email.com', interview_date: '2026-04-18', interview_time: '2:00 PM', duration_minutes: 60, timezone: 'America/New_York', hiring_manager: 'manager@company.com', calendar_event_id: 'evt_002', status: 'Confirmed' },
]

function parseAgentResponse(result: any): any {
  const data = result?.response?.result
  if (!data) return null
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return null }
  }
  return data
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [step, setStep] = useState<'upload' | 'results' | 'scheduled'>('upload')
  const [useSampleData, setUseSampleData] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [jobDescription, setJobDescription] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [hiringManagerEmail, setHiringManagerEmail] = useState('')
  const [timezone, setTimezone] = useState('America/New_York')
  const [availability, setAvailability] = useState('9:00 AM - 5:00 PM')
  const [duration, setDuration] = useState(60)
  const [screening, setScreening] = useState(false)

  const [rankedShortlist, setRankedShortlist] = useState<RankedCandidate[]>([])
  const [rejectedCandidates, setRejectedCandidates] = useState<RejectedCandidate[]>([])
  const [summary, setSummary] = useState('')
  const [totalScreened, setTotalScreened] = useState(0)
  const [totalQualified, setTotalQualified] = useState(0)
  const [totalRejected, setTotalRejected] = useState(0)
  const [averageMatchScore, setAverageMatchScore] = useState(0)
  const [selectedCandidates, setSelectedCandidates] = useState<Set<number>>(new Set())

  const [scheduling, setScheduling] = useState(false)
  const [scheduledInterviews, setScheduledInterviews] = useState<ScheduledInterview[]>([])
  const [conflicts, setConflicts] = useState<Conflict[]>([])
  const [totalScheduledCount, setTotalScheduledCount] = useState(0)
  const [totalConflictsCount, setTotalConflictsCount] = useState(0)
  const [scheduleSummary, setScheduleSummary] = useState('')

  const resetAll = () => {
    setStep('upload')
    setUseSampleData(false)
    setJobDescription('')
    setFiles([])
    setHiringManagerEmail('')
    setTimezone('America/New_York')
    setAvailability('9:00 AM - 5:00 PM')
    setDuration(60)
    setRankedShortlist([])
    setRejectedCandidates([])
    setSummary('')
    setTotalScreened(0)
    setTotalQualified(0)
    setTotalRejected(0)
    setAverageMatchScore(0)
    setSelectedCandidates(new Set())
    setScheduledInterviews([])
    setConflicts([])
    setTotalScheduledCount(0)
    setTotalConflictsCount(0)
    setScheduleSummary('')
    setError(null)
  }

  const handleSampleToggle = (on: boolean) => {
    setUseSampleData(on)
    if (on) {
      setJobDescription('Senior Full-Stack Engineer\n\nWe are looking for an experienced full-stack engineer with 5+ years of experience in Python, JavaScript/React, AWS cloud services, CI/CD pipelines, and team leadership. Must have experience with distributed systems and agile methodologies.')
      setHiringManagerEmail('hiring.manager@techcorp.com')
      setRankedShortlist(SAMPLE_RANKED)
      setRejectedCandidates(SAMPLE_REJECTED)
      setSummary('Screened 4 candidates against Senior Full-Stack Engineer requirements. 2 candidates are fully qualified, 1 is marginal, and 1 was rejected due to insufficient technical match.')
      setTotalScreened(4)
      setTotalQualified(2)
      setTotalRejected(1)
      setAverageMatchScore(82.7)
      setScheduledInterviews(SAMPLE_SCHEDULED)
      setConflicts([{ candidate_name: 'Priya Patel', reason: 'No available slots within preferred window', suggested_alternatives: ['April 21 at 11:00 AM', 'April 22 at 3:00 PM'] }])
      setTotalScheduledCount(2)
      setTotalConflictsCount(1)
      setScheduleSummary('Successfully scheduled 2 out of 3 requested interviews. 1 conflict due to calendar availability.')
      setStep('results')
    } else {
      resetAll()
    }
  }

  const handleScreen = async () => {
    setScreening(true)
    setError(null)
    setActiveAgentId(SCREENING_COORDINATOR_ID)
    try {
      const uploadResult = await uploadFiles(files)
      if (!uploadResult.success) {
        setError('Failed to upload resumes: ' + (uploadResult.error ?? 'Unknown error'))
        setScreening(false)
        setActiveAgentId(null)
        return
      }
      const prompt = `Screen and rank the following candidates against this job description:\n\n${jobDescription}\n\nPlease analyze the uploaded resumes, screen each candidate, and produce a ranked shortlist with match scores.`
      const result = await callAIAgent(prompt, SCREENING_COORDINATOR_ID, { assets: uploadResult.asset_ids })
      setActiveAgentId(null)
      if (!result.success) {
        setError('Screening failed: ' + (result.error ?? 'Unknown error'))
        setScreening(false)
        return
      }
      const parsed = parseAgentResponse(result)
      if (parsed) {
        setRankedShortlist(Array.isArray(parsed?.ranked_shortlist) ? parsed.ranked_shortlist : [])
        setRejectedCandidates(Array.isArray(parsed?.rejected_candidates) ? parsed.rejected_candidates : [])
        setSummary(parsed?.summary ?? '')
        setTotalScreened(parsed?.total_screened ?? 0)
        setTotalQualified(parsed?.total_qualified ?? 0)
        setTotalRejected(parsed?.total_rejected ?? 0)
        setAverageMatchScore(parsed?.average_match_score ?? 0)
        setStep('results')
      } else {
        setError('Could not parse screening results. Please try again.')
      }
    } catch (err: any) {
      setError('An unexpected error occurred: ' + (err?.message ?? 'Unknown'))
      setActiveAgentId(null)
    }
    setScreening(false)
  }

  const handleSchedule = async () => {
    setScheduling(true)
    setError(null)
    setActiveAgentId(INTERVIEW_SCHEDULER_ID)
    try {
      const selected = Array.from(selectedCandidates).map(i => rankedShortlist[i]).filter(Boolean)
      const candidateList = selected.map(c => `- ${c?.candidate_name ?? 'Unknown'} (${c?.email ?? 'no-email'})`).join('\n')
      const prompt = `Schedule interviews for the following candidates:\n${candidateList}\n\nHiring Manager: ${hiringManagerEmail}\nPreferred Timezone: ${timezone}\nAvailability: ${availability}\nInterview Duration: ${duration} minutes\n\nPlease find available slots and create calendar events.`
      const result = await callAIAgent(prompt, INTERVIEW_SCHEDULER_ID)
      setActiveAgentId(null)
      if (!result.success) {
        setError('Scheduling failed: ' + (result.error ?? 'Unknown error'))
        setScheduling(false)
        return
      }
      const parsed = parseAgentResponse(result)
      if (parsed) {
        setScheduledInterviews(Array.isArray(parsed?.scheduled_interviews) ? parsed.scheduled_interviews : [])
        setConflicts(Array.isArray(parsed?.conflicts) ? parsed.conflicts : [])
        setTotalScheduledCount(parsed?.total_scheduled ?? 0)
        setTotalConflictsCount(parsed?.total_conflicts ?? 0)
        setScheduleSummary(parsed?.summary ?? '')
        setStep('scheduled')
      } else {
        setError('Could not parse scheduling results. Please try again.')
      }
    } catch (err: any) {
      setError('An unexpected error occurred: ' + (err?.message ?? 'Unknown'))
      setActiveAgentId(null)
    }
    setScheduling(false)
  }

  const agents = [
    { id: SCREENING_COORDINATOR_ID, name: 'Screening Coordinator', desc: 'Manages resume screening and candidate ranking' },
    { id: INTERVIEW_SCHEDULER_ID, name: 'Interview Scheduler', desc: 'Schedules interviews via Google Calendar' },
  ]

  return (
    <ErrorBoundary>
      <div style={{ ...THEME_VARS, background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)' }} className="min-h-screen font-sans">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          <Header useSampleData={useSampleData} setUseSampleData={handleSampleToggle} />

          {error && (
            <div className="backdrop-blur-[16px] bg-[hsl(0,84%,60%)]/10 border border-[hsl(0,84%,60%)]/20 rounded-[0.875rem] px-5 py-3 text-sm text-[hsl(0,84%,60%)] flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-[hsl(0,84%,60%)] font-bold ml-4">x</button>
            </div>
          )}

          {step === 'upload' && (
            <UploadSection
              jobDescription={jobDescription} setJobDescription={setJobDescription}
              files={files} setFiles={setFiles}
              hiringManagerEmail={hiringManagerEmail} setHiringManagerEmail={setHiringManagerEmail}
              timezone={timezone} setTimezone={setTimezone}
              availability={availability} setAvailability={setAvailability}
              duration={duration} setDuration={setDuration}
              onScreen={handleScreen} screening={screening}
            />
          )}

          {step === 'results' && (
            <ResultsSection
              rankedShortlist={rankedShortlist} rejectedCandidates={rejectedCandidates}
              summary={summary} totalScreened={totalScreened}
              totalQualified={totalQualified} totalRejected={totalRejected}
              averageMatchScore={averageMatchScore}
              selectedCandidates={selectedCandidates} setSelectedCandidates={setSelectedCandidates}
              onSchedule={handleSchedule} scheduling={scheduling}
            />
          )}

          {step === 'scheduled' && (
            <SchedulingSection
              scheduledInterviews={scheduledInterviews} conflicts={conflicts}
              totalScheduled={totalScheduledCount} totalConflicts={totalConflictsCount}
              scheduleSummary={scheduleSummary} onReset={resetAll}
            />
          )}

          <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
            <div className="flex items-center gap-2 mb-3">
              <FiCpu className="w-4 h-4 text-[hsl(160,85%,35%)]" />
              <span className="text-xs font-semibold text-[hsl(160,35%,8%)]">AI Agents</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {agents.map(agent => (
                <div key={agent.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[hsl(160,30%,93%)]/50">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(45,95%,50%)] animate-pulse' : 'bg-[hsl(160,85%,35%)]'}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[hsl(160,35%,8%)] truncate">{agent.name}</p>
                    <p className="text-[10px] text-[hsl(160,25%,40%)] truncate">{agent.desc}</p>
                  </div>
                  {activeAgentId === agent.id && <FiActivity className="w-3 h-3 text-[hsl(45,95%,50%)] animate-pulse ml-auto shrink-0" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
