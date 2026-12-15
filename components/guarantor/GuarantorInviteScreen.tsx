'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { AlertCircle, CheckCircle2, Link2Off, Loader2 } from 'lucide-react';

import { StorefrontMerchantLogo } from '@/components/mobile-v2/StorefrontMerchantLogo';
import { PrimaryButton } from '@/components/mobile-v2/kyc-onboarding/ui';
import { useMobileV2Tenant } from '@/contexts/MobileV2TenantContext';
import {
  useGetApiV1GuarantorInvitesToken,
  usePostApiV1GuarantorInvitesTokenAccept,
} from '@/lib/generated/userapp/applications-—-guarantor/applications-—-guarantor';
import type { GuarantorInviteView } from '@/lib/generated/userapp/model';
import { apiErrorMessage } from '@/lib/http/apiErrorMessage';
import { pickManifestIconUrl } from '@/lib/webAppManifest';

const NIN_LENGTH = 11;
const PUBLIC_REQUEST = { includeAuth: false } as const;

/** Trims a value, dropping the placeholder the application form sends for fields it does not collect. */
function displayValue(value?: string): string | undefined {
  const text = value?.trim();
  return text && text.toLowerCase() !== 'not specified' ? text : undefined;
}

function productTypeLabel(type?: string): string {
  return type?.trim().toLowerCase().replace(/_/g, ' ') || 'loan';
}

function Shell({ children }: { children: ReactNode }) {
  const { branding, pwaManifest, displayName } = useMobileV2Tenant();
  return (
    <main className="sf-page-bg flex h-full min-h-0 flex-col overflow-y-auto px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-12 text-[#1E293B]">
      <StorefrontMerchantLogo
        companyLogoUrl={branding?.companyLogoUrl}
        manifestIconUrl={pickManifestIconUrl(pwaManifest)}
        companyName={displayName}
        fallbackText="Spring"
        className="mb-8 text-center"
      />
      {children}
    </main>
  );
}

function StatusMessage({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Shell>
      <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center" role="status">
        {icon}
        <h1 className="mt-5 text-xl font-bold text-[var(--sf-ink,#1E1B4B)]">{title}</h1>
        <p className="mt-2 max-w-[300px] text-sm leading-relaxed text-gray-600">{children}</p>
        {action ? <div className="mt-8 w-full">{action}</div> : null}
      </div>
    </Shell>
  );
}

function InviteDetails({ invite }: { invite: GuarantorInviteView }) {
  const rows = [
    ['Applicant', invite.applicantName],
    ['Product', invite.productName],
    ['Your name', invite.guarantor?.fullName],
    ['Email', invite.guarantor?.email],
    ['Phone', invite.guarantor?.phone],
    ['Occupation', invite.guarantor?.occupation],
    ['Relationship', invite.guarantor?.relationship],
  ].flatMap(([label, raw]) => {
    const value = displayValue(raw);
    return value ? [{ label: label as string, value }] : [];
  });

  return (
    <dl className="divide-y divide-gray-100 rounded-2xl bg-white px-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex items-start justify-between gap-4 py-3 text-sm">
          <dt className="shrink-0 text-gray-500">{label}</dt>
          <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function AcceptForm({ token, invite, onAccepted }: { token: string; invite: GuarantorInviteView; onAccepted: () => void }) {
  const [nin, setNin] = useState('');
  const accept = usePostApiV1GuarantorInvitesTokenAccept({ request: PUBLIC_REQUEST });

  const applicant = displayValue(invite.applicantName) ?? 'the applicant';
  const ready = nin.length === NIN_LENGTH;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ready || accept.isPending) return;
    accept.mutate({ token, data: { nin } }, { onSuccess: onAccepted });
  };

  return (
    <form onSubmit={submit} className="mt-6 flex flex-1 flex-col">
      <label htmlFor="guarantor-nin" className="mb-2 text-sm font-semibold">
        National Identification Number (NIN)
      </label>
      <input
        id="guarantor-nin"
        inputMode="numeric"
        autoComplete="off"
        placeholder="11-digit NIN"
        value={nin}
        onChange={(event) => {
          setNin(event.target.value.replace(/\D/g, '').slice(0, NIN_LENGTH));
          if (accept.isError) accept.reset();
        }}
        disabled={accept.isPending}
        aria-invalid={accept.isError}
        aria-describedby={accept.isError ? 'guarantor-error guarantor-nin-help' : 'guarantor-nin-help'}
        className="h-14 w-full rounded-2xl bg-white px-4 text-base tabular-nums tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.03)] placeholder:tracking-normal placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--sf-primary,#2563EB)]"
      />
      <p id="guarantor-nin-help" className="mt-2 text-xs text-gray-500">
        Don&apos;t know your NIN? Dial *346# on your phone, or check your NIN slip.
      </p>

      {accept.isError ? (
        <p id="guarantor-error" role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {apiErrorMessage(accept.error, 'We could not submit your details. Please try again.')}
        </p>
      ) : null}

      <div className="mt-auto pt-8">
        <PrimaryButton type="submit" loading={accept.isPending} disabled={!ready}>
          {accept.isPending ? 'Submitting…' : 'Accept'}
        </PrimaryButton>
        <p className="mt-4 text-center text-xs text-gray-500">
          By accepting, you agree to be a guarantor for {applicant} and to your NIN being used for this application.
        </p>
      </div>
    </form>
  );
}

