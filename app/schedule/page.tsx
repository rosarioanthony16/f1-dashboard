import { getRaceSchedule } from '@/lib/api'
import ScheduleClient from './ScheduleClient'

export default async function SchedulePage() {
  const races = await getRaceSchedule()

  return (
    <main className="min-h-screen py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            2025 Race Calendar
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            {races.length} Grands Prix &mdash; Formula 1 World Championship
          </p>
        </div>
        <ScheduleClient races={races} />
      </div>
    </main>
  )
}
