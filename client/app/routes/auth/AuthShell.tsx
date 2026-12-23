import type { ReactNode } from "react"

import { CardDescription } from "~/components/ui/card"

type AuthShellProps = {
  children: ReactNode
  wide?: boolean
}

export default function AuthShell({ children, wide = false }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className={wide ? "w-full max-w-xl" : "w-full max-w-md"}>
          {children}
        </div>
      </main>

      <footer className="flex justify-center px-4 pb-6">
        <CardDescription>© 2026 Plunt. All rights reserved.</CardDescription>
      </footer>
    </div>
  )
}
