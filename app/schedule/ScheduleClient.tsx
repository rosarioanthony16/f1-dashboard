'use client'

import { useState } from 'react'
import type { Race } from '@/lib/api'

const FLAG_EMOJI: Record<string, string> = {
  Bahrain: '🇧🇭',
  'Saudi Arabia': '🇸🇦',
  Australia: '🇦🇺',
  Japan: '🇯🇵',
  China: '🇨🇳',
  USA: '🇺🇸',
  'United States': '🇺🇸',
  Italy: '🇮🇹',
  Monaco: '🇲🇨',
  Canada: '🇨🇦',
  Spain: '🇪🇸',
  Austria: '🇦🇹',
  UK: '🇬🇧',
  'Great Britain': '🇬🇧',
  Hungary: '🇭🇺',
  Belgium: '🇧🇪',
  Netherlands: '🇳🇱',
  Singapore: '🇸🇬',
  Azerbaijan: '🇦🇿',
  Mexico: '🇲🇽',
  Brazil: '🇧🇷',
  Qatar: '🇶🇦',
  UAE: '🇦🇪',
}

const FLAG_COLOR: Record<string, string> = {
  Bahrain: '#CE1126',
  'Saudi Arabia': '#006C35',
  Australia: '#003087',
  Japan: '#BC002D',
  China: '#DE2910',
  USA: '#003F87',
  'United States': '#003F87',
  Italy: '#009246',
  Monaco: '#CE1126',
  Canada: '#D52B1E',
  Spain: '#AA151B',
  Austria: '#ED2939',
  UK: '#012169',
  'Great Britain': '#012169',
  Hungary: '#CE2939',
  Belgium: '#DBA500',
  Netherlands: '#E86100',
  Singapore: '#EF3340',
  Azerbaijan: '#0092BC',
  Mexico: '#006847',
  Brazil: '#009C3B',
  Qatar: '#8D1B3D',
  UAE: '#00732F',
}

function getFlag(country: string): string {
  return FLAG_EMOJI[country] ?? '🏁'
}

function getAccentColor(country: string): string {
  return FLAG_COLOR[country] ?? '#444444'
}

function parseDateLocal(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function isDatePast(dateStr: string): boolean {
  const raceDate = parseDateLocal(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return raceDate < today
}

function findNextRaceIndex(races: Race[]): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return races.findIndex((r) => parseDateLocal(r.date) >= today)
}

function formatShortDate(dateStr: string): string {
  return parseDateLocal(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  })
}

// Called only after user interaction (expanded panel), so no SSR hydration concern.
// Converts UTC session time to the visitor's local timezone.
function formatSessionLine(dateStr: string, timeStr?: string): string {
  if (!timeStr) {
    return parseDateLocal(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    })
  }
  // Ensure the time string is treated as UTC
  const t = timeStr.toUpperCase().endsWith('Z') ? timeStr : timeStr + 'Z'
  const dt = new Date(`${dateStr}T${t}`)
  // Date in local timezone (may differ from UTC date near midnight)
  const localDate = dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  // Time with short timezone label (e.g. "2:30 PM EDT")
  const localTime = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
  return `${localDate} · ${localTime}`
}

interface SessionItem {
  label: string
  date: string
  time?: string
}

function getSessions(race: Race): SessionItem[] {
  const sessions: SessionItem[] = []
  if (race.FirstPractice) sessions.push({ label: 'Practice 1', date: race.FirstPractice.date, time: race.FirstPractice.time })
  if (race.SecondPractice) sessions.push({ label: 'Practice 2', date: race.SecondPractice.date, time: race.SecondPractice.time })
  if (race.SprintQualifying) sessions.push({ label: 'Sprint Quali', date: race.SprintQualifying.date, time: race.SprintQualifying.time })
  if (race.Sprint) sessions.push({ label: 'Sprint', date: race.Sprint.date, time: race.Sprint.time })
  if (race.ThirdPractice) sessions.push({ label: 'Practice 3', date: race.ThirdPractice.date, time: race.ThirdPractice.time })
  if (race.Qualifying) sessions.push({ label: 'Qualifying', date: race.Qualifying.date, time: race.Qualifying.time })
  sessions.push({ label: 'Race', date: race.date, time: race.time })
  return sessions
}

