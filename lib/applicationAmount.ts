export function parseApplicationAmount(value: string): number | null {
  const cleaned = value.replace(/[^\d.]/g, '')
  if (!cleaned) return null
  const amount = Number(cleaned)
  if (!Number.isFinite(amount) || amount <= 0) return null
  return amount
}

/**
 * Cleans raw amount input as the user types: keeps digits and one decimal
 * point (max 2 decimals), drops leading zeros. Returns null when the result
 * would be above `max`, so the caller can ignore that keystroke or paste.
 * Values below `min` are allowed here because they may still be typed
 * (e.g. "5" on the way to "5000"); use validateApplicationAmount for that.
 */
export function sanitizeAmountInput(raw: string, max?: number | null): string | null {
  let cleaned = raw.replace(/[^\d.]/g, '')
  const dot = cleaned.indexOf('.')
  if (dot !== -1) {
    cleaned = cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '').slice(0, 2)
  }
  cleaned = cleaned.replace(/^0+(?=\d)/, '')
  if (max != null && cleaned) {
    const amount = Number(cleaned)
    if (Number.isFinite(amount) && amount > max) return null
  }
  return cleaned
}

const MONEY_FORMAT: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: true,
}

function formatNgnAmount(amount: number): string {
  return `NGN${amount.toLocaleString('en-NG', MONEY_FORMAT)}`
}

export function formatApplicationAmountHint(min?: number | null, max?: number | null): string {
  if (min != null && max != null) {
    return `Enter between ${formatNgnAmount(min)} and ${formatNgnAmount(max)}`
  }
  if (min != null) return `Minimum ${formatNgnAmount(min)}`
  if (max != null) return `Maximum ${formatNgnAmount(max)}`
  return 'Enter the amount you want to apply for'
}

export function validateApplicationAmount(
  amount: number,
  min?: number | null,
  max?: number | null,
): string | null {
  if (min != null && amount < min) {
    return `Amount must be at least ${formatNgnAmount(min)}`
  }
  if (max != null && amount > max) {
    return `Amount must not exceed ${formatNgnAmount(max)}`
  }
  return null
}

export function defaultApplicationAmountValue(
  amount?: number | null,
  amountMin?: number | null,
): string {
  if (amount != null && Number.isFinite(amount) && amount > 0) return String(amount)
  if (amountMin != null && Number.isFinite(amountMin) && amountMin > 0) return String(amountMin)
  return ''
}
