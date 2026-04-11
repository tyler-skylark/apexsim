import { NextRequest, NextResponse } from 'next/server'
import { LEADERBOARD_DATA } from '@/lib/seed-data'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const entry = LEADERBOARD_DATA.find((e) => e.memberId === id)

  if (!entry) {
    return NextResponse.json(
      { error: 'Member not found', memberId: id },
      { status: 404, headers: CORS_HEADERS }
    )
  }

  const totalEntries = LEADERBOARD_DATA.length
  const percentile = Math.round(((totalEntries - entry.rank + 1) / totalEntries) * 100)

  return NextResponse.json(
    {
      data: {
        ...entry,
        percentile,
        totalCompetitors: totalEntries,
        isTop3: entry.rank <= 3,
        isTop10: entry.rank <= 10,
      },
    },
    {
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  )
}
