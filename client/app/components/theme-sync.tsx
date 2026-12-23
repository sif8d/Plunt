import { useEffect } from "react"

import { useGetSettingsSectionQuery } from "~/api/users"
import { applyTheme, storeTheme } from "~/lib/theme"
import { useAppSelector } from "~/store/hooks"
import type { ApiOwnSettings } from "~/types"

export function ThemeSync() {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated)
  const { data } = useGetSettingsSectionQuery("general", {
    skip: !isAuthenticated,
  })
  const theme = (
    data?.data as ApiOwnSettings["general"] | undefined
  )?.theme

  useEffect(() => {
    if (!theme) {
      return
    }

    storeTheme(theme)
    applyTheme(theme)

    if (theme !== "system") {
      return
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => applyTheme("system")
    media.addEventListener("change", handleChange)

    return () => media.removeEventListener("change", handleChange)
  }, [theme])

  return null
}
