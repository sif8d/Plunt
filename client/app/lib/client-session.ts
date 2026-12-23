export type ClientSession = {
  device: "phone" | "computer" | "unknown"
  browser: string | null
  location: string | null
  date: string | null
}

export const getClientSession = (): ClientSession => {
  const userAgent =
    typeof navigator !== "undefined" ? navigator.userAgent : ""

  const device: ClientSession["device"] = /Mobi|Android|iPhone|iPad/i.test(
    userAgent
  )
    ? "phone"
    : "computer"

  let browser: string | null = null
  if (/Chrome\//i.test(userAgent)) browser = "Chrome"
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox"
  else if (/Safari\//i.test(userAgent)) browser = "Safari"
  else if (/Edg\//i.test(userAgent)) browser = "Edge"

  return {
    device,
    browser,
    location: null,
    date: new Date().toISOString(),
  }
}
