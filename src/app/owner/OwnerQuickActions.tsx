'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';

export default function OwnerQuickActions({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'ACCEPTED' | 'REJECTED'>('IDLE');
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (action: 'ACCEPT' | 'REJECT') => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Operation failed');
        setLoading(false);
        return;
      }

      setStatus(action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED');
      router.refresh();
    } catch {
      setError('Network error');
      setLoading(false);
    }
  };

  if (status === 'ACCEPTED') {
    return <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg">✓ Accepted</span>;
  }

  if (status === 'REJECTED') {
    return <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg">✕ Rejected</span>;
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-[11px] text-rose-600 font-medium">{error}</span>}
      <button
        type="button"
        disabled={loading}
        onClick={() => handleAction('REJECT')}
        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 rounded-lg transition-colors min-h-[44px] flex items-center gap-1"
      >
        <X className="h-3.5 w-3.5" />
        Reject
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => handleAction('ACCEPT')}
        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors min-h-[44px] flex items-center gap-1"
      >
        <Check className="h-3.5 w-3.5" />
        Accept
      </button>
    </div>
  );
}
