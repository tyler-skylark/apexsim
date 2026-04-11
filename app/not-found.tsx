import Link from 'next/link'
import Image from 'next/image'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-12">
        <Image src="/logo-04.png" alt="Apex Sim Lounge" width={160} height={42} className="h-9 w-auto opacity-60" />
      </Link>

      <div className="track-line w-24 mx-auto mb-10" />

      <p className="text-[#C12026] text-xs font-mono uppercase tracking-widest mb-4">404</p>
      <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Off track.</h1>
      <p className="text-zinc-500 text-base max-w-sm mb-10">
        That page doesn&apos;t exist. Head back to the pits and try again.
      </p>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C12026] hover:bg-[#9a1a1f] text-white text-sm font-semibold uppercase tracking-wider rounded transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 px-6 py-2.5 border border-white/10 text-white/60 hover:text-white text-sm font-semibold uppercase tracking-wider rounded transition-colors"
        >
          Book a Rig
        </Link>
      </div>
    </div>
  )
}
