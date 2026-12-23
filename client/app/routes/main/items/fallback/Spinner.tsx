import { Spinner } from "~/components/ui/spinner"

export default function FallbackSpinner() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Spinner />
    </div>
  )
}
