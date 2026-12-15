'use client';

import { useSearchParams } from 'next/navigation';

import { GuarantorInviteScreen } from '@/components/guarantor/GuarantorInviteScreen';

/** Page a guarantor opens from the invite email: /guarantor/accept?token=… */
export default function GuarantorAcceptPage() {
  const token = useSearchParams()?.get('token')?.trim() ?? '';
  return <GuarantorInviteScreen key={token} token={token} />;
}
