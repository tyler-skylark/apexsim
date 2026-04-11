import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { Timer, Gauge, Trophy, Flag, Car, CalendarDays } from 'lucide-react'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'
import {
  SEED_MEMBERS,
  FEED_POSTS,
  TIER_LABELS,
  TIER_BADGE_COLORS,
  type Member,
  type FeedPost,
} from '@/lib/seed-data'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle } from 'lucide-react'

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
}

function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl px-5 py-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-white text-2xl font-bold tabular-nums">{value}</p>
    </div>
  )
}

function MiniPostCard({ post }: { post: FeedPost }) {
  const timeAgo = formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })
  return (
    <div className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-lg p-4 flex flex-col gap-2.5">
      <p className="text-zinc-200 text-sm leading-relaxed">{post.content}</p>
      {post.type === 'lap_record' && post.lapTime && post.track && (
        <div className="flex items-center gap-2 text-xs">
          <Timer className="w-3.5 h-3.5 text-[#C12026]" />
          <span className="text-[#C12026] font-mono font-bold">{post.lapTime}</span>
          <span className="text-zinc-500">{post.track}</span>
        </div>
      )}
      <div className="flex items-center justify-between text-zinc-600 text-xs pt-1">
        <span>{timeAgo}</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {post.likes}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5" />
            {post.comments}
          </span>
        </div>
      </div>
    </div>
  )
}

export async function generateStaticParams() {
  return SEED_MEMBERS.map((member) => ({
    username: member.username,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const member = SEED_MEMBERS.find((m) => m.username === username)
  if (!member) return { title: 'Member Not Found | Apex Sim Lounge' }
  return {
    title: `${member.name} (@${member.username}) | Apex Sim Lounge`,
    description: member.bio,
  }
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const member = SEED_MEMBERS.find((m) => m.username === username)

  if (!member) notFound()

  const memberPosts = FEED_POSTS.filter((p) => p.memberId === member.id)
  const joinDate = format(new Date(member.joinedDate), 'MMMM yyyy')
  const badgeClass = TIER_BADGE_COLORS[member.tier]
  const tierLabel = TIER_LABELS[member.tier]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-8">
      {/* Profile header */}
      <Card className="bg-[#111111] border-[#1f1f1f] ring-0 overflow-visible gap-0">
        {/* Red accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#C12026] via-[#C12026]/60 to-transparent rounded-t-xl" />

        <CardContent className="px-6 py-6">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* Avatar */}
            <Avatar
              size="lg"
              className="w-20 h-20 shrink-0 text-lg"
            >
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback className="bg-[#1a1a1a] text-white font-bold text-xl">
                {getInitials(member.name)}
              </AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="text-white text-2xl font-bold tracking-tight">{member.name}</h1>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                >
                  {tierLabel}
                </span>
              </div>
              <p className="text-zinc-500 text-sm mb-3">@{member.username}</p>
              {member.bio && (
                <p className="text-zinc-300 text-sm leading-relaxed mb-4">{member.bio}</p>
              )}
              <div className="flex items-center gap-1.5 text-zinc-600 text-xs">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Member since {joinDate}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats grid */}
      <div>
        <h2 className="text-white text-base font-semibold mb-3">Performance Stats</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard
            label="Total Laps"
            value={member.totalLaps.toLocaleString()}
            icon={<Flag className="w-3.5 h-3.5" />}
          />
          <StatCard
            label="Sessions"
            value={member.totalSessions.toLocaleString()}
            icon={<Gauge className="w-3.5 h-3.5" />}
          />
          <StatCard
            label="Points"
            value={member.points.toLocaleString()}
            icon={<Trophy className="w-3.5 h-3.5" />}
          />
          <StatCard
            label="Wins"
            value={member.wins}
            icon={<Trophy className="w-3.5 h-3.5 text-yellow-500" />}
          />
          <StatCard
            label="Podiums"
            value={member.podiums}
            icon={<Trophy className="w-3.5 h-3.5 text-zinc-400" />}
          />
          <StatCard
            label="Best Lap"
            value={member.fastestLap}
            icon={<Timer className="w-3.5 h-3.5 text-[#C12026]" />}
          />
        </div>
      </div>

      {/* Favorite track & car */}
      <div>
        <h2 className="text-white text-base font-semibold mb-3">Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl px-5 py-4 flex items-center gap-4">
            <div className="w-9 h-9 rounded-lg bg-[#C12026]/10 flex items-center justify-center shrink-0">
              <Flag className="w-4 h-4 text-[#C12026]" />
            </div>
            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-0.5">Favorite Track</p>
              <p className="text-white text-sm font-semibold">{member.favoriteTrack}</p>
            </div>
          </div>
          <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl px-5 py-4 flex items-center gap-4">
            <div className="w-9 h-9 rounded-lg bg-[#C12026]/10 flex items-center justify-center shrink-0">
              <Car className="w-4 h-4 text-[#C12026]" />
            </div>
            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-0.5">Car of Choice</p>
              <p className="text-white text-sm font-semibold">{member.car}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <h2 className="text-white text-base font-semibold mb-3">Recent Activity</h2>
        {memberPosts.length > 0 ? (
          <div className="flex flex-col gap-3">
            {memberPosts.map((post) => (
              <MiniPostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl px-5 py-10 text-center">
            <p className="text-zinc-500 text-sm">No recent activity to show.</p>
            <p className="text-zinc-600 text-xs mt-1">Posts, laps, and sessions will appear here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
