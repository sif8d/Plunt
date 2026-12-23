import { createContext, useContext } from "react"

export type FieldInvalidContextValue = {
  invalid: boolean
  setInvalid: (invalid: boolean) => void
}

export const FieldInvalidContext =
  createContext<FieldInvalidContextValue | null>(null)

export function useFieldInvalidContext() {
  return useContext(FieldInvalidContext)
}
