import { NextRequest, NextResponse } from 'next/server'
import { LEADERBOARD_DATA, MemberTier } from '@/lib/seed-data'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const track = searchParams.get('track') ?? undefined
  const car = searchParams.get('car') ?? undefined
  const tier = searchParams.get('tier') as MemberTier | null ?? undefined
  const limitParam = searchParams.get('limit')
  const limit = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) : 20

  let filtered = LEADERBOARD_DATA

  if (track) {
    filtered = filtered.filter((e) =>
      e.track.toLowerCase().includes(track.toLowerCase())
    )
  }
  if (car) {
    filtered = filtered.filter((e) =>
      e.car.toLowerCase().includes(car.toLowerCase())
    )
  }
  if (tier) {
    filtered = filtered.filter((e) => e.tier === tier)
  }

  const total = filtered.length
  const data = filtered.slice(0, limit)

  const filters: Record<string, string> = {}
  if (track) filters.track = track
  if (car) filters.car = car
  if (tier) filters.tier = tier

  return NextResponse.json(
    { data, total, filters },
    {
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  )
}
