export type ServiceId = 'rent-equipment' | 'book-court' | 'assemble-players';

export interface ServiceTheme {
  id: ServiceId;
  label: string;
  shortDesc: string;
  bgHex: string;
  accentHex: string;
  heroImage: string;
  heroAlt: string;
  badgeText?: string;
}

export const SERVICE_THEMES: Record<ServiceId, ServiceTheme> = {
  'rent-equipment': {
    id: 'rent-equipment',
    label: 'Rent Gear',
    shortDesc: 'Rent quality sports gear',
    bgHex: '#FFF3E8',
    accentHex: '#9A5B13',
    heroImage: '/images/player-hero-gear.jpg',
    heroAlt: 'Sports equipment including football, cricket bat, and badminton racquets',
    badgeText: 'Coming Soon',
  },
  'book-court': {
    id: 'book-court',
    label: 'Book Court',
    shortDesc: 'Find and book sports turfs',
    bgHex: '#EDF6EC',
    accentHex: '#104D35',
    heroImage: '/images/player-hero-football.webp',
    heroAlt: 'Football and player boots on artificial sports turf',
  },
  'assemble-players': {
    id: 'assemble-players',
    label: 'Assemble Players',
    shortDesc: 'Find players and build your squad',
    bgHex: '#F1EEFA',
    accentHex: '#5B4397',
    heroImage: '/images/player-hero-players.jpg',
    heroAlt: 'Group of local sports players warming up on a green turf',
    badgeText: 'Coming Soon',
  },
};
