import { useEffect } from "react"

import { toastError, toastSuccess } from "~/lib/toast"

export function useConnectionToast() {
  useEffect(() => {
    function handleOffline() {
      toastError({
        title: "Connection lost",
        description: "Check your internet connection and try again.",
      })
    }

    function handleOnline() {
      toastSuccess({
        title: "Back online",
        description: "Your connection has been restored.",
      })
    }

    window.addEventListener("offline", handleOffline)
    window.addEventListener("online", handleOnline)

    return () => {
      window.removeEventListener("offline", handleOffline)
      window.removeEventListener("online", handleOnline)
    }
  }, [])
}
