import { useState, type FocusEvent, type FormEvent } from "react"

import { useFieldInvalidContext } from "~/components/ui/field-context"

type AriaInvalid =
  boolean | "true" | "false" | "grammar" | "spelling" | undefined
type ValidatableElement = HTMLInputElement | HTMLTextAreaElement

export function useNativeInvalid<T extends ValidatableElement>(
  ariaInvalid: AriaInvalid
) {
  const field = useFieldInvalidContext()
  const [invalid, setInvalid] = useState(false)

  const resolvedInvalid =
    ariaInvalid === undefined
      ? invalid || field?.invalid || undefined
      : ariaInvalid

  function updateInvalid(nextInvalid: boolean) {
    setInvalid(nextInvalid)
    field?.setInvalid(nextInvalid)
  }

  function handleBlur(event: FocusEvent<T>) {
    updateInvalid(!event.currentTarget.validity.valid)
  }

  function handleInput(event: FormEvent<T>) {
    if (!invalid) {
      return
    }

    updateInvalid(!event.currentTarget.validity.valid)
  }

  return {
    invalid: resolvedInvalid,
    handleBlur,
    handleInput,
  }
}
