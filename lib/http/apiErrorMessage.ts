import { isAxiosError } from "axios"

/** User-facing text for a failed request: the API's own 4xx message, otherwise `fallback`. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  // No response or a gateway failure: the raw text is technical, so show the fallback.
  if (!isAxiosError(error) || !error.response || error.response.status >= 500) return fallback
  const body = error.response.data as { error?: unknown; message?: unknown } | undefined
  for (const value of [body?.error, body?.message]) {
    if (typeof value === "string" && value.trim()) return value
  }
  return fallback
}
