const RTL_CHAR_PATTERN =
  /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u07C0-\u07FF\u0800-\u085F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u

export function getTextDirection(text?: string | null): "rtl" | "ltr" {
  if (!text) {
    return "ltr"
  }

  const firstLetter = text.match(/\p{L}/u)?.[0]

  return firstLetter && RTL_CHAR_PATTERN.test(firstLetter) ? "rtl" : "ltr"
}
