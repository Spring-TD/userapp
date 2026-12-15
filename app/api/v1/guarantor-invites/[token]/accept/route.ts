import type { NextRequest } from "next/server"

import { proxyGuarantorInvite } from "@/lib/server/guarantorInviteProxy"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteParams = { params: Promise<{ token: string }> }

/** POST /api/v1/guarantor-invites/:token/accept — accept an invite with a NIN (public). */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const { token } = await params
  return proxyGuarantorInvite(request, token, "accept")
}