export function GuarantorInviteScreen({ token }: { token: string }) {
  const [accepted, setAccepted] = useState(false);
  const { data, error, isPending, isFetching, refetch } = useGetApiV1GuarantorInvitesToken(token, {
    query: { enabled: Boolean(token) },
    request: PUBLIC_REQUEST,
  });
  const invite = data?.data;

  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (!token || status === 404 || status === 410) {
    return (
      <StatusMessage icon={<Link2Off className="h-14 w-14 text-gray-400" aria-hidden />} title="This link isn’t valid">
        The invite may have expired or the link may be incomplete. Open the link from your email again, or ask the
        applicant to send a new invite.
      </StatusMessage>
    );
  }

  if (isPending) {
    return (
      <Shell>
        <div className="flex flex-1 items-center justify-center pb-16" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--sf-primary,#2563EB)]" aria-hidden />
          <span className="sr-only">Loading your invite</span>
        </div>
      </Shell>
    );
  }

  if (!invite) {
    return (
      <StatusMessage
        icon={<AlertCircle className="h-14 w-14 text-red-500" aria-hidden />}
        title="We couldn’t load your invite"
        action={
          <PrimaryButton loading={isFetching} onClick={() => void refetch()}>
            Try again
          </PrimaryButton>
        }
      >
        {apiErrorMessage(error, 'Check your internet connection and try again.')}
      </StatusMessage>
    );
  }

  const applicant = displayValue(invite.applicantName) ?? 'The applicant';

  if (accepted || invite.status === 'accepted') {
    return (
      <StatusMessage
        icon={<CheckCircle2 className="h-16 w-16 text-green-600" aria-hidden />}
        title={accepted ? 'Thank you, you’re all set' : 'You’ve already accepted'}
      >
        You are now a guarantor for {displayValue(invite.applicantName) ?? 'this application'}. There is nothing else you
        need to do, and you can close this page.
      </StatusMessage>
    );
  }

  return (
    <Shell>
      <h1 className="text-2xl font-bold leading-tight text-[var(--sf-ink,#1E1B4B)]">
        {applicant} asked you to be their guarantor
      </h1>
      <p className="mb-6 mt-2 text-sm leading-relaxed text-gray-600">
        This is for a {productTypeLabel(invite.productType)} application. Check the details below, then enter your NIN to
        accept.
      </p>
      <InviteDetails invite={invite} />
      <AcceptForm token={token} invite={invite} onAccepted={() => setAccepted(true)} />
    </Shell>
  );
}
