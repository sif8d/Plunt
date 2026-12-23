import { useEffect } from "react"

import { useGetMeQuery } from "~/api/users"
import { clearCredentials, updateUser } from "~/features/auth/auth-slice"
import { clearStoredAuth } from "~/lib/auth-storage"
import {
  isDeactivateDuration,
  saveDeactivationInfo,
} from "~/lib/deactivation"
import { toUserSummary } from "~/lib/api-mappers"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

export function AuthBootstrap() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, accessToken } = useAppSelector(state => state.auth)

  const { data, error } = useGetMeQuery(undefined, {
    skip: !isAuthenticated || !accessToken,
  })

  useEffect(() => {
    if (data) {
      dispatch(updateUser(toUserSummary(data)))
    }
  }, [data, dispatch])

  useEffect(() => {
    if (error) {
      const value = error as {
        status?: number | string
        data?: {
          status?: string
          duration?: unknown
          deactivatedAt?: unknown
        }
      }
      const status = value.status

      if (status === 403 && value.data?.status === "deactive") {
        if (
          typeof value.data.deactivatedAt === "string" &&
          isDeactivateDuration(value.data.duration)
        ) {
          saveDeactivationInfo({
            deactivatedAt: value.data.deactivatedAt,
            duration: value.data.duration,
          })
        }
        clearStoredAuth()
        window.location.replace("/account-deactivated")
        return
      }

      if (
        status === 401 ||
        (status === 403 && value.data?.status !== "deleted")
      ) {
        dispatch(clearCredentials())
      }
    }
  }, [error, dispatch])

  return null
}
