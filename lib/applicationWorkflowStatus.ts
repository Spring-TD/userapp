import type { StorefrontApplicationLoanWorkflowStatus } from "@/lib/generated/userapp/model"

/**
 * How the storefront treats each `loanWorkflowStatus` in specs/userapp.json:
 *   draft       – the applicant is still filling in the application
 *   in_progress – can be set while the applicant is still applying (a guarantor was added, or
 *                 requirements were saved), so it does not prove the application was submitted
 *   review      – with the lender, or already decided
 *
 * Typed against the generated enum: a status added to the spec is a type error until it is handled here.
 */
const SPEC_STATUS_STAGE: Record<StorefrontApplicationLoanWorkflowStatus, "draft" | "in_progress" | "review"> = {
  requested: "draft",
  guarantor_invite_pending: "in_progress",
  guarantor_accepted: "in_progress",
  requirements_submitted: "in_progress",
  under_review: "review",
  approved: "review",
  declined: "review",
  blacklisted: "review",
}

type WithStatus = { loanWorkflowStatus?: string } | null | undefined

function normalize(application: WithStatus): string {
  return String(application?.loanWorkflowStatus || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
}

export function specStatusStage(application: WithStatus) {
  const stages: Record<string, "draft" | "in_progress" | "review" | undefined> = SPEC_STATUS_STAGE
  return stages[normalize(application)]
}

/** What an undecided application is waiting on: it needs both the lender's checks and the guarantor. */
export function pendingReviewDescription(application: WithStatus, fallback: string): string {
  switch (normalize(application)) {
    case "guarantor_invite_pending":
      return "Waiting for your guarantor to accept their invite. Your application can only be approved after they accept."
    case "guarantor_accepted":
      return "Your guarantor has accepted. Waiting for the lender to finish reviewing your application."
    default:
      return fallback
  }
}
