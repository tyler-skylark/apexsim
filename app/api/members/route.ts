import { NextRequest, NextResponse } from 'next/server'
import { SEED_MEMBERS, MemberTier } from '@/lib/seed-data'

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

  const tier = searchParams.get('tier') as MemberTier | null ?? undefined
  const search = searchParams.get('search') ?? undefined
  const limitParam = searchParams.get('limit')
  const limit = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) : 20

  let filtered = SEED_MEMBERS

  if (tier) {
    filtered = filtered.filter((m) => m.tier === tier)
  }

  if (search) {
    const q = search.toLowerCase()
    filtered = filtered.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.username.toLowerCase().includes(q)
    )
  }

  const total = filtered.length
  const data = filtered.slice(0, limit)

  return NextResponse.json(
    { data, total },
    {
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  )
}
