import React from 'react';
import { LOGOS } from '../lib/constants';

export default function Logo({ size = 36, variant = 'icon', className = '' }) {
  const src = variant === 'full' ? LOGOS.fullDark : LOGOS.iconLight;
  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="brand-logo">
      <img src={src} alt="SYRIA14" style={{ height: size, width: size }} className="object-contain rounded-md" />
      <div className="flex flex-col leading-none">
        <span className="text-base font-semibold tracking-[0.18em] text-foreground">SYRIA<span className="text-primary">14</span></span>
        <span className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground hidden sm:block">Unlock Your Perfect Stay</span>
      </div>
    </div>
  );
}
