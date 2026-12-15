import { defineConfig } from "orval"

/**
 * One spec for the storefront API (account-ms routes /api/v1/* to every microservice):
 *   specs/userapp.json          → OpenAPI spec (committed; `npm run gen:update` re-fetches it)
 *   lib/http/userapp-client.ts  → request function (same-origin BFF, tenant + auth headers, 401 refresh)
 *   lib/generated/userapp/      → generated React Query hooks, request functions and types (gitignored; `npm run gen`)
 *
 * Calls go to this app's own /api/v1/* routes, so an endpoint also needs a matching
 * proxy under app/api/v1/ before its generated hook works in the browser.
 */
export default defineConfig({
  userapp: {
    input: {
      target: "./specs/userapp.json",
    },
    output: {
      mode: "tags-split",
      target: "./lib/generated/userapp/",
      schemas: "./lib/generated/userapp/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./lib/http/userapp-client.ts",
          name: "userappClient",
        },
        // Defaults: GET → useQuery, every other verb → useMutation.
        query: {
          signal: true,
        },
      },
    },
  },
})
