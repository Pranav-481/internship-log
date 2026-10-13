// Clean minimalist product artwork generators for zero-broken-image resilience
export function getProductPlaceholderSvg(type: string, name: string): string {
  const cleanName = encodeURIComponent(name);
  
  if (type === 'audio' || name.toLowerCase().includes('headphone')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="%23F3F4F6"/>
      <ellipse cx="300" cy="460" rx="140" ry="24" fill="%23E5E7EB"/>
      <path d="M 200,320 C 180,180 420,180 400,320" fill="none" stroke="%23334155" stroke-width="16" stroke-linecap="round"/>
      <path d="M 230,270 C 230,195 370,195 370,270" fill="none" stroke="%2394A3B8" stroke-width="6"/>
      <rect x="180" y="290" width="46" height="85" rx="23" fill="%231E293B"/>
      <rect x="374" y="290" width="46" height="85" rx="23" fill="%231E293B"/>
      <rect x="195" y="305" width="16" height="55" rx="8" fill="%23475569"/>
      <rect x="389" y="305" width="16" height="55" rx="8" fill="%23475569"/>
    </svg>`;
  }

  if (type === 'watch' || name.toLowerCase().includes('watch')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="%23F5F5F7"/>
      <ellipse cx="300" cy="470" rx="120" ry="20" fill="%23E5E7EB"/>
      <rect x="272" y="100" width="56" height="400" rx="6" fill="%23475569"/>
      <circle cx="300" cy="300" r="105" fill="%23E2E8F0"/>
      <circle cx="300" cy="300" r="95" fill="%23FFFFFF" stroke="%230F172A" stroke-width="4"/>
      <line x1="300" y1="218" x2="300" y2="230" stroke="%230F172A" stroke-width="3"/>
      <line x1="300" y1="370" x2="300" y2="382" stroke="%230F172A" stroke-width="3"/>
      <line x1="218" y1="300" x2="230" y2="300" stroke="%230F172A" stroke-width="3"/>
      <line x1="370" y1="300" x2="382" y2="300" stroke="%230F172A" stroke-width="3"/>
      <line x1="300" y1="300" x2="300" y2="245" stroke="%230F172A" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="300" y1="300" x2="345" y2="300" stroke="%230F172A" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="300" cy="300" r="5" fill="%232563EB"/>
    </svg>`;
  }

  if (type === 'lamp' || name.toLowerCase().includes('lamp')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="%23F4F5F7"/>
      <ellipse cx="300" cy="480" rx="130" ry="22" fill="%23E5E7EB"/>
      <ellipse cx="300" cy="460" rx="90" ry="16" fill="%230F172A"/>
      <line x1="300" y1="460" x2="300" y2="220" stroke="%230F172A" stroke-width="12" stroke-linecap="round"/>
      <line x1="300" y1="220" x2="200" y2="190" stroke="%230F172A" stroke-width="10" stroke-linecap="round"/>
      <path d="M 160,220 L 240,220 L 220,180 L 180,180 Z" fill="%231E293B"/>
      <polygon points="170,225 230,225 280,440 120,440" fill="%23FEF08A" opacity="0.18"/>
    </svg>`;
  }

  if (type === 'ceramic' || name.toLowerCase().includes('dripper') || name.toLowerCase().includes('carafe')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="%23F6F6F6"/>
      <ellipse cx="300" cy="490" rx="140" ry="24" fill="%23E5E7EB"/>
      <path d="M 230,480 C 210,380 230,320 270,300 L 330,300 C 370,320 390,380 370,480 Z" fill="%23CBD5E1" opacity="0.8"/>
      <path d="M 240,470 C 225,385 240,335 275,315 L 325,315 C 360,335 375,385 360,470 Z" fill="%23F8FAFC"/>
      <path d="M 210,210 L 390,210 L 330,300 L 270,300 Z" fill="%23E2E8F0" stroke="%2394A3B8" stroke-width="3"/>
      <line x1="250" y1="215" x2="285" y2="295" stroke="%2394A3B8" stroke-width="2"/>
      <line x1="300" y1="215" x2="300" y2="295" stroke="%2394A3B8" stroke-width="2"/>
      <line x1="350" y1="215" x2="315" y2="295" stroke="%2394A3B8" stroke-width="2"/>
      <path d="M 370,350 C 420,360 420,430 365,440" fill="none" stroke="%2394A3B8" stroke-width="6"/>
    </svg>`;
  }

  if (type === 'leather' || name.toLowerCase().includes('sleeve') || name.toLowerCase().includes('bag')) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="%23F7F7F8"/>
      <ellipse cx="300" cy="470" rx="160" ry="24" fill="%23E5E7EB"/>
      <rect x="170" y="200" width="260" height="250" rx="14" fill="%23334155"/>
      <path d="M 170,200 L 300,290 L 430,200 Z" fill="%231E293B"/>
      <line x1="176" y1="206" x2="424" y2="206" stroke="%2364748B" stroke-dasharray="6,4" stroke-width="2"/>
      <line x1="176" y1="444" x2="424" y2="444" stroke="%2364748B" stroke-dasharray="6,4" stroke-width="2"/>
      <circle cx="300" cy="295" r="7" fill="%23F59E0B"/>
    </svg>`;
  }

  // Default clean geometric architectural object
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
    <rect width="600" height="600" fill="%23F8F9FA"/>
    <ellipse cx="300" cy="460" rx="130" ry="20" fill="%23E5E7EB"/>
    <rect x="210" y="220" width="180" height="200" rx="16" fill="%231E293B"/>
    <rect x="230" y="240" width="140" height="160" rx="10" fill="%23F8FAFC"/>
    <line x1="250" y1="270" x2="350" y2="270" stroke="%230F172A" stroke-width="4" stroke-linecap="round"/>
    <line x1="250" y1="300" x2="330" y2="300" stroke="%2364748B" stroke-width="3" stroke-linecap="round"/>
    <line x1="250" y1="330" x2="300" y2="330" stroke="%2394A3B8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="320" cy="355" r="14" fill="%232563EB"/>
  </svg>`;
}
