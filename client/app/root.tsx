import { Provider } from "react-redux"
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router"

import { AuthBootstrap } from "~/components/auth-bootstrap"
import { ErrorPage } from "~/components/error-page"
import { NotificationSocket } from "~/components/notification-socket"
import { ThemeSync } from "~/components/theme-sync"
import { Toaster } from "~/components/ui/toast"
import { useConnectionToast } from "~/hooks/use-connection-toast"
import { THEME_INIT_SCRIPT } from "~/lib/theme"
import { store } from "~/store"
import type { Route } from "../.react-router/types/app/+types/root"
import "./app.css"

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <Meta />
        <link rel="stylesheet" href="./app.css?url" precedence="high" />
        <Links />
      </head>
      <body
        className="min-h-screen min-w-sm bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  useConnectionToast()

  return (
    <Provider store={store}>
      <ThemeSync />
      <AuthBootstrap />
      <NotificationSocket />
      <Toaster>
        <div className="w-full">
          <Outlet />
        </div>
      </Toaster>
    </Provider>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong"
  let description =
    "We couldn’t complete that request. Please try again in a moment."

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "Page not found"
      description =
        "The page you’re looking for may have moved, been deleted, or never existed."
    } else {
      title = `Request failed (${error.status})`
      description =
        "The server could not complete this request. You can try again or go back home."
    }
  }

  return <ErrorPage title={title} description={description} />
}
