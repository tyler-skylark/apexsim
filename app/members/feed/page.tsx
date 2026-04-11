import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle, Timer, Send } from 'lucide-react'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'
import {
  FEED_POSTS,
  SEED_MEMBERS,
  TIER_LABELS,
  TIER_BADGE_COLORS,
  type FeedPost,
} from '@/lib/seed-data'

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getMemberUsername(memberId: string): string {
  return SEED_MEMBERS.find((m) => m.id === memberId)?.username ?? memberId
}

function PostCard({ post }: { post: FeedPost }) {
  const badgeClass = TIER_BADGE_COLORS[post.memberTier]
  const tierLabel = TIER_LABELS[post.memberTier]
  const username = getMemberUsername(post.memberId)

  const timeAgo = formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })

  return (
    <article className="bg-[#111111] border border-[#1f1f1f] rounded-xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href={`/members/profile/${username}`}>
          <Avatar size="lg" className="shrink-0">
            <AvatarImage src={post.memberAvatar} alt={post.memberName} />
            <AvatarFallback className="bg-[#1a1a1a] text-zinc-300 text-xs font-semibold">
              {getInitials(post.memberName)}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/members/profile/${username}`}
              className="text-white font-semibold text-sm hover:text-[#C12026] transition-colors"
            >
              {post.memberName}
            </Link>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}
            >
              {tierLabel}
            </span>
          </div>
          <p className="text-zinc-500 text-xs mt-0.5">{timeAgo}</p>
        </div>
      </div>

      {/* Content */}
      <p className="text-zinc-200 text-sm leading-relaxed">{post.content}</p>

      {/* Lap record chip */}
      {post.type === 'lap_record' && post.lapTime && post.track && post.car && (
        <div className="flex items-center gap-3 bg-[#C12026]/8 border border-[#C12026]/20 rounded-lg px-4 py-3">
          <Timer className="w-4 h-4 text-[#C12026] shrink-0" />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-[#C12026] font-mono font-bold tracking-wide">
              {post.lapTime}
            </span>
            <span className="text-zinc-400 text-xs">
              {post.track}
            </span>
            <span className="text-zinc-500 text-xs">
              {post.car}
            </span>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-5 pt-1 border-t border-[#1a1a1a]">
        <button className="flex items-center gap-1.5 text-zinc-500 hover:text-[#C12026] transition-colors text-xs font-medium">
          <Heart className="w-4 h-4" />
          <span>{post.likes}</span>
        </button>
        <button className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-300 transition-colors text-xs font-medium">
          <MessageCircle className="w-4 h-4" />
          <span>{post.comments}</span>
        </button>
      </div>
    </article>
  )
}

const topDrivers = [...SEED_MEMBERS]
  .sort((a, b) => b.points - a.points)
  .slice(0, 5)

export default function FeedPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex gap-8 items-start">
        {/* Main feed column */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">
          {/* Feed header */}
          <div>
            <h1 className="text-white text-2xl font-bold tracking-tight">Member Feed</h1>
            <p className="text-zinc-500 text-sm mt-1">Latest laps, sessions, and community posts</p>
          </div>

          {/* Post composer */}
          <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#C12026]/20 flex items-center justify-center text-[#C12026] text-xs font-bold shrink-0 mt-0.5">
                JH
              </div>
              <textarea
                placeholder="Share a lap, session, or thought with the community..."
                className="flex-1 bg-[#1a1a1a] border border-[#242424] rounded-lg px-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none focus:border-[#C12026]/50 focus:ring-1 focus:ring-[#C12026]/30 transition-colors min-h-[72px]"
                rows={3}
              />
            </div>
            <div className="flex justify-end">
              <Button
                size="sm"
                className="bg-[#C12026] hover:bg-[#9a1a1f] text-white border-0 flex items-center gap-1.5 text-xs font-semibold px-4"
              >
                <Send className="w-3.5 h-3.5" />
                Post
              </Button>
            </div>
          </div>

          {/* Feed posts */}
          <div className="flex flex-col gap-4">
            {FEED_POSTS.length > 0 ? (
              FEED_POSTS.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center mb-4">
                  <span className="text-2xl">🏎</span>
                </div>
                <p className="text-white/60 font-medium mb-1">No posts yet</p>
                <p className="text-sm text-zinc-600 max-w-xs">
                  Be the first to share a lap time, session recap, or callout.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar — Top Drivers */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 gap-4 sticky top-8">
          <Card className="bg-[#111111] border-[#1f1f1f] ring-0 gap-0">
            <CardHeader className="px-4 py-3 border-b border-[#1f1f1f]">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#C12026] shrink-0" />
                <h2 className="text-white text-sm font-semibold">Top Drivers</h2>
              </div>
            </CardHeader>
            <CardContent className="px-4 py-3">
              <div className="flex flex-col gap-3">
                {topDrivers.map((member, index) => (
                  <Link
                    key={member.id}
                    href={`/members/leaderboard`}
                    className="flex items-center gap-3 group"
                  >
                    <span className="text-zinc-600 text-xs font-mono w-4 shrink-0 text-right">
                      {index + 1}
                    </span>
                    <Avatar size="sm" className="shrink-0">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback className="bg-[#1a1a1a] text-zinc-400 text-xs font-semibold">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-zinc-200 text-xs font-medium truncate group-hover:text-white transition-colors">
                        {member.name}
                      </p>
                      <p className="text-zinc-500 text-xs">
                        {member.points.toLocaleString()} pts
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium shrink-0 ${TIER_BADGE_COLORS[member.tier]}`}
                    >
                      {TIER_LABELS[member.tier]}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-[#1a1a1a]">
                <Link
                  href="/members/leaderboard"
                  className="text-[#C12026] text-xs font-medium hover:text-[#e03030] transition-colors"
                >
                  View full leaderboard →
                </Link>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
