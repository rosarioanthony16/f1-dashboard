const BASE_URL = 'https://api.jolpi.ca/ergast/f1'

export interface Circuit {
  circuitId: string
  circuitName: string
  Location: {
    lat: string
    long: string
    locality: string
    country: string
  }
}

export interface Race {
  season: string
  round: string
  raceName: string
  Circuit: Circuit
  date: string
  time?: string
  FirstPractice?: { date: string; time: string }
  SecondPractice?: { date: string; time: string }
  ThirdPractice?: { date: string; time: string }
  Qualifying?: { date: string; time: string }
  Sprint?: { date: string; time: string }
  SprintQualifying?: { date: string; time: string }
}

export interface Driver {
  driverId: string
  permanentNumber: string
  code: string
  givenName: string
  familyName: string
  dateOfBirth: string
  nationality: string
}

export interface Constructor {
  constructorId: string
  name: string
  nationality: string
}

export interface DriverStanding {
  position: string
  positionText: string
  points: string
  wins: string
  Driver: Driver
  Constructors: Constructor[]
}

export interface ConstructorStanding {
  position: string
  positionText: string
  points: string
  wins: string
  Constructor: Constructor
}

export interface RaceResult {
  number: string
  position: string
  positionText: string
  points: string
  Driver: Driver
  Constructor: Constructor
  grid: string
  laps: string
  status: string
  Time?: { millis: string; time: string }
  FastestLap?: {
    rank: string
    lap: string
    Time: { time: string }
    AverageSpeed: { units: string; speed: string }
  }
}

export interface QualifyingResult {
  number: string
  position: string
  Driver: Driver
  Constructor: Constructor
  Q1?: string
  Q2?: string
  Q3?: string
}

export interface SprintResult {
  number: string
  position: string
  positionText: string
  points: string
  Driver: Driver
  Constructor: Constructor
  grid: string
  laps: string
  status: string
  Time?: { millis: string; time: string }
}

export async function getRaceSchedule(): Promise<Race[]> {
  const res = await fetch(`${BASE_URL}/current.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.RaceTable?.Races ?? []) as Race[]
}

export async function getRaceResults(season: string, round: string): Promise<RaceResult[]> {
  const res = await fetch(`${BASE_URL}/${season}/${round}/results.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.RaceTable?.Races?.[0]?.Results ?? []) as RaceResult[]
}

export async function getQualifyingResults(season: string, round: string): Promise<QualifyingResult[]> {
  const res = await fetch(`${BASE_URL}/${season}/${round}/qualifying.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.RaceTable?.Races?.[0]?.QualifyingResults ?? []) as QualifyingResult[]
}

export async function getSprintResults(season: string, round: string): Promise<SprintResult[]> {
  const res = await fetch(`${BASE_URL}/${season}/${round}/sprint.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.RaceTable?.Races?.[0]?.SprintResults ?? []) as SprintResult[]
}

export async function getDriverStandings(season = 'current'): Promise<DriverStanding[]> {
  const res = await fetch(`${BASE_URL}/${season}/driverStandings.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? []) as DriverStanding[]
}

export async function getConstructorStandings(season = 'current'): Promise<ConstructorStanding[]> {
  const res = await fetch(`${BASE_URL}/${season}/constructorStandings.json`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings ?? []) as ConstructorStanding[]
}
