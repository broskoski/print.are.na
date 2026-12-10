export type PageSizeKey = "default" | "letter" | "a4"

export const PAGE_SIZES: Record<
  PageSizeKey,
  { label: string; width: string; height: string }
> = {
  default: {
    label: "Default page size (4.25 × 6.875 in)",
    width: "4.25in",
    height: "6.875in",
  },
  letter: { label: "US Letter (8.5 × 11 in)", width: "8.5in", height: "11in" },
  a4: { label: "A4 (210 × 297 mm)", width: "210mm", height: "297mm" },
}

const UNITS_PER_INCH: Record<string, number> = {
  in: 1,
  mm: 25.4,
  cm: 2.54,
  pt: 72,
  pc: 6,
  px: 96,
}

// Converts a CSS length such as "8.5in" or "210mm" to inches
export const toInches = (length?: string): number | null => {
  const match = /^([0-9]*\.?[0-9]+)(in|mm|cm|pt|pc|px)$/.exec(
    String(length || "").trim()
  )
  if (!match) return null
  return parseFloat(match[1]) / UNITS_PER_INCH[match[2]]
}

// Pages wider than this print images from the original upload,
// because the "large" version looks soft at full-page sizes
const LARGE_PAGE_MIN_WIDTH_IN = 5

export const isLargePage = (width?: string) =>
  (toInches(width) || 0) > LARGE_PAGE_MIN_WIDTH_IN
