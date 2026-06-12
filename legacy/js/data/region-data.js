export const REGION_GROUPS = [
  {
    label: 'Breite Kategorien',
    regions: [
      { key: 'dev', flag: '🌍', label: 'Industrieländer (gesamt)',      mapTo: { usa: 0.694, jp: 0.061, gb: 0.039, fr: 0.035, ca: 0.031, ch: 0.029, de: 0.027, au: 0.019, nl: 0.015, dk: 0.008, se: 0.007, eu_x: 0.035 } },
      { key: 'em',  flag: '🌏', label: 'Schwellenländer (gesamt)',      mapTo: { cn: 0.271, in_: 0.189, tw: 0.168, kr: 0.124, br: 0.051, sa: 0.037, za: 0.032, mx: 0.021, id: 0.017, em_x: 0.09 } },
      { key: 'sc',  flag: '📊', label: 'Small Caps (Industrieländer)', mapTo: { usa: 0.57, jp: 0.12, gb: 0.07, ca: 0.03, au: 0.03, de: 0.03, fr: 0.02, nl: 0.01, eu_x: 0.08, em_x: 0.02 } },
    ],
  },
  {
    label: 'Kontinente',
    regions: [
      { key: 'na',       flag: '🌎', label: 'Nordamerika',               mapTo: { usa: 0.89, ca: 0.11 } },
      { key: 'latam',    flag: '🌎', label: 'Lateinamerika',             mapTo: { br: 0.50, mx: 0.25, em_x: 0.25 } },
      { key: 'eu_cont',  flag: '🌍', label: 'Europa',                    mapTo: { gb: 0.22, fr: 0.16, ch: 0.135, de: 0.13, nl: 0.07, se: 0.05, dk: 0.04, eu_x: 0.195 } },
      { key: 'af',       flag: '🌍', label: 'Afrika',                    mapTo: { za: 0.70, em_x: 0.30 } },
      { key: 'asia_dev', flag: '🌏', label: 'Asien-Pazifik (Industrie)', mapTo: { jp: 0.75, au: 0.23, eu_x: 0.02 } },
      { key: 'asia_em',  flag: '🌏', label: 'Asien (Schwellenländer)',   mapTo: { cn: 0.36, in_: 0.25, tw: 0.23, kr: 0.16 } },
      { key: 'oce',      flag: '🌏', label: 'Ozeanien',                  mapTo: { au: 0.95, em_x: 0.05 } },
    ],
  },
  {
    label: 'Top 10 Industrieländer',
    regions: [
      { key: 'usa', flag: '🇺🇸', label: 'USA',            mapTo: { usa: 1 } },
      { key: 'jp',  flag: '🇯🇵', label: 'Japan',          mapTo: { jp: 1 } },
      { key: 'gb',  flag: '🇬🇧', label: 'Großbritannien', mapTo: { gb: 1 } },
      { key: 'fr',  flag: '🇫🇷', label: 'Frankreich',     mapTo: { fr: 1 } },
      { key: 'ca',  flag: '🇨🇦', label: 'Kanada',         mapTo: { ca: 1 } },
      { key: 'ch',  flag: '🇨🇭', label: 'Schweiz',        mapTo: { ch: 1 } },
      { key: 'de',  flag: '🇩🇪', label: 'Deutschland',    mapTo: { de: 1 } },
      { key: 'au',  flag: '🇦🇺', label: 'Australien',     mapTo: { au: 1 } },
      { key: 'nl',  flag: '🇳🇱', label: 'Niederlande',    mapTo: { nl: 1 } },
      { key: 'dk',  flag: '🇩🇰', label: 'Dänemark',       mapTo: { dk: 1 } },
    ],
  },
  {
    label: 'Top 10 Schwellenländer',
    regions: [
      { key: 'cn', flag: '🇨🇳', label: 'China',         mapTo: { cn: 1 } },
      { key: 'in', flag: '🇮🇳', label: 'Indien',        mapTo: { in_: 1 } },
      { key: 'tw', flag: '🇹🇼', label: 'Taiwan',        mapTo: { tw: 1 } },
      { key: 'kr', flag: '🇰🇷', label: 'Südkorea',      mapTo: { kr: 1 } },
      { key: 'br', flag: '🇧🇷', label: 'Brasilien',     mapTo: { br: 1 } },
      { key: 'sa', flag: '🇸🇦', label: 'Saudi-Arabien', mapTo: { sa: 1 } },
      { key: 'za', flag: '🇿🇦', label: 'Südafrika',     mapTo: { za: 1 } },
      { key: 'mx', flag: '🇲🇽', label: 'Mexiko',        mapTo: { mx: 1 } },
      { key: 'id', flag: '🇮🇩', label: 'Indonesien',    mapTo: { id: 1 } },
      { key: 'th', flag: '🇹🇭', label: 'Thailand',      mapTo: { em_x: 1 } },
    ],
  },
];

export const REGION_BY_KEY = {};
REGION_GROUPS.forEach(g => g.regions.forEach(r => { REGION_BY_KEY[r.key] = r; }));

export const DISPLAY_REGIONS = [
  { key: 'usa',  label: 'USA',                  flag: '🇺🇸', color: '#818cf8' },
  { key: 'jp',   label: 'Japan',                flag: '🇯🇵', color: '#34d399' },
  { key: 'cn',   label: 'China',                flag: '🇨🇳', color: '#f87171' },
  { key: 'gb',   label: 'Großbritannien',       flag: '🇬🇧', color: '#f59e0b' },
  { key: 'in_',  label: 'Indien',               flag: '🇮🇳', color: '#fb923c' },
  { key: 'tw',   label: 'Taiwan',               flag: '🇹🇼', color: '#60a5fa' },
  { key: 'fr',   label: 'Frankreich',           flag: '🇫🇷', color: '#a78bfa' },
  { key: 'kr',   label: 'Südkorea',             flag: '🇰🇷', color: '#34d399' },
  { key: 'ca',   label: 'Kanada',               flag: '🇨🇦', color: '#fbbf24' },
  { key: 'ch',   label: 'Schweiz',              flag: '🇨🇭', color: '#e879f9' },
  { key: 'de',   label: 'Deutschland',          flag: '🇩🇪', color: '#38bdf8' },
  { key: 'au',   label: 'Australien',           flag: '🇦🇺', color: '#4ade80' },
  { key: 'nl',   label: 'Niederlande',          flag: '🇳🇱', color: '#fb923c' },
  { key: 'br',   label: 'Brasilien',            flag: '🇧🇷', color: '#a3e635' },
  { key: 'sa',   label: 'Saudi-Arabien',        flag: '🇸🇦', color: '#2dd4bf' },
  { key: 'za',   label: 'Südafrika',            flag: '🇿🇦', color: '#94a3b8' },
  { key: 'mx',   label: 'Mexiko',               flag: '🇲🇽', color: '#f87171' },
  { key: 'dk',   label: 'Dänemark',             flag: '🇩🇰', color: '#818cf8' },
  { key: 'se',   label: 'Schweden',             flag: '🇸🇪', color: '#fbbf24' },
  { key: 'id',   label: 'Indonesien',           flag: '🇮🇩', color: '#f59e0b' },
  { key: 'eu_x', label: 'Europa (Sonstige)',    flag: '🌍',  color: '#64748b' },
  { key: 'em_x', label: 'Schwellenl. (Sonst.)', flag: '🌏',  color: '#475569' },
];

export const DISPLAY_MAP = {};
DISPLAY_REGIONS.forEach(r => { DISPLAY_MAP[r.key] = r; });
