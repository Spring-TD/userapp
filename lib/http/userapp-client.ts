import api, { type ApiRequestConfig } from "@/lib/api"

/**
 * Orval mutator for specs/userapp.json. Reuses the app's axios instance (tenant headers,
 * Bearer token, 401 refresh). Spec paths already start with /api/v1, so the instance's
 * "/api" base URL is cleared and requests hit the same-origin BFF routes.
 *
 * Pass `request: { includeAuth: false }` to a generated hook for public endpoints.
 */
export const userappClient = <T>(config: ApiRequestConfig, options?: ApiRequestConfig): Promise<T> => {
  return api.request<T>({ ...config, ...options, baseURL: "" }).then(({ data }) => data)
}
