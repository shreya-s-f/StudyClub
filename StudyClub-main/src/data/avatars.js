// Custom SVG Character & Superhero Avatars + Portrait Presets

function svgToDataUri(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`
}

export const HERO_AVATARS = [
  {
    id: 'spiderman',
    label: 'Spider-Man',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1D4ED8"/>
            <stop offset="100%" stop-color="#EF4444"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="60" fill="url(#bg)"/>
        <ellipse cx="60" cy="63" rx="36" ry="42" fill="#E11D48" stroke="#111827" stroke-width="3"/>
        <path d="M60 21 V105 M24 63 H96 M32 36 L88 90 M88 36 L32 90" stroke="#1F2937" stroke-width="1.8" opacity="0.65"/>
        <path d="M34 54 Q46 48 54 62 Q42 70 34 54 Z" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
        <path d="M86 54 Q74 48 66 62 Q78 70 86 54 Z" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
      </svg>
    `)
  },
  {
    id: 'batman',
    label: 'Batman',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="batbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="60" fill="url(#batbg)"/>
        <path d="M30 56 L28 20 L46 38 Q60 34 74 38 L92 20 L90 56 L92 84 Q60 104 28 84 Z" fill="#1E293B" stroke="#020617" stroke-width="2.5"/>
        <path d="M35 72 Q60 70 85 72 L82 88 Q60 100 38 88 Z" fill="#FDE68A"/>
        <polygon points="36,55 52,60 38,63" fill="#FFFFFF"/>
        <polygon points="84,55 68,60 82,63" fill="#FFFFFF"/>
        <path d="M44 82 Q60 86 76 82" stroke="#92400E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>
    `)
  },
  {
    id: 'ironman',
    label: 'Iron Man',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="60" fill="#7F1D1D"/>
        <ellipse cx="60" cy="62" rx="35" ry="41" fill="#DC2626" stroke="#450A0A" stroke-width="2.5"/>
        <path d="M35 42 L48 34 L72 34 L85 42 L82 78 L70 92 L50 92 L38 78 Z" fill="#FACC15" stroke="#991B1B" stroke-width="2"/>
        <rect x="41" y="53" width="14" height="6" rx="2" fill="#38BDF8"/>
        <rect x="65" y="53" width="14" height="6" rx="2" fill="#38BDF8"/>
        <path d="M50 80 H70" stroke="#991B1B" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `)
  },
  {
    id: 'captain',
    label: 'Captain',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="60" fill="#1E3A8A"/>
        <circle cx="60" cy="60" r="42" fill="#EF4444"/>
        <circle cx="60" cy="60" r="32" fill="#FFFFFF"/>
        <circle cx="60" cy="60" r="22" fill="#DC2626"/>
        <circle cx="60" cy="60" r="13" fill="#2563EB"/>
        <polygon points="60,48 63,56 71,56 65,61 67,69 60,64 53,69 55,61 49,56 57,56" fill="#FFFFFF"/>
      </svg>
    `)
  },
  {
    id: 'astronaut',
    label: 'Quantum Hero',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="sp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F472B6"/>
            <stop offset="100%" stop-color="#38BDF8"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="60" fill="url(#sp)"/>
        <circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
        <rect x="32" y="40" width="56" height="36" rx="18" fill="#0F172A"/>
        <circle cx="48" cy="56" r="4" fill="#F472B6"/>
        <circle cx="72" cy="56" r="4" fill="#38BDF8"/>
        <path d="M52 66 Q60 72 68 66" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>
    `)
  },
  {
    id: 'owl',
    label: 'Wise Owl',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="60" fill="#FCE7F3"/>
        <ellipse cx="60" cy="64" rx="34" ry="36" fill="#8B5CF6"/>
        <circle cx="46" cy="54" r="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
        <circle cx="74" cy="54" r="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
        <circle cx="46" cy="54" r="5" fill="#1E293B"/>
        <circle cx="74" cy="54" r="5" fill="#1E293B"/>
        <line x1="58" y1="54" x2="62" y2="54" stroke="#1E293B" stroke-width="2.5"/>
        <polygon points="55,64 65,64 60,72" fill="#F59E0B"/>
      </svg>
    `)
  },
  {
    id: 'ninja',
    label: 'Study Ninja',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" rx="60" fill="#E0F2FE"/>
        <circle cx="60" cy="62" r="36" fill="#1E293B"/>
        <rect x="30" y="48" width="60" height="18" rx="8" fill="#FDE68A"/>
        <rect x="24" y="34" width="72" height="10" rx="4" fill="#EC4899"/>
        <circle cx="47" cy="57" r="4" fill="#0F172A"/>
        <circle cx="73" cy="57" r="4" fill="#0F172A"/>
      </svg>
    `)
  },
  {
    id: 'cyber',
    label: 'Cyber Star',
    url: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="cy" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EC4899"/>
            <stop offset="100%" stop-color="#6366F1"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="60" fill="url(#cy)"/>
        <circle cx="60" cy="60" r="32" fill="#FFF1F7"/>
        <rect x="34" y="48" width="52" height="14" rx="7" fill="#0EA5E9"/>
        <path d="M48 73 Q60 80 72 73" stroke="#EC4899" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
    `)
  }
]

export const PHOTO_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=180&q=80'
]
