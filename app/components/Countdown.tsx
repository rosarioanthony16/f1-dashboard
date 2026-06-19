'use client'

import { useState, useEffect } from 'react'

interface Props {
  raceDate: string
  raceTime?: string
  raceName: string
  circuitName: string
  country: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(dateStr: string, timeStr?: string): TimeLeft {
  const iso = timeStr ? `${dateStr}T${timeStr}` : `${dateStr}T00:00:00Z`
  const diff = new Date(iso).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function Countdown({ raceDate, raceTime, raceName, circuitName, country }: Props) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(raceDate, raceTime))

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft(raceDate, raceTime)), 1000)
    return () => clearInterval(id)
  }, [raceDate, raceTime])

  const units: Array<{ label: string; value: number }> = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hrs', value: timeLeft.hours },
    { label: 'Min', value: timeLeft.minutes },
    { label: 'Sec', value: timeLeft.seconds },
  ]

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div>
        <p className="text-[#e10600] text-xs font-semibold uppercase tracking-[0.2em] mb-1">Next Race</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{raceName}</h2>
        <p className="text-gray-500 text-sm mt-1">
          {circuitName} &mdash; {country}
        </p>
      </div>
      <div className="flex gap-4 sm:gap-8">
        {units.map(({ label, value }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <span className="text-4xl sm:text-6xl font-extrabold text-white tabular-nums font-mono leading-none">
              {pad(value)}
            </span>
            <span className="text-gray-500 text-[10px] font-semibold uppercase tracking-widest">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
