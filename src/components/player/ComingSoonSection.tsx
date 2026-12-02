import React from 'react';
import { Package, Users } from 'lucide-react';
import { ServiceId } from './serviceThemes';

interface ComingSoonSectionProps {
  service: Exclude<ServiceId, 'book-court'>;
  onReturnToBookCourt: () => void;
}

export default function ComingSoonSection({
  service,
  onReturnToBookCourt,
}: ComingSoonSectionProps) {
  const isGear = service === 'rent-equipment';

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-12 px-4">
      <div className="bg-white rounded-2xl border border-[#E2E8E3] p-6 sm:p-10 text-center space-y-4">
        <div
          className={`inline-flex h-12 w-12 items-center justify-center rounded-xl mx-auto ${
            isGear ? 'bg-[#FFF3E8] text-[#9A5B13]' : 'bg-[#F1EEFA] text-[#5B4397]'
          }`}
        >
          {isGear ? <Package className="h-6 w-6" /> : <Users className="h-6 w-6" />}
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#104D35]">
            Coming Soon
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#14221A] tracking-tight">
            {isGear ? 'Sports Equipment Rentals' : 'Assemble Teammates & Matches'}
          </h2>
          <p className="text-xs sm:text-sm text-[#66736B] max-w-md mx-auto leading-relaxed">
            {isGear
              ? 'Rent cricket kits, badminton racquets, footballs, and protective gear alongside your venue booking or for solo practice.'
              : 'Find local sports partners in Raipur, join open matches, and split turf costs cleanly with verified players.'}
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onReturnToBookCourt}
            className="inline-flex items-center justify-center rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold text-xs sm:text-sm px-6 py-3 min-h-[44px] transition-all duration-150"
          >
            Browse Available Courts
          </button>
        </div>
      </div>
    </div>
  );
}
