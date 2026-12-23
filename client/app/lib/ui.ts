import { cn } from "~/lib/utils"

type UiPart =
  | "page"
  | "pageWithHeader"
  | "pageWide"
  | "pageHeader"
  | "content"
  | "contentWide"
  | "stack"
  | "settingsLayout"
  | "settingsSidebar"
  | "settingsContent"
  | "settingsPanel"
  | "chatLayout"
  | "chatSidebar"
  | "chatInfo"
  | "dialog"
  | "dialogWide"
  | "tabletStack"

const uiParts: Record<UiPart, string> = {
  page: "mx-auto w-full max-w-2xl px-3 py-3 sm:px-6 sm:py-4",
  pageWithHeader: "mx-auto w-full max-w-2xl px-3 pb-3 sm:px-6 sm:pb-4",
  pageWide: "mx-auto w-full max-w-4xl px-3 py-6 sm:px-6 sm:py-8 lg:py-12",
  pageHeader:
    "sticky top-0 z-20 flex w-full flex-wrap items-center justify-between gap-2 border-b bg-background pb-1",
  content: "mx-auto w-full max-w-2xl",
  contentWide: "mx-auto w-full max-w-4xl",
  stack: "flex flex-col gap-3 sm:gap-4",
  settingsLayout: "flex h-full flex-col overflow-hidden md:flex-row",
  settingsSidebar: "hidden shrink-0 md:flex",
  settingsContent: "flex-1 overflow-hidden p-2 md:ps-0",
  settingsPanel: "flex w-full max-w-lg flex-col items-stretch gap-4 p-2",
  chatLayout: "flex h-full w-full flex-col gap-2 p-2 xl:flex-row",
  chatSidebar:
    "h-60 w-full shrink-0 overflow-hidden xl:h-full xl:w-sm xl:min-w-sm",
  chatInfo: "hidden shrink-0 xl:flex xl:w-sm xl:min-w-sm",
  dialog: "w-[calc(100vw-2rem)] sm:w-auto",
  dialogWide: "w-[calc(100vw-2rem)] sm:w-auto sm:max-w-5xl",
  tabletStack: "flex flex-col gap-4 lg:flex-row",
}

export function appUi(part: UiPart, className?: string) {
  return cn(uiParts[part], className)
}
