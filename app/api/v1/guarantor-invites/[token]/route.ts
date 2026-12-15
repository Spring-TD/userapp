import type { NextRequest } from "next/server"

import { proxyGuarantorInvite } from "@/lib/server/guarantorInviteProxy"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteParams = { params: Promise<{ token: string }> }

/** GET /api/v1/guarantor-invites/:token — load an invite (public). */
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { token } = await params
  return proxyGuarantorInvite(request, token)
}
