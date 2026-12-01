import React from 'react';
import Image from 'next/image';

export interface BrandLogoProps {
  variant?: 'horizontal' | 'symbol' | 'original';
  size?: 'sm' | 'md' | 'lg';
  alt?: string;
  className?: string;
  priority?: boolean;
}

const ASSET_MAP = {
  horizontal: {
    src: '/brand/logo-horizontal.png',
    intrinsicWidth: 827,
    intrinsicHeight: 160,
  },
  symbol: {
    src: '/brand/logo-symbol.png',
    intrinsicWidth: 494,
    intrinsicHeight: 336,
  },
  original: {
    src: '/brand/logo-original.png',
    intrinsicWidth: 777,
    intrinsicHeight: 502,
  },
};

const SIZE_CLASSES: Record<'horizontal' | 'symbol' | 'original', Record<'sm' | 'md' | 'lg', string>> = {
  horizontal: {
    sm: 'h-[34px] w-auto max-w-[180px]',
    md: 'h-[44px] sm:h-[46px] w-auto max-w-[235px] sm:max-w-[248px]',
    lg: 'h-[48px] sm:h-[54px] w-auto max-w-[260px] sm:max-w-[290px]',
  },
  symbol: {
    sm: 'h-7 w-auto',
    md: 'h-10 sm:h-11 w-auto',
    lg: 'h-12 sm:h-14 w-auto',
  },
  original: {
    sm: 'h-16 w-auto',
    md: 'h-24 w-auto',
    lg: 'h-32 w-auto',
  },
};

export default function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  alt = 'BookMyPlay',
  className = '',
  priority = false,
}: BrandLogoProps) {
  const asset = ASSET_MAP[variant];
  const sizeClass = SIZE_CLASSES[variant][size];

  return (
    <Image
      src={asset.src}
      alt={alt}
      width={asset.intrinsicWidth}
      height={asset.intrinsicHeight}
      priority={priority}
      unoptimized
      className={`object-contain object-left select-none ${sizeClass} ${className}`}
    />
  );
}
