'use client';

import React, { useState } from 'react';
import PlayerHeader from './PlayerHeader';
import MobileBottomNavigation from './MobileBottomNavigation';
import ProfileModal from './ProfileModal';

interface PlayerPageChromeProps {
  user: {
    id: string;
    phone: string;
    role: string;
    fullName: string;
    primarySport?: string | null;
  };
  showBottomNav?: boolean;
  children: React.ReactNode;
}

export default function PlayerPageChrome({
  user,
  showBottomNav = true,
  children,
}: PlayerPageChromeProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#F6F8F6] pb-24 md:pb-12">
      <PlayerHeader user={user} onProfileClick={() => setProfileOpen(true)} />
      {children}
      {showBottomNav && (
        <MobileBottomNavigation
          onOpenProfile={() => setProfileOpen(true)}
          profileOpen={profileOpen}
        />
      )}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
      />
    </div>
  );
}
