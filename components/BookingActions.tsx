'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Confirm / cancel buttons for one booking; the page is re-read afterwards so the new status shows. */
export default function BookingActions({
  id,
  confirm,
  cancel,
}: {
  id: string;
  confirm?: boolean;
  cancel?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function change(status: 'CONFIRMED' | 'CANCELLED') {
    if (status === 'CANCELLED' && !window.confirm('이 예약을 취소할까요? 취소한 예약은 되돌릴 수 없습니다.'))
      return;
    setBusy(true);
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok)
      alert((await res?.json().catch(() => null))?.error ?? '처리하지 못했습니다. 다시 시도해 주세요.');
    router.refresh();
  }

  return (
    <div className="booking-actions">
      {confirm && (
        <button type="button" disabled={busy} onClick={() => change('CONFIRMED')}>
          예약 확정
        </button>
      )}
      {cancel && (
        <button type="button" className="ghost" disabled={busy} onClick={() => change('CANCELLED')}>
          예약 취소
        </button>
      )}
    </div>
  );
}
