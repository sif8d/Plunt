import { useCallback } from "react"

import { closeDialog, openDialog } from "~/features/dialogs/dialog-slice"
import { useAppDispatch, useAppSelector } from "~/store/hooks"
import type { DialogContext, DialogName } from "~/types"

function contextKey(context?: DialogContext | null) {
  if (!context) {
    return ""
  }

  return Object.entries(context)
    .filter(([, value]) => value !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join("&")
}

export function useDialog(name: DialogName, context?: DialogContext) {
  const dispatch = useAppDispatch()
  const dialogState = useAppSelector((state) => state.dialogs)
  const key = contextKey(context)

  const isOpen =
    dialogState.isOpen &&
    dialogState.dialog === name &&
    contextKey(dialogState.context) === key

  const open = useCallback(() => {
    dispatch(
      openDialog({
        dialog: name,
        context: context ?? null,
      })
    )
  }, [context, dispatch, name])

  const close = useCallback(() => {
    if (!isOpen) {
      return
    }

    dispatch(closeDialog())
  }, [dispatch, isOpen])

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        open()
      } else {
        close()
      }
    },
    [close, open]
  )

  return {
    isOpen,
    open,
    close,
    setOpen,
  }
}
