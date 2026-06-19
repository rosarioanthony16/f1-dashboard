import { Suspense } from 'react'
import Link from 'next/link'
import Countdown from './components/Countdown'
import { getRaceSchedule, getDriverStandings, getConstructorStandings } from '@/lib/api'
import type { Race, DriverStanding, ConstructorStanding } from '@/lib/api'

async function NextRaceSection() {
  const races = await getRaceSchedule()
  const today = new Date()
  const nextRace = races.find((r: Race) => new Date(r.date) >= today)

  if (!nextRace) {
    return (
      <p className="text-center text-gray-500 text-lg">The 2025 season is complete.</p>
    )
  }

  return (
    <Countdown
      raceDate={nextRace.date}
      raceTime={nextRace.time}
      raceName={nextRace.raceName}
      circuitName={nextRace.Circuit.circuitName}
      country={nextRace.Circuit.Location.country}
    />
  )
}

async function ChampionshipSnapshot() {
  const [drivers, constructors] = await Promise.all([
    getDriverStandings(),
    getConstructorStandings(),
  ])

  const leader = drivers[0] as DriverStanding | undefined
  const teamLeader = constructors[0] as ConstructorStanding | undefined

  if (!leader && !teamLeader) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {leader && (
        <div className="bg-[#242424] border border-[#2a2a2a] rounded-2xl p-6 hover:border-[#e10600]/30 transition-colors">
          <p className="text-[#e10600] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
            Drivers&apos; Championship Leader
          </p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            {leader.Driver.givenName} {leader.Driver.familyName}
          </h3>
          <p className="text-gray-500 text-sm mt-1">{leader.Constructors[0]?.name}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-white tabular-nums">{leader.points}</span>
            <span className="text-gray-500 text-sm">pts</span>
            <span className="ml-auto text-gray-500 text-sm">{leader.wins} win{leader.wins === '1' ? '' : 's'}</span>
          </div>
        </div>
      )}

      {teamLeader && (
        <div className="bg-[#242424] border border-[#2a2a2a] rounded-2xl p-6 hover:border-[#e10600]/30 transition-colors">
          <p className="text-[#e10600] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
            Constructors&apos; Championship Leader
          </p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            {teamLeader.Constructor.name}
          </h3>
          <p className="text-gray-500 text-sm mt-1">{teamLeader.Constructor.nationality}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-white tabular-nums">{teamLeader.points}</span>
            <span className="text-gray-500 text-sm">pts</span>
            <span className="ml-auto text-gray-500 text-sm">{teamLeader.wins} win{teamLeader.wins === '1' ? '' : 's'}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function SkeletonCard() {
  return <div className="bg-[#242424] border border-[#2a2a2a] rounded-2xl h-36 animate-pulse" />
}

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden py-28 sm:py-36">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 10% 60%, rgba(225,6,0,0.15) 0%, transparent 70%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-6">
          <div className="inline-flex items-center gap-2 bg-[#e10600]/10 border border-[#e10600]/20 rounded-full px-4 py-1.5">
            <span className="w-1.5 h-1.5 bg-[#e10600] rounded-full animate-pulse" />
            <span className="text-[#e10600] text-xs font-semibold uppercase tracking-[0.2em]">
              2025 Season Live
            </span>
          </div>
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold text-white tracking-tight leading-none">
            F1<span className="text-[#e10600]">.</span>DASHBOARD
          </h1>
          <p className="text-base sm:text-lg text-gray-400 max-w-xl leading-relaxed">
            Real-time Formula 1 data &mdash; schedules, results, standings, and predictions.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            <Link
              href="/schedule"
              className="bg-[#e10600] hover:bg-[#c00500] text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Race Calendar
            </Link>
            <Link
              href="/standings"
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Standings
            </Link>
          </div>
        </div>
      </section>

      {/* Next Race Countdown */}
      <section className="border-t border-[#2c2c2c] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Suspense
            fallback={
              <div className="flex flex-col items-center gap-5">
                <div className="h-4 w-24 bg-[#2e2e2e] rounded animate-pulse" />
                <div className="h-8 w-64 bg-[#2e2e2e] rounded animate-pulse" />
                <div className="flex gap-8">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-16 w-16 bg-[#2e2e2e] rounded animate-pulse" />
                  ))}
                </div>
              </div>
            }
          >
            <NextRaceSection />
          </Suspense>
        </div>
      </section>

      {/* Championship Snapshot */}
      <section className="border-t border-[#2c2c2c] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500 mb-6">
            Championship Standings
          </h2>
          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            }
          >
            <ChampionshipSnapshot />
          </Suspense>
        </div>
      </section>
    </main>
  )
}
