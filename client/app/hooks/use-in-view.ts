import { useEffect, useRef, type RefObject } from "react"

export function useInView<T extends Element>(
  enabled: boolean,
  onInView: () => void,
  rootMargin = "120px"
): RefObject<T | null> {
  const ref = useRef<T>(null)
  const callbackRef = useRef(onInView)
  callbackRef.current = onInView

  useEffect(() => {
    const element = ref.current

    if (!enabled || !element) {
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          callbackRef.current()
        }
      },
      { rootMargin }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, rootMargin])

  return ref
}
