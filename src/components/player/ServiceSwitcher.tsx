'use client';

import React from 'react';
import { SERVICE_THEMES, ServiceId } from './serviceThemes';

interface ServiceSwitcherProps {
  activeService: ServiceId;
  onSelect: (service: ServiceId) => void;
  variant: 'mobile' | 'desktop';
}

const ORDERED_SERVICES: ServiceId[] = ['rent-equipment', 'book-court', 'assemble-players'];

function ConcaveShoulder({ side, fill }: { side: 'left' | 'right'; fill: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`pointer-events-none absolute bottom-0 h-3 w-3 ${
        side === 'left' ? '-left-3' : '-right-3'
      }`}
    >
      {side === 'left' ? (
        <path d="M12,0 L12,12 L0,12 A12,12 0 0 0 12,0 Z" fill={fill} />
      ) : (
        <path d="M0,0 L0,12 L12,12 A12,12 0 0 1 0,0 Z" fill={fill} />
      )}
    </svg>
  );
}

export default function ServiceSwitcher({
  activeService,
  onSelect,
  variant,
}: ServiceSwitcherProps) {
  const isMobile = variant === 'mobile';

  if (isMobile) {
    return (
      <div className="md:hidden w-full bg-[#082D20] px-3 pt-1">
        <div
          role="tablist"
          aria-label="BookMyPlay services"
          className="grid grid-cols-3 items-end gap-1"
        >
          {ORDERED_SERVICES.map((id) => {
            const theme = SERVICE_THEMES[id];
            const isActive = activeService === id;

            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(id)}
                style={{
                  backgroundColor: isActive ? theme.bgHex : 'rgba(255, 255, 255, 0.08)',
                }}
                className={`relative flex flex-col items-center justify-center text-center transition-all duration-200 motion-reduce:transition-none min-h-[46px] px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F45C] ${
                  isActive
                    ? 'rounded-t-2xl pt-2.5 pb-2.5 z-10 text-[#14221A]'
                    : 'rounded-t-xl mb-1.5 py-2 text-white/85 hover:text-white'
                }`}
              >
                {isActive && (
                  <>
                    <ConcaveShoulder side="left" fill={theme.bgHex} />
                    <ConcaveShoulder side="right" fill={theme.bgHex} />
                  </>
                )}

                <span
                  className={`text-xs sm:text-[13px] leading-tight tracking-tight ${
                    isActive ? 'font-bold text-[#104D35]' : 'font-semibold'
                  }`}
                >
                  {theme.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="hidden md:block w-full bg-white border-b border-[#E2E8E3]/80 py-3.5">
      <div className="mx-auto max-w-[1440px] md:px-8 lg:px-10 xl:px-12">
        <div
          role="tablist"
          aria-label="BookMyPlay services"
          className="w-full grid grid-cols-3 gap-3 lg:gap-4"
        >
          {ORDERED_SERVICES.map((id) => {
            const theme = SERVICE_THEMES[id];
            const isActive = activeService === id;

            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(id)}
                className={`flex flex-col items-start justify-center text-left rounded-xl min-h-[68px] px-5 py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#104D35] ${
                  isActive
                    ? 'bg-[#0E3F2C] text-white border border-[#0E3F2C]'
                    : 'bg-[#F6F8F6] hover:bg-[#EDF2EE] text-[#14221A] border border-[#E2E8E3]'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="text-[15px] font-bold tracking-tight leading-snug">
                    {theme.label}
                  </span>
                  {theme.badgeText && (
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-white text-[#66736B] border border-[#E2E8E3]'
                      }`}
                    >
                      {theme.badgeText}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs mt-0.5 leading-snug ${
                    isActive ? 'text-white/80' : 'text-[#66736B]'
                  }`}
                >
                  {theme.shortDesc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
