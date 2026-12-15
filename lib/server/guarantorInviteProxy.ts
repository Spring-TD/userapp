import type { NextRequest } from "next/server"

import { proxyAccountMsGateway } from "@/lib/server/accountMsGatewayProxy"
import { forwardStorefrontHeaders } from "@/lib/server/forwardStorefrontHeaders"

/**
 * Proxies the public guarantor invite endpoints. The invite token is the only credential, so a
 * signed-in visitor's session is deliberately not forwarded.
 */
export async function proxyGuarantorInvite(request: NextRequest, token: string, action?: "accept") {
  const headers: Record<string, string> = { ...forwardStorefrontHeaders(request), Accept: "application/json" }
  let body: Buffer | undefined
  if (request.method === "POST") {
    headers["Content-Type"] = "application/json"
    body = Buffer.from(await request.arrayBuffer())
  }

  return proxyAccountMsGateway(request, {
    pathSegments: ["guarantor-invites", encodeURIComponent(token), ...(action ? [action] : [])],
    headers,
    body,
    logTag: "guarantor-invites",
  })
}
