import type { ActiveTab } from '../types';

export interface PageTheme {
  canvas: string;
  canvasGradient: string;
  headerBg: string;
  border: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentText: string;
  blossomPrimary: string;
  blossomSecondary: string;
  blossomTertiary: string;
  leaf: string;
  cardShadow: string;
  subtitle: string;
}

export const PAGE_THEMES: Record<ActiveTab, PageTheme> = {
  today: {
    canvas: '#F2ECFF',
    canvasGradient:
      'radial-gradient(circle at 8% 4%, rgba(255, 228, 152, 0.32) 0%, rgba(255, 228, 152, 0) 40%), radial-gradient(circle at 92% 10%, rgba(212, 185, 255, 0.42) 0%, rgba(212, 185, 255, 0) 44%), linear-gradient(180deg, #F3EEFF 0%, #FBF8FF 58%, #FFF9F2 100%)',
    headerBg: 'rgba(247, 243, 255, 0.88)',
    border: '#E1D5F7',
    accent: '#7A5BC7',
    accentHover: '#6647B3',
    accentSoft: '#EDE5FF',
    accentText: '#5537A1',
    blossomPrimary: '#C09FF2',
    blossomSecondary: '#F6C744',
    blossomTertiary: '#F39EC0',
    leaf: '#6BB292',
    cardShadow: '0 8px 28px -18px rgba(105, 72, 184, 0.28)',
    subtitle: 'خزامى وبابونج',
  },
  summary: {
    canvas: '#EBF7F2',
    canvasGradient:
      'radial-gradient(circle at 10% 5%, rgba(252, 206, 222, 0.38) 0%, rgba(252, 206, 222, 0) 42%), radial-gradient(circle at 90% 8%, rgba(164, 226, 201, 0.40) 0%, rgba(164, 226, 201, 0) 44%), linear-gradient(180deg, #EAF8F2 0%, #F7FCFA 60%, #FFF8FA 100%)',
    headerBg: 'rgba(238, 250, 245, 0.88)',
    border: '#CBE7DA',
    accent: '#2D9171',
    accentHover: '#23785C',
    accentSoft: '#E0F5EC',
    accentText: '#1F6A52',
    blossomPrimary: '#F293B3',
    blossomSecondary: '#F5C952',
    blossomTertiary: '#8FD4B6',
    leaf: '#5BAA89',
    cardShadow: '0 8px 28px -18px rgba(38, 132, 102, 0.26)',
    subtitle: 'نعناع وزهر اللوز',
  },
  intentions: {
    canvas: '#FDECF2',
    canvasGradient:
      'radial-gradient(circle at 12% 4%, rgba(255, 222, 160, 0.38) 0%, rgba(255, 222, 160, 0) 42%), radial-gradient(circle at 90% 8%, rgba(250, 182, 208, 0.42) 0%, rgba(250, 182, 208, 0) 44%), linear-gradient(180deg, #FDEBF2 0%, #FFF6F9 58%, #FFF9F0 100%)',
    headerBg: 'rgba(253, 240, 245, 0.88)',
    border: '#F3D0DC',
    accent: '#C94D7A',
    accentHover: '#B03D67',
    accentSoft: '#FCE3EC',
    accentText: '#963156',
    blossomPrimary: '#F28CB1',
    blossomSecondary: '#F5C54A',
    blossomTertiary: '#F6BA95',
    leaf: '#6CB294',
    cardShadow: '0 8px 28px -18px rgba(190, 68, 112, 0.26)',
    subtitle: 'ورد ندي وعاجي',
  },
  character: {
    canvas: '#F5EBFA',
    canvasGradient:
      'radial-gradient(circle at 10% 4%, rgba(255, 212, 178, 0.38) 0%, rgba(255, 212, 178, 0) 42%), radial-gradient(circle at 90% 8%, rgba(224, 178, 244, 0.42) 0%, rgba(224, 178, 244, 0) 44%), linear-gradient(180deg, #F5EAFA 0%, #FCF7FF 58%, #FFF7F0 100%)',
    headerBg: 'rgba(248, 240, 253, 0.88)',
    border: '#E6CEF0',
    accent: '#9452B8',
    accentHover: '#7E41A0',
    accentSoft: '#F2E2FA',
    accentText: '#6F3490',
    blossomPrimary: '#D994F0',
    blossomSecondary: '#F5BE4E',
    blossomTertiary: '#F4A685',
    leaf: '#6EB193',
    cardShadow: '0 8px 28px -18px rgba(138, 72, 174, 0.26)',
    subtitle: 'أوركيد وياسمين',
  },
  heart: {
    canvas: '#FCE9EE',
    canvasGradient:
      'radial-gradient(circle at 10% 5%, rgba(255, 224, 158, 0.34) 0%, rgba(255, 224, 158, 0) 40%), radial-gradient(circle at 88% 8%, rgba(250, 174, 192, 0.42) 0%, rgba(250, 174, 192, 0) 44%), linear-gradient(180deg, #FDEAF0 0%, #FFF6F8 58%, #FFF9F2 100%)',
    headerBg: 'rgba(253, 240, 244, 0.88)',
    border: '#F2CCD6',
    accent: '#D13B5E',
    accentHover: '#B52D4D',
    accentSoft: '#FCE2E8',
    accentText: '#9C2541',
    blossomPrimary: '#F07F9A',
    blossomSecondary: '#F5C449',
    blossomTertiary: '#F7B4C4',
    leaf: '#68AE8E',
    cardShadow: '0 8px 28px -18px rgba(202, 54, 88, 0.26)',
    subtitle: 'روضة القلب',
  },
};

