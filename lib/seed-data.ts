// Types only — no seed data. Data will come from Supabase.

export type MemberTier = 'session' | 'standard' | 'pro' | 'elite'

export interface Member {
  id: string
  name: string
  username: string
  avatar: string
  tier: MemberTier
  joinedDate: string
  totalLaps: number
  fastestLap: string // mm:ss.mmm
  favoriteTrack: string
  car: string
  totalSessions: number
  points: number
  wins: number
  podiums: number
  isMember: boolean
  bio: string
}

export interface LeaderboardEntry {
  rank: number
  memberId: string
  name: string
  username: string
  avatar: string
  tier: MemberTier
  fastestLap: string
  fastestLapMs: number
  track: string
  car: string
  points: number
  wins: number
  podiums: number
  totalLaps: number
}

export interface FeedPost {
  id: string
  memberId: string
  memberName: string
  memberAvatar: string
  memberTier: MemberTier
  content: string
  lapTime?: string
  track?: string
  car?: string
  likes: number
  comments: number
  timestamp: string
  type: 'lap_record' | 'session' | 'achievement' | 'post'
}

export const SEED_MEMBERS: Member[] = []

export const LEADERBOARD_DATA: LeaderboardEntry[] = []

export const FEED_POSTS: FeedPost[] = []

export const TIER_LABELS: Record<MemberTier, string> = {
  session: 'Session',
  standard: 'Standard',
  pro: 'Pro',
  elite: 'Elite',
}

export const TIER_COLORS: Record<MemberTier, string> = {
  session: 'text-zinc-400',
  standard: 'text-white',
  pro: 'text-blue-400',
  elite: 'text-[#C12026]',
}

export const TIER_BADGE_COLORS: Record<MemberTier, string> = {
  session: 'bg-zinc-800 text-zinc-300',
  standard: 'bg-zinc-700 text-white',
  pro: 'bg-blue-950 text-blue-300',
  elite: 'bg-red-950 text-[#C12026]',
}
