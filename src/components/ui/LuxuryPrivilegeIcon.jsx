import React from 'react';

const SURFACE_THEMES = {
  ai: {
    bg: 'linear-gradient(145deg, #1E1438 0%, #37205E 55%, #160D2A 100%)',
    shadow: '0 6px 16px rgba(55, 32, 94, 0.28), inset 0 1px 1px rgba(253, 230, 138, 0.45)',
    rim: 'rgba(251, 207, 132, 0.48)',
  },
  spa: {
    bg: 'linear-gradient(145deg, #2D1824 0%, #5B2840 55%, #24101B 100%)',
    shadow: '0 6px 16px rgba(91, 40, 64, 0.26), inset 0 1px 1px rgba(254, 215, 226, 0.45)',
    rim: 'rgba(249, 184, 203, 0.48)',
  },
  bubble: {
    bg: 'linear-gradient(145deg, #1B1E3D 0%, #3B2D63 55%, #181834 100%)',
    shadow: '0 6px 16px rgba(59, 45, 99, 0.26), inset 0 1px 1px rgba(233, 213, 255, 0.45)',
    rim: 'rgba(216, 180, 254, 0.45)',
  },
  acne: {
    bg: 'linear-gradient(145deg, #32131F 0%, #6D213C 55%, #250D16 100%)',
    shadow: '0 6px 16px rgba(109, 33, 60, 0.26), inset 0 1px 1px rgba(254, 205, 211, 0.45)',
    rim: 'rgba(253, 164, 175, 0.45)',
  },
  dailyGlow: {
    bg: 'linear-gradient(145deg, #331B12 0%, #6B3620 55%, #26120B 100%)',
    shadow: '0 6px 16px rgba(107, 54, 32, 0.26), inset 0 1px 1px rgba(253, 230, 138, 0.48)',
    rim: 'rgba(252, 211, 77, 0.48)',
  },
  mystery: {
    bg: 'linear-gradient(145deg, #281330 0%, #582064 55%, #1F0D26 100%)',
    shadow: '0 6px 16px rgba(88, 32, 100, 0.28), inset 0 1px 1px rgba(253, 230, 138, 0.48)',
    rim: 'rgba(245, 208, 128, 0.5)',
  },
  luckyColor: {
    bg: 'linear-gradient(145deg, #22173A 0%, #4A2E75 55%, #180F2B 100%)',
    shadow: '0 6px 16px rgba(74, 46, 117, 0.26), inset 0 1px 1px rgba(253, 230, 138, 0.45)',
    rim: 'rgba(233, 213, 255, 0.45)',
  },
  diary: {
    bg: 'linear-gradient(145deg, #0D2927 0%, #17524C 55%, #091E1C 100%)',
    shadow: '0 6px 16px rgba(23, 82, 76, 0.26), inset 0 1px 1px rgba(204, 251, 241, 0.42)',
    rim: 'rgba(153, 246, 228, 0.42)',
  },
  tarot: {
    bg: 'linear-gradient(145deg, #1E1608 0%, #3E2D0F 55%, #140F05 100%)',
    shadow: '0 6px 18px rgba(217, 167, 74, 0.34), inset 0 1px 1px rgba(254, 243, 199, 0.6)',
    rim: 'rgba(251, 191, 36, 0.65)',
  },
  run: {
    bg: 'linear-gradient(145deg, #08241C 0%, #114D3C 55%, #061A14 100%)',
    shadow: '0 6px 18px rgba(16, 185, 129, 0.28), inset 0 1px 1px rgba(253, 230, 138, 0.5)',
    rim: 'rgba(110, 231, 183, 0.55)',
  },
  radio: {
    bg: 'linear-gradient(145deg, #1A1734 0%, #3A2C68 55%, #131026 100%)',
    shadow: '0 6px 16px rgba(58, 44, 104, 0.26), inset 0 1px 1px rgba(245, 208, 254, 0.42)',
    rim: 'rgba(232, 194, 255, 0.45)',
  },
  weather: {
    bg: 'linear-gradient(145deg, #0D2238 0%, #1A466E 55%, #091829 100%)',
    shadow: '0 6px 16px rgba(26, 70, 110, 0.26), inset 0 1px 1px rgba(253, 230, 138, 0.48)',
    rim: 'rgba(186, 230, 253, 0.48)',
  },
  tv: {
    bg: 'linear-gradient(145deg, #271222 0%, #542041 55%, #1B0B17 100%)',
    shadow: '0 6px 16px rgba(84, 32, 65, 0.26), inset 0 1px 1px rgba(253, 230, 138, 0.45)',
    rim: 'rgba(251, 207, 132, 0.45)',
  },
  samui: {
    bg: 'linear-gradient(145deg, #0B2530 0%, #154E61 55%, #071B24 100%)',
    shadow: '0 6px 16px rgba(21, 78, 97, 0.26), inset 0 1px 1px rgba(253, 230, 138, 0.45)',
    rim: 'rgba(165, 243, 252, 0.48)',
  },
};

