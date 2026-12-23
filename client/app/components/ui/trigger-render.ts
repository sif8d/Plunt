import * as React from "react"

export function resolveTriggerRender(
  children: React.ReactNode,
  render?: React.ReactElement
) {
  if (render) {
    return {
      render,
      children,
    }
  }

  const childItems = React.Children.toArray(children)

  if (childItems.length === 1 && React.isValidElement(childItems[0])) {
    return {
      render: childItems[0],
      children: null,
    }
  }

  return {
    render: undefined,
    children,
  }
}
