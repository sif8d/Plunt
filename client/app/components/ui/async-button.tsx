import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { Button } from "~/components/ui/button"
import { Spinner } from "~/components/ui/spinner"

type AsyncButtonProps = React.ComponentProps<typeof Button> & {
  pendingMs?: number
}

type AsyncButtonClickEvent = Parameters<
  NonNullable<React.ComponentProps<typeof Button>["onClick"]>
>[0]

function hasTextContent(children: ReactNode): boolean {
  let hasText = false

  Children.forEach(children, (child) => {
    if (hasText) {
      return
    }

    if (typeof child === "string" || typeof child === "number") {
      hasText = String(child).trim().length > 0
      return
    }

    if (isValidElement<{ children?: ReactNode }>(child)) {
      hasText = hasTextContent(child.props.children)
    }
  })

  return hasText
}

/**
 * Temporary mock-only wrapper.
 * Remove this wrapper when Redux/API actions are implemented so every button can
 * own its dispatcher, pending state, loader, and local feedback.
 */
function AsyncButton({
  children,
  onClick,
  disabled,
  pendingMs = 650,
  type,
  ...props
}: AsyncButtonProps) {
  const [pending, setPending] = useState(false)
  const timerRef = useRef<number | null>(null)
  const showSpinner = hasTextContent(children)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  function handleClick(event: AsyncButtonClickEvent) {
    onClick?.(event)

    if (event.defaultPrevented || pending) {
      return
    }

    const form = (event.currentTarget as HTMLButtonElement).form

    if (type === "submit" && form && !form.checkValidity()) {
      form.reportValidity()
      return
    }

    setPending(true)
    timerRef.current = window.setTimeout(() => {
      setPending(false)
      timerRef.current = null
    }, pendingMs)
  }

  return (
    <Button
      {...props}
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      onClick={handleClick}
    >
      {pending ? (
        showSpinner ? (
          <>
            <Spinner />
            {children}
          </>
        ) : (
          <Spinner />
        )
      ) : (
        children
      )}
    </Button>
  )
}

export { AsyncButton }