export default function LuxuryPrivilegeIcon({ name = 'ai' }) {
  const theme = SURFACE_THEMES[name] || SURFACE_THEMES.ai;
  const gradId = `irisGold_${name}`;

  const renderGlyph = () => {
    switch (name) {
      case 'ai':
        // Bespoke 4-point couture diamond star + subtle aura orbit
        return (
          <>
            <circle cx="12" cy="12" r="8.2" stroke={`url(#${gradId})`} strokeWidth="1" strokeDasharray="2 2.4" opacity="0.65" />
            <path
              d="M12 3.2L13.9 9.2L19.8 11.1L13.9 13L12 19L10.1 13L4.2 11.1L10.1 9.2L12 3.2Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.22"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="17.8" cy="6.2" r="1.15" fill={`url(#${gradId})`} />
          </>
        );
      case 'spa':
        // Botanical dewdrop + delicate facial glow contour
        return (
          <>
            <path
              d="M12 3.5C12 3.5 6.8 9.2 6.8 13.6C6.8 16.5 9.1 18.9 12 18.9C14.9 18.9 17.2 16.5 17.2 13.6C17.2 9.2 12 3.5 12 3.5Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.2"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M9.6 13.8C9.8 15.1 10.8 16.1 12.1 16.3" stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" />
            <path d="M17.5 5.2L18.1 6.7L19.6 7.3L18.1 7.9L17.5 9.4L16.9 7.9L15.4 7.3L16.9 6.7L17.5 5.2Z" fill={`url(#${gradId})`} />
          </>
        );
      case 'bubble':
        // Iridescent clustered luxury pearl spheres
        return (
          <>
            <circle cx="9.6" cy="13.8" r="4.6" fill={`url(#${gradId})`} fillOpacity="0.18" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <circle cx="15.8" cy="8.4" r="3.1" fill={`url(#${gradId})`} fillOpacity="0.24" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <circle cx="16.5" cy="15.9" r="1.9" fill={`url(#${gradId})`} fillOpacity="0.3" stroke={`url(#${gradId})`} strokeWidth="1.2" />
            <path d="M7.6 12.4C7.9 11.4 8.7 10.8 9.7 10.7" stroke="#FFFBEB" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          </>
        );
      case 'acne':
        // Precision clinical dermatology reticle + diamond center
        return (
          <>
            <circle cx="12" cy="12" r="6.8" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <circle cx="12" cy="12" r="2.6" fill={`url(#${gradId})`} fillOpacity="0.28" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <path d="M12 2.8V5.5M12 18.5V21.2M2.8 12H5.5M18.5 12H21.2" stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" />
          </>
        );
      case 'dailyGlow':
        // Radiant lotus flame / luxury skincare glow emblem
        return (
          <>
            <path
              d="M12 3.5C13.8 6.4 16.5 8.5 16.5 12.8C16.5 15.8 14.5 18.5 12 19.5C9.5 18.5 7.5 15.8 7.5 12.8C7.5 8.5 10.2 6.4 12 3.5Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.2"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M12 9.5C13 11 13.8 12.2 13.8 13.8C13.8 15.2 13 16.4 12 17C11 16.4 10.2 15.2 10.2 13.8C10.2 12.2 11 11 12 9.5Z"
              fill={`url(#${gradId})`}
              opacity="0.85"
            />
          </>
        );
      case 'mystery':
        // Haute couture gift coffret with silk ribbon bow
        return (
          <>
            <rect x="4.8" y="9.8" width="14.4" height="9.4" rx="2" fill={`url(#${gradId})`} fillOpacity="0.18" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <path d="M4.2 9.8H19.8M12 9.8V19.2" stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M12 9.6C10.4 6.2 7.2 5.4 7.2 7.4C7.2 9.1 9.6 9.6 12 9.6ZM12 9.6C13.6 6.2 16.8 5.4 16.8 7.4C16.8 9.1 14.4 9.6 12 9.6Z"
              stroke={`url(#${gradId})`}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </>
        );
      case 'luckyColor':
        // Faceted couture gemstone prism
        return (
          <>
            <path
              d="M7.5 5.2H16.5L20 10.2L12 19.2L4 10.2L7.5 5.2Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.2"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M4.2 10.2H19.8M12 5.2L9.2 10.2L12 19.2L14.8 10.2L12 5.2Z" stroke={`url(#${gradId})`} strokeWidth="1.15" strokeLinejoin="round" opacity="0.85" />
          </>
        );
      case 'diary':
        // Minimalist luxury mirror / editorial portrait frame
        return (
          <>
            <rect x="4.5" y="6.2" width="15" height="12.2" rx="2.6" fill={`url(#${gradId})`} fillOpacity="0.16" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <circle cx="12" cy="12.3" r="3.1" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <path d="M8.8 6.2L10 4.6H14L15.2 6.2" stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16.4" cy="9.2" r="0.8" fill={`url(#${gradId})`} />
          </>
        );
      case 'tarot':
        // Celestial crescent moon & tarot star in 24K gold
        return (
          <>
            <path
              d="M15.8 14.9A6.2 6.2 0 0 1 9.1 6.2A6.5 6.5 0 1 0 17.8 14.9C17.1 15 16.4 15 15.8 14.9Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.28"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M16.2 4.6L16.9 6.6L18.9 7.3L16.9 8L16.2 10L15.5 8L13.5 7.3L15.5 6.6L16.2 4.6Z" fill={`url(#${gradId})`} />
          </>
        );
      case 'run':
        // Sleek aerodynamic wing / motion vitality arc
        return (
          <>
            <path
              d="M4.2 15.5C7.2 15.2 10.2 13.8 13.4 10.6C15.4 8.6 17.4 6.8 19.6 5.6C18.9 9.2 17.2 12.6 14.2 15.2C11.4 17.6 8.2 18.6 4.8 18.4"
              fill={`url(#${gradId})`}
              fillOpacity="0.22"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M5.2 11.4H9.4M6.6 8.2H11.2" stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
          </>
        );
      case 'radio':
        // Refined studio headphone arc + gentle soundwave
        return (
          <>
            <path d="M5.2 13.2V11.8A6.8 6.8 0 0 1 18.8 11.8V13.2" stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinecap="round" />
            <rect x="4.2" y="12.6" width="3.2" height="5.4" rx="1.4" fill={`url(#${gradId})`} fillOpacity="0.24" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <rect x="16.6" y="12.6" width="3.2" height="5.4" rx="1.4" fill={`url(#${gradId})`} fillOpacity="0.24" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <path d="M10.2 15.4V13.4M12 16.4V12.4M13.8 15.4V13.4" stroke={`url(#${gradId})`} strokeWidth="1.35" strokeLinecap="round" />
          </>
        );
      case 'weather':
        // Minimalist golden sun + coastal cloud horizon
        return (
          <>
            <circle cx="14.2" cy="9.2" r="3.1" fill={`url(#${gradId})`} fillOpacity="0.28" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <path d="M14.2 4.1V5.1M18.9 9.2H19.9M17.6 5.8L18.3 5.1" stroke={`url(#${gradId})`} strokeWidth="1.3" strokeLinecap="round" />
            <path
              d="M7.6 17.5H15.6C17.2 17.5 18.4 16.4 18.4 14.9C18.4 13.5 17.3 12.4 15.9 12.3C15.4 10.5 13.8 9.2 11.8 9.2C9.5 9.2 7.6 11 7.5 13.2C6 13.5 4.9 14.7 4.9 16.1C4.9 16.9 6.1 17.5 7.6 17.5Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.18"
              stroke={`url(#${gradId})`}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
          </>
        );
      case 'tv':
        // Sleek widescreen cinema frame + play triangle
        return (
          <>
            <rect x="4" y="5.8" width="16" height="11.2" rx="2.4" fill={`url(#${gradId})`} fillOpacity="0.18" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <path d="M10.3 9.2L15 11.4L10.3 13.6V9.2Z" fill={`url(#${gradId})`} />
            <path d="M8.8 19.4H15.2" stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinecap="round" />
          </>
        );
      case 'samui':
        // Luxury marine compass rose (Samui island guide)
        return (
          <>
            <circle cx="12" cy="12" r="7.6" stroke={`url(#${gradId})`} strokeWidth="1.4" />
            <path
              d="M15.4 8.6L13.3 13.3L8.6 15.4L10.7 10.7L15.4 8.6Z"
              fill={`url(#${gradId})`}
              fillOpacity="0.28"
              stroke={`url(#${gradId})`}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="1" fill={`url(#${gradId})`} />
          </>
        );
      default:
        return (
          <circle cx="12" cy="12" r="6" stroke={`url(#${gradId})`} strokeWidth="1.5" />
        );
    }
  };

  return (
    <div
      className="relative w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
      style={{
        background: theme.bg,
        boxShadow: theme.shadow,
        border: `1px solid ${theme.rim}`,
      }}
    >
      {/* Subtle diagonal glass sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 45%, transparent 60%)',
        }}
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-6 h-6 relative z-10"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="50%" stopColor="#F5D08A" />
            <stop offset="100%" stopColor="#D4A048" />
          </linearGradient>
        </defs>
        {renderGlyph()}
      </svg>
    </div>
  );
}