function groupByMonth(races: Race[]): Array<{ month: string; races: Race[] }> {
  const map = new Map<string, Race[]>()
  for (const race of races) {
    const monthName = parseDateLocal(race.date)
      .toLocaleString('en-US', { month: 'long' })
      .toUpperCase()
    if (!map.has(monthName)) map.set(monthName, [])
    map.get(monthName)!.push(race)
  }
  return Array.from(map.entries()).map(([month, monthRaces]) => ({ month, races: monthRaces }))
}

function ChevronIcon({ down }: { down: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      className={`shrink-0 text-gray-500 transition-transform duration-200 ${down ? 'rotate-180' : ''}`}
    >
      <path
        d="M2 3.5L5 6.5L8 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function ScheduleClient({ races }: { races: Race[] }) {
  const [expandedRound, setExpandedRound] = useState<string | null>(null)
  const nextRaceIndex = findNextRaceIndex(races)
  const months = groupByMonth(races)

  return (
    <div className="flex flex-col gap-8">
      {months.map(({ month, races: monthRaces }) => (
        <section key={month}>
          {/* Month header */}
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-gray-500">
              {month}
            </span>
            <div className="flex-1 h-px bg-[#2c2c2c]" />
          </div>

          {/* Race list */}
          <div className="rounded-lg overflow-hidden border border-[#333333]">
            {monthRaces.map((race, i) => {
              const globalIdx = races.indexOf(race)
              const isPast = isDatePast(race.date)
              const isNext = globalIdx === nextRaceIndex
              const country = race.Circuit.Location.country
              const flag = getFlag(country)
              const accent = isNext ? '#e10600' : getAccentColor(country)
              const expanded = expandedRound === race.round
              const isLast = i === monthRaces.length - 1

              return (
                <div
                  key={race.round}
                  className={!isLast ? 'border-b border-[#2e2e2e]' : ''}
                  style={{ borderLeft: `3px solid ${accent}` }}
                >
                  {/* Row */}
                  <button
                    onClick={() => setExpandedRound(expanded ? null : race.round)}
                    className={`w-full flex items-center gap-3 py-3 pl-4 pr-4 text-left transition-colors cursor-pointer ${
                      isNext
                        ? 'bg-[#2a0a0a] hover:bg-[#321111]'
                        : 'bg-[#242424] hover:bg-[#2c2c2c]'
                    }`}
                  >
                    {/* Round number */}
                    <span className="w-5 shrink-0 text-right text-[10px] font-mono text-gray-600 tabular-nums">
                      {race.round}
                    </span>

                    {/* Flag */}
                    <span className="text-lg shrink-0 leading-none select-none">
                      {flag}
                    </span>

                    {/* Name + circuit */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-white leading-snug">
                          {race.raceName}
                        </span>
                        {isNext && (
                          <span className="bg-[#e10600] text-white text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded shrink-0">
                            NEXT
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">
                        {race.Circuit.circuitName}
                        <span className="text-gray-600 mx-1">·</span>
                        {race.Circuit.Location.locality}
                      </p>
                    </div>

                    {/* Date + checkmark + chevron */}
                    <div className="shrink-0 flex items-center gap-2">
                      {isPast && (
                        <span className="text-[11px] text-emerald-700" aria-label="Completed">
                          ✓
                        </span>
                      )}
                      <span className="text-sm text-gray-300 tabular-nums font-mono">
                        {formatShortDate(race.date)}
                      </span>
                      <ChevronIcon down={expanded} />
                    </div>
                  </button>

                  {/* Expanded session panel */}
                  {expanded && (
                    <div className="pl-16 pr-4 pb-4 pt-1 bg-[#1e1e1e]">
                      {/* Sessions grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 mb-3">
                        {getSessions(race).map((s) => (
                          <div
                            key={s.label}
                            className="flex items-baseline gap-2 py-1.5 border-b border-[#2a2a2a] last:border-b-0"
                          >
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 w-24 shrink-0">
                              {s.label}
                            </span>
                            <span className="text-[11px] text-gray-300 tabular-nums">
                              {formatSessionLine(s.date, s.time)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Circuit info */}
                      <div className="flex flex-wrap gap-x-5 gap-y-0.5 text-[10px] text-gray-500 border-t border-[#2a2a2a] pt-2">
                        <span>
                          <span className="text-gray-400">Circuit&thinsp;·&thinsp;</span>
                          {race.Circuit.circuitName}
                        </span>
                        <span>
                          <span className="text-gray-400">Location&thinsp;·&thinsp;</span>
                          {race.Circuit.Location.locality}, {race.Circuit.Location.country}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