export function FloralCornerAccent({
  theme,
  className = '',
}: {
  theme: PageTheme;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 210 130"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none animate-soft-float ${className}`}
    >
      {/* Delicate botanical stems */}
      <path
        d="M198 16C166 28 134 50 110 82C96 100 80 112 60 118"
        stroke={theme.leaf}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M158 32C140 20 120 16 100 22"
        stroke={theme.leaf}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      {/* Fresh leaves */}
      <path
        d="M144 42C134 34 126 38 124 48C134 50 142 48 144 42Z"
        fill={theme.leaf}
        fillOpacity="0.52"
      />
      <path
        d="M118 72C107 64 98 67 94 77C105 81 115 79 118 72Z"
        fill={theme.leaf}
        fillOpacity="0.48"
      />
      <path
        d="M170 24C165 12 156 9 148 14C152 24 160 28 170 24Z"
        fill={theme.leaf}
        fillOpacity="0.44"
      />
      {/* Main vibrant-soft five-petal blossom */}
      <g transform="translate(154 46)">
        <ellipse cx="0" cy="-14" rx="7.5" ry="11.5" fill={theme.blossomPrimary} fillOpacity="0.78" />
        <ellipse cx="13.3" cy="-4.3" rx="7.5" ry="11.5" transform="rotate(72 13.3 -4.3)" fill={theme.blossomPrimary} fillOpacity="0.68" />
        <ellipse cx="8.2" cy="11.3" rx="7.5" ry="11.5" transform="rotate(144 8.2 11.3)" fill={theme.blossomPrimary} fillOpacity="0.74" />
        <ellipse cx="-8.2" cy="11.3" rx="7.5" ry="11.5" transform="rotate(-144 -8.2 11.3)" fill={theme.blossomPrimary} fillOpacity="0.70" />
        <ellipse cx="-13.3" cy="-4.3" rx="7.5" ry="11.5" transform="rotate(-72 -13.3 -4.3)" fill={theme.blossomPrimary} fillOpacity="0.66" />
        <circle cx="0" cy="0" r="5.5" fill={theme.blossomSecondary} />
      </g>
      {/* Secondary bud in tertiary tint */}
      <g transform="translate(94 24)">
        <ellipse cx="0" cy="-8.5" rx="5" ry="7.8" fill={theme.blossomTertiary} fillOpacity="0.76" />
        <ellipse cx="7.8" cy="2.6" rx="5" ry="7.8" transform="rotate(115 7.8 2.6)" fill={theme.blossomTertiary} fillOpacity="0.66" />
        <ellipse cx="-7.8" cy="2.6" rx="5" ry="7.8" transform="rotate(-115 -7.8 2.6)" fill={theme.blossomTertiary} fillOpacity="0.70" />
        <circle cx="0" cy="0" r="3.4" fill={theme.blossomSecondary} />
      </g>
      {/* Tiny joyful floating flower */}
      <g transform="translate(66 86)">
        <circle cx="0" cy="-4.5" r="3.5" fill={theme.blossomTertiary} fillOpacity="0.72" />
        <circle cx="4.3" cy="-1.4" r="3.5" fill={theme.blossomTertiary} fillOpacity="0.62" />
        <circle cx="2.7" cy="3.6" r="3.5" fill={theme.blossomTertiary} fillOpacity="0.72" />
        <circle cx="-2.7" cy="3.6" r="3.5" fill={theme.blossomTertiary} fillOpacity="0.62" />
        <circle cx="-4.3" cy="-1.4" r="3.5" fill={theme.blossomTertiary} fillOpacity="0.72" />
        <circle cx="0" cy="0" r="2.2" fill={theme.blossomSecondary} />
      </g>
      <circle cx="44" cy="100" r="3.2" fill={theme.blossomSecondary} fillOpacity="0.75" />
      <circle cx="182" cy="78" r="3.5" fill={theme.blossomPrimary} fillOpacity="0.58" />
      <circle cx="136" cy="96" r="2.6" fill={theme.blossomTertiary} fillOpacity="0.62" />
    </svg>
  );
}

export function SmallBlossomMark({ color, center }: { color: string; center: string }) {
  return (
    <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="14" cy="7.5" r="4.8" fill={color} fillOpacity="0.88" />
      <circle cx="20.2" cy="12" r="4.8" fill={color} fillOpacity="0.76" />
      <circle cx="17.8" cy="19.2" r="4.8" fill={color} fillOpacity="0.88" />
      <circle cx="10.2" cy="19.2" r="4.8" fill={color} fillOpacity="0.76" />
      <circle cx="7.8" cy="12" r="4.8" fill={color} fillOpacity="0.88" />
      <circle cx="14" cy="14" r="3.5" fill={center} />
    </svg>
  );
}
