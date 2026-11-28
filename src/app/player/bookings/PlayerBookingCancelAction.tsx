'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PlayerBookingCancelAction({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this pending booking request?')) return;

    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CANCEL' }),
      });

      const data = await res.json();
      if (data.success) {
        router.refresh();
      } else {
        alert(data.error || 'Failed to cancel');
      }
    } catch {
      alert('Network error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <button
      type="button"
      disabled={cancelling}
      onClick={handleCancel}
      className="text-xs font-semibold text-rose-600 hover:text-rose-800 hover:underline min-h-[36px] flex items-center"
    >
      {cancelling ? 'Cancelling...' : 'Cancel Request'}
    </button>
  );
}
