'use client'

import { useState } from 'react'
import { Send, User } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function FeedComposer() {
  const [text, setText] = useState('')
  const [posted, setPosted] = useState(false)

  function handlePost() {
    if (!text.trim()) return
    // TODO: submit to API when auth is wired up
    setText('')
    setPosted(true)
    setTimeout(() => setPosted(false), 3000)
  }

  return (
    <div className="bg-[#111111] border border-[#1f1f1f] rounded-xl p-4 flex flex-col gap-3">
      {posted && (
        <div className="text-xs text-green-400 font-medium px-1">
          Post submitted — live feed coming once auth is connected.
        </div>
      )}
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-zinc-500 shrink-0 mt-0.5">
          <User className="w-4 h-4" />
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share a lap, session, or thought with the community..."
          className="flex-1 bg-[#1a1a1a] border border-[#242424] rounded-lg px-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none focus:border-[#C12026]/50 focus:ring-1 focus:ring-[#C12026]/30 transition-colors min-h-[72px]"
          rows={3}
        />
      </div>
      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={handlePost}
          disabled={!text.trim()}
          className="bg-[#C12026] hover:bg-[#9a1a1f] disabled:opacity-40 text-white border-0 flex items-center gap-1.5 text-xs font-semibold px-4"
        >
          <Send className="w-3.5 h-3.5" />
          Post
        </Button>
      </div>
    </div>
  )
}
