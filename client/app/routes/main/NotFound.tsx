import { ErrorPage } from "~/components/error-page"

export default function NotFound() {
  return (
    <ErrorPage
      embedded
      title="Page not found"
      description="The page you’re looking for may have moved, been deleted, or never existed."
    />
  )
}
