'use client'

import Link from 'next/link'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html>
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-muted-foreground">{error.message || 'A critical error occurred'}</p>
          <div className="flex gap-2">
            <button onClick={reset} className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
              Try Again
            </button>
            <Link href="/" className="px-4 py-2 border rounded-md">Go Home</Link>
          </div>
        </div>
      </body>
    </html>
  )
}
