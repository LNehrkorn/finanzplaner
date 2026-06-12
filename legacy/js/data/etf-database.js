export const ETF_DB = [
  // ── GLOBAL / WORLD ──────────────────────────────────────────────────────────
  {
    ticker: 'XMAW', isin: 'IE00BJ0KDQ92',
    name: 'Xtrackers MSCI World Swap UCITS ETF 1C',
    acc: true, ter: 0.12, divY: 0, holdings: 1500,
    desc: 'Breite Industrieländer-Abdeckung per Swap-Replikation. Sehr kosteneffizient.',
    exp: { usa: 69.4, jp: 6.1, gb: 3.9, fr: 3.5, ca: 3.1, ch: 2.9, de: 2.7, au: 1.9, nl: 1.5, dk: 0.8, se: 0.7, eu_x: 3.5 },
  },
  {
    ticker: 'IWDA', isin: 'IE00B4L5Y983',
    name: 'iShares Core MSCI World UCITS ETF',
    acc: true, ter: 0.20, divY: 0, holdings: 1500,
    desc: 'Physisch replizierend. Einer der liquidesten ETFs weltweit.',
    exp: { usa: 69.4, jp: 6.1, gb: 3.9, fr: 3.5, ca: 3.1, ch: 2.9, de: 2.7, au: 1.9, nl: 1.5, dk: 0.8, se: 0.7, eu_x: 3.5 },
  },
  {
    ticker: 'PRIW', isin: 'LU2089237484',
    name: 'Amundi Prime Global UCITS ETF (Acc)',
    acc: true, ter: 0.05, divY: 0, holdings: 1500,
    desc: 'Günstigster globaler Industrieländer-ETF (TER 0.05%). Ideal als Kernposition.',
    exp: { usa: 69.0, jp: 6.2, gb: 4.0, fr: 3.5, ca: 3.2, ch: 3.0, de: 2.8, au: 2.0, nl: 1.6, dk: 0.8, se: 0.7, eu_x: 3.2 },
  },
  {
    ticker: 'VWCE', isin: 'IE00BK5BQT80',
    name: 'Vanguard FTSE All-World UCITS ETF (Acc)',
    acc: true, ter: 0.22, divY: 0, holdings: 3700,
    desc: 'Global: ~88% Industrie- und ~12% Schwellenländer in einem ETF.',
    exp: { usa: 61.8, jp: 5.8, gb: 3.7, fr: 3.3, ca: 2.9, ch: 2.7, de: 2.5, au: 1.8, nl: 1.4, dk: 0.7, se: 0.6, cn: 3.6, in_: 2.3, tw: 2.4, kr: 1.6, br: 0.9, sa: 0.7, za: 0.4, eu_x: 2.2, em_x: 1.7 },
  },
  {
    ticker: 'VWRL', isin: 'IE00B3RBWM25',
    name: 'Vanguard FTSE All-World UCITS ETF (Dist)',
    acc: false, ter: 0.22, divY: 1.7, holdings: 3700,
    desc: 'Wie VWCE mit Ausschüttung (~1.7% p.a.), quartalsweise.',
    exp: { usa: 61.8, jp: 5.8, gb: 3.7, fr: 3.3, ca: 2.9, ch: 2.7, de: 2.5, au: 1.8, nl: 1.4, dk: 0.7, se: 0.6, cn: 3.6, in_: 2.3, tw: 2.4, kr: 1.6, br: 0.9, sa: 0.7, za: 0.4, eu_x: 2.2, em_x: 1.7 },
  },

  // ── USA / NORDAMERIKA ────────────────────────────────────────────────────────
  {
    ticker: 'SXR8', isin: 'IE00B5BMR087',
    name: 'iShares Core S&P 500 UCITS ETF (Acc)',
    acc: true, ter: 0.07, divY: 0, holdings: 503,
    desc: '500 größte US-Unternehmen. Günstigster S&P-500-ETF in Europa.',
    exp: { usa: 100 },
  },
  {
    ticker: 'VUSA', isin: 'IE00B3XXRP09',
    name: 'Vanguard S&P 500 UCITS ETF (Dist)',
    acc: false, ter: 0.07, divY: 1.3, holdings: 503,
    desc: 'S&P 500 mit quartalsweiser Ausschüttung (~1.3% p.a.).',
    exp: { usa: 100 },
  },
  {
    ticker: 'CNDX', isin: 'IE00B53SZB19',
    name: 'iShares NASDAQ 100 UCITS ETF (Acc)',
    acc: true, ter: 0.33, divY: 0, holdings: 100,
    desc: '100 größte Nicht-Finanz-Unternehmen der NASDAQ. Technologiefokus.',
    exp: { usa: 100 },
  },
  {
    ticker: 'EQQQ', isin: 'IE0032077012',
    name: 'Invesco NASDAQ 100 UCITS ETF (Dist)',
    acc: false, ter: 0.30, divY: 0.5, holdings: 100,
    desc: 'NASDAQ 100 mit minimaler Ausschüttung (~0.5% p.a.).',
    exp: { usa: 100 },
  },
  {
    ticker: 'ZPRV', isin: 'IE00BSPLC413',
    name: 'SPDR MSCI USA Small Cap Value Weighted UCITS ETF (Acc)',
    acc: true, ter: 0.30, divY: 0, holdings: 1800,
    desc: 'US Small Cap Value. Doppelte Faktorprämie: Value + Small Cap.',
    exp: { usa: 100 },
  },

  // ── SCHWELLENLÄNDER ──────────────────────────────────────────────────────────
  {
    ticker: 'IS3N', isin: 'IE00BKM4GZ66',
    name: 'iShares Core MSCI EM IMI UCITS ETF (Acc)',
    acc: true, ter: 0.18, divY: 0, holdings: 3100,
    desc: 'Breite Schwellenländer-Abdeckung inkl. Small Caps. 3.100+ Positionen.',
    exp: { cn: 27.1, in_: 18.9, tw: 16.8, kr: 12.4, br: 5.1, sa: 3.7, za: 3.2, mx: 2.1, id: 1.7, em_x: 9.0 },
  },
  {
    ticker: 'IEEM', isin: 'IE00B0M63177',
    name: 'iShares MSCI EM UCITS ETF (Dist)',
    acc: false, ter: 0.18, divY: 2.5, holdings: 1400,
    desc: 'Schwellenländer mit Ausschüttung (~2.5% p.a.), quartalsweise.',
    exp: { cn: 27.1, in_: 18.9, tw: 16.8, kr: 12.4, br: 5.1, sa: 3.7, za: 3.2, mx: 2.1, id: 1.7, em_x: 9.0 },
  },
  {
    ticker: 'PAEM', isin: 'LU2300295123',
    name: 'Amundi Prime Emerging Markets UCITS ETF (Acc)',
    acc: true, ter: 0.10, divY: 0, holdings: 1500,
    desc: 'Günstigste Schwellenländer-Option (TER 0.10%). Breite Abdeckung.',
    exp: { cn: 27.0, in_: 18.5, tw: 17.0, kr: 12.3, br: 5.2, sa: 3.8, za: 3.1, mx: 2.2, em_x: 10.9 },
  },

  // ── JAPAN ────────────────────────────────────────────────────────────────────
  {
    ticker: 'XMJP', isin: 'IE00BJ0KDR99',
    name: 'Xtrackers MSCI Japan Swap UCITS ETF',
    acc: true, ter: 0.09, divY: 0, holdings: 225,
    desc: 'Japanische Aktien per Swap. Sehr günstig.',
    exp: { jp: 100 },
  },
  {
    ticker: 'PAEJ', isin: 'LU2300295040',
    name: 'Amundi Prime Japan UCITS ETF (Acc)',
    acc: true, ter: 0.05, divY: 0, holdings: 500,
    desc: 'Günstigster Japan-ETF (TER 0.05%). Physisch replizierend.',
    exp: { jp: 100 },
  },

  // ── EUROPA ───────────────────────────────────────────────────────────────────
  {
    ticker: 'MEUD', isin: 'LU0908501215',
    name: 'Amundi MSCI Europe UCITS ETF (Acc)',
    acc: true, ter: 0.12, divY: 0, holdings: 430,
    desc: 'Alle Industrieländer Europas. Günstig und physisch replizierend.',
    exp: { gb: 22, fr: 16, ch: 13.5, de: 13, nl: 7, se: 5, dk: 4, eu_x: 19.5 },
  },
  {
    ticker: 'VEUR', isin: 'IE00B945VV12',
    name: 'Vanguard FTSE Developed Europe UCITS ETF (Dist)',
    acc: false, ter: 0.10, divY: 3.2, holdings: 1350,
    desc: 'Europa mit attraktiver Dividende (~3.2% p.a.). Sehr günstige TER.',
    exp: { gb: 22, fr: 16, ch: 13.5, de: 13, nl: 7, se: 5, dk: 4, eu_x: 19.5 },
  },
  {
    ticker: 'EXSA', isin: 'IE00B53L3W79',
    name: 'iShares Core EURO STOXX 50 UCITS ETF (Acc)',
    acc: true, ter: 0.10, divY: 0, holdings: 50,
    desc: '50 größte Eurozone-Unternehmen. Sehr günstig (TER 0.10%).',
    exp: { fr: 24, de: 18, nl: 14, es: 8, it: 7, fi: 4, eu_x: 25 },
  },

  // ── DEUTSCHLAND ──────────────────────────────────────────────────────────────
  {
    ticker: 'DBXD', isin: 'LU0274211480',
    name: 'Xtrackers DAX UCITS ETF (Acc)',
    acc: true, ter: 0.09, divY: 0, holdings: 40,
    desc: 'Die 40 größten deutschen Unternehmen. Günstigster DAX-ETF.',
    exp: { de: 100 },
  },
  {
    ticker: 'EXS1', isin: 'DE0005933931',
    name: 'iShares Core DAX UCITS ETF (Acc)',
    acc: true, ter: 0.16, divY: 0, holdings: 40,
    desc: 'DAX-ETF von iShares. Physisch replizierend, sehr liquide.',
    exp: { de: 100 },
  },

  // ── GROSSBRITANNIEN ──────────────────────────────────────────────────────────
  {
    ticker: 'VUKE', isin: 'IE00B3N0NT59',
    name: 'Vanguard FTSE 100 UCITS ETF (Dist)',
    acc: false, ter: 0.09, divY: 4.0, holdings: 100,
    desc: '100 größte britische Unternehmen, hohe Dividende (~4% p.a.).',
    exp: { gb: 100 },
  },

  // ── KOREA ────────────────────────────────────────────────────────────────────
  {
    ticker: 'XKON', isin: 'IE00BFXR5W14',
    name: 'Xtrackers MSCI South Korea Swap UCITS ETF',
    acc: true, ter: 0.20, divY: 0, holdings: 100,
    desc: 'Fokus auf südkoreanische Unternehmen (Samsung, SK Hynix, etc.).',
    exp: { kr: 100 },
  },

  // ── ESG / NACHHALTIG ─────────────────────────────────────────────────────────
  {
    ticker: 'SUSW', isin: 'IE00BYX2JD69',
    name: 'iShares MSCI World SRI UCITS ETF (Acc)',
    acc: true, ter: 0.20, divY: 0, holdings: 380,
    desc: 'MSCI World mit strengem SRI-Filter. Kein Tabak, Waffen, fossile Brennstoffe.',
    exp: { usa: 63, jp: 7, gb: 6, fr: 5, ch: 5, de: 3, nl: 2, dk: 1, se: 2, au: 2, ca: 4 },
  },
  {
    ticker: 'V3AA', isin: 'IE00BNG8L278',
    name: 'Vanguard ESG Global All Cap UCITS ETF (Acc)',
    acc: true, ter: 0.24, divY: 0, holdings: 7000,
    desc: 'Global ESG inkl. Schwellenländer und Small Caps. ~7.000 Positionen.',
    exp: { usa: 58, jp: 5, gb: 4, fr: 3, ca: 3, ch: 3, de: 2, au: 2, nl: 1, cn: 4, in_: 2, tw: 2, kr: 1, eu_x: 7, em_x: 3 },
  },

  // ── FAKTOR-ETFs ──────────────────────────────────────────────────────────────
  {
    ticker: 'MVOL', isin: 'IE00B8FHGS14',
    name: 'iShares Edge MSCI World Min Volatility UCITS ETF (Acc)',
    acc: true, ter: 0.30, divY: 0, holdings: 270,
    desc: 'Minimum-Volatilität-Strategie. Defensiv in Abschwungphasen.',
    exp: { usa: 53, jp: 10, ch: 8, gb: 6, fr: 4, de: 3, ca: 3, au: 3, nl: 2, eu_x: 8 },
  },
  {
    ticker: 'IWMO', isin: 'IE00BP3QZ825',
    name: 'iShares MSCI World Momentum Factor UCITS ETF (Acc)',
    acc: true, ter: 0.25, divY: 0, holdings: 350,
    desc: 'Momentum-Faktor: Aktien mit der stärksten relativen Kursentwicklung.',
    exp: { usa: 71, jp: 8, gb: 4, fr: 3, ca: 3, ch: 3, de: 2, nl: 2, eu_x: 4 },
  },

  // ── SMALL CAPS ───────────────────────────────────────────────────────────────
  {
    ticker: 'IUSN', isin: 'IE00BF4RFH31',
    name: 'iShares MSCI World Small Cap UCITS ETF (Acc)',
    acc: true, ter: 0.35, divY: 0, holdings: 3400,
    desc: 'Kleine und mittlere Unternehmen weltweit. Small-Cap-Prämie.',
    exp: { usa: 57, jp: 12, gb: 7, ca: 3, au: 3, de: 3, fr: 2, nl: 1, dk: 0.5, se: 0.5, eu_x: 8, em_x: 2 },
  },

  // ── IMMOBILIEN (REIT) ────────────────────────────────────────────────────────
  {
    ticker: 'IWDP', isin: 'IE00B1FZS350',
    name: 'iShares Developed Markets Property Yield UCITS ETF (Dist)',
    acc: false, ter: 0.59, divY: 3.5, holdings: 350,
    desc: 'Global REITs & Immobilienaktien. Mietrenditen als Ausschüttung (~3.5% p.a.).',
    exp: { usa: 62, jp: 10, au: 8, gb: 5, sg: 4, hk: 3, ca: 2, fr: 2, eu_x: 4 },
  },

  // ── DIVIDENDEN ───────────────────────────────────────────────────────────────
  {
    ticker: 'VHYL', isin: 'IE00B8GKDB10',
    name: 'Vanguard FTSE All-World High Div. Yield (Dist)',
    acc: false, ter: 0.29, divY: 3.4, holdings: 1800,
    desc: 'Global dividendenstarke Unternehmen. ~3.4% p.a. Ausschüttung.',
    exp: { usa: 40, jp: 9, gb: 12, fr: 4, ca: 4, ch: 4, de: 3, au: 5, nl: 2, cn: 5, kr: 2, tw: 2, br: 1, eu_x: 3, em_x: 4 },
  },
  {
    ticker: 'WQDV', isin: 'IE00BYYHSQ67',
    name: 'iShares MSCI World Quality Dividend (Dist)',
    acc: false, ter: 0.38, divY: 2.8, holdings: 400,
    desc: 'Qualitätsunternehmen mit stabiler Dividendenpolitik. ~2.8% p.a.',
    exp: { usa: 45, jp: 12, gb: 14, fr: 5, ca: 4, ch: 3, au: 5, de: 2, nl: 2, eu_x: 4, kr: 1, em_x: 3 },
  },
  {
    ticker: 'GGRG', isin: 'IE00BYXVGZ48',
    name: 'Fidelity Global Quality Income UCITS ETF (Dist)',
    acc: false, ter: 0.40, divY: 3.5, holdings: 255,
    desc: 'Qualitätsfilter + hohe Ausschüttungen global. ~3.5% p.a.',
    exp: { usa: 44, jp: 10, gb: 12, fr: 4, ca: 4, ch: 4, de: 3, au: 5, nl: 2, cn: 3, eu_x: 4, em_x: 5 },
  },
  {
    ticker: 'TDIV', isin: 'NL0011683594',
    name: 'VanEck Morningstar Dev. Markets Div Leaders UCITS ETF (Dist)',
    acc: false, ter: 0.38, divY: 4.0, holdings: 100,
    desc: 'Dividendenführer in Industrieländern: höchste Rendite (~4.0% p.a.).',
    exp: { usa: 36, gb: 14, ca: 10, au: 8, jp: 6, fr: 4, ch: 4, de: 3, nl: 3, eu_x: 12 },
  },
  {
    ticker: 'EUDV', isin: 'IE00B5M1WJ87',
    name: 'SPDR S&P Euro Dividend Aristocrats UCITS ETF (Dist)',
    acc: false, ter: 0.30, divY: 3.5, holdings: 40,
    desc: 'Europäische Dividenden-Aristokraten mit 10+ Jahren Wachstum (~3.5% p.a.).',
    exp: { fr: 22, de: 18, ch: 14, it: 8, es: 8, nl: 7, at: 5, eu_x: 18 },
  },
];
