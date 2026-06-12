package com.finanzplaner.etf

/**
 * Kuratierte Datenbank deutscher UCITS-ETFs (Xetra-handelbar, sparplanfaehig).
 * Portiert aus `legacy/js/data/etf-database.js`, erweitert um erwartete
 * Langfrist-Rendite (expReturn) und Ausschuettungs-Kalender (payoutMonths).
 */
object EtfDatabase {

    private val Q = listOf(3, 6, 9, 12) // quartalsweise Ausschuettung

    val ALL: List<Etf> = listOf(
        // ── GLOBAL / WORLD ──
        Etf("XMAW", "IE00BJ0KDQ92", "Xtrackers MSCI World Swap UCITS ETF 1C", true, 0.12, 0.0, 7.0, 1500,
            "Breite Industrieländer-Abdeckung per Swap-Replikation. Sehr kosteneffizient.", emptyList(),
            mapOf("usa" to 69.4, "jp" to 6.1, "gb" to 3.9, "fr" to 3.5, "ca" to 3.1, "ch" to 2.9, "de" to 2.7, "au" to 1.9, "nl" to 1.5, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.5)),
        Etf("IWDA", "IE00B4L5Y983", "iShares Core MSCI World UCITS ETF", true, 0.20, 0.0, 7.0, 1500,
            "Physisch replizierend. Einer der liquidesten ETFs weltweit.", emptyList(),
            mapOf("usa" to 69.4, "jp" to 6.1, "gb" to 3.9, "fr" to 3.5, "ca" to 3.1, "ch" to 2.9, "de" to 2.7, "au" to 1.9, "nl" to 1.5, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.5)),
        Etf("PRIW", "LU2089237484", "Amundi Prime Global UCITS ETF (Acc)", true, 0.05, 0.0, 7.0, 1500,
            "Günstigster globaler Industrieländer-ETF (TER 0.05%). Ideal als Kernposition.", emptyList(),
            mapOf("usa" to 69.0, "jp" to 6.2, "gb" to 4.0, "fr" to 3.5, "ca" to 3.2, "ch" to 3.0, "de" to 2.8, "au" to 2.0, "nl" to 1.6, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.2)),
        Etf("VWCE", "IE00BK5BQT80", "Vanguard FTSE All-World UCITS ETF (Acc)", true, 0.22, 0.0, 7.0, 3700,
            "Global: ~88% Industrie- und ~12% Schwellenländer in einem ETF.", emptyList(),
            mapOf("usa" to 61.8, "jp" to 5.8, "gb" to 3.7, "fr" to 3.3, "ca" to 2.9, "ch" to 2.7, "de" to 2.5, "au" to 1.8, "nl" to 1.4, "dk" to 0.7, "se" to 0.6, "cn" to 3.6, "in_" to 2.3, "tw" to 2.4, "kr" to 1.6, "br" to 0.9, "sa" to 0.7, "za" to 0.4, "eu_x" to 2.2, "em_x" to 1.7)),
        Etf("VWRL", "IE00B3RBWM25", "Vanguard FTSE All-World UCITS ETF (Dist)", false, 0.22, 1.7, 7.0, 3700,
            "Wie VWCE mit Ausschüttung (~1.7% p.a.), quartalsweise.", Q,
            mapOf("usa" to 61.8, "jp" to 5.8, "gb" to 3.7, "fr" to 3.3, "ca" to 2.9, "ch" to 2.7, "de" to 2.5, "au" to 1.8, "nl" to 1.4, "dk" to 0.7, "se" to 0.6, "cn" to 3.6, "in_" to 2.3, "tw" to 2.4, "kr" to 1.6, "br" to 0.9, "sa" to 0.7, "za" to 0.4, "eu_x" to 2.2, "em_x" to 1.7)),

        // ── USA / NORDAMERIKA ──
        Etf("SXR8", "IE00B5BMR087", "iShares Core S&P 500 UCITS ETF (Acc)", true, 0.07, 0.0, 7.5, 503,
            "500 größte US-Unternehmen. Günstigster S&P-500-ETF in Europa.", emptyList(), mapOf("usa" to 100.0)),
        Etf("VUSA", "IE00B3XXRP09", "Vanguard S&P 500 UCITS ETF (Dist)", false, 0.07, 1.3, 7.5, 503,
            "S&P 500 mit quartalsweiser Ausschüttung (~1.3% p.a.).", Q, mapOf("usa" to 100.0)),
        Etf("CNDX", "IE00B53SZB19", "iShares NASDAQ 100 UCITS ETF (Acc)", true, 0.33, 0.0, 9.0, 100,
            "100 größte Nicht-Finanz-Unternehmen der NASDAQ. Technologiefokus.", emptyList(), mapOf("usa" to 100.0)),
        Etf("EQQQ", "IE0032077012", "Invesco NASDAQ 100 UCITS ETF (Dist)", false, 0.30, 0.5, 9.0, 100,
            "NASDAQ 100 mit minimaler Ausschüttung (~0.5% p.a.).", Q, mapOf("usa" to 100.0)),
        Etf("ZPRV", "IE00BSPLC413", "SPDR MSCI USA Small Cap Value Weighted UCITS ETF (Acc)", true, 0.30, 0.0, 8.0, 1800,
            "US Small Cap Value. Doppelte Faktorprämie: Value + Small Cap.", emptyList(), mapOf("usa" to 100.0)),

        // ── SCHWELLENLAENDER ──
        Etf("IS3N", "IE00BKM4GZ66", "iShares Core MSCI EM IMI UCITS ETF (Acc)", true, 0.18, 0.0, 7.5, 3100,
            "Breite Schwellenländer-Abdeckung inkl. Small Caps. 3.100+ Positionen.", emptyList(),
            mapOf("cn" to 27.1, "in_" to 18.9, "tw" to 16.8, "kr" to 12.4, "br" to 5.1, "sa" to 3.7, "za" to 3.2, "mx" to 2.1, "id" to 1.7, "em_x" to 9.0)),
        Etf("IEEM", "IE00B0M63177", "iShares MSCI EM UCITS ETF (Dist)", false, 0.18, 2.5, 7.5, 1400,
            "Schwellenländer mit Ausschüttung (~2.5% p.a.), quartalsweise.", Q,
            mapOf("cn" to 27.1, "in_" to 18.9, "tw" to 16.8, "kr" to 12.4, "br" to 5.1, "sa" to 3.7, "za" to 3.2, "mx" to 2.1, "id" to 1.7, "em_x" to 9.0)),
        Etf("PAEM", "LU2300295123", "Amundi Prime Emerging Markets UCITS ETF (Acc)", true, 0.10, 0.0, 7.5, 1500,
            "Günstigste Schwellenländer-Option (TER 0.10%). Breite Abdeckung.", emptyList(),
            mapOf("cn" to 27.0, "in_" to 18.5, "tw" to 17.0, "kr" to 12.3, "br" to 5.2, "sa" to 3.8, "za" to 3.1, "mx" to 2.2, "em_x" to 10.9)),

        // ── JAPAN ──
        Etf("XMJP", "IE00BJ0KDR99", "Xtrackers MSCI Japan Swap UCITS ETF", true, 0.09, 0.0, 6.0, 225,
            "Japanische Aktien per Swap. Sehr günstig.", emptyList(), mapOf("jp" to 100.0)),
        Etf("PAEJ", "LU2300295040", "Amundi Prime Japan UCITS ETF (Acc)", true, 0.05, 0.0, 6.0, 500,
            "Günstigster Japan-ETF (TER 0.05%). Physisch replizierend.", emptyList(), mapOf("jp" to 100.0)),

        // ── EUROPA ──
        Etf("MEUD", "LU0908501215", "Amundi MSCI Europe UCITS ETF (Acc)", true, 0.12, 0.0, 6.5, 430,
            "Alle Industrieländer Europas. Günstig und physisch replizierend.", emptyList(),
            mapOf("gb" to 22.0, "fr" to 16.0, "ch" to 13.5, "de" to 13.0, "nl" to 7.0, "se" to 5.0, "dk" to 4.0, "eu_x" to 19.5)),
        Etf("VEUR", "IE00B945VV12", "Vanguard FTSE Developed Europe UCITS ETF (Dist)", false, 0.10, 3.2, 6.5, 1350,
            "Europa mit attraktiver Dividende (~3.2% p.a.). Sehr günstige TER.", Q,
            mapOf("gb" to 22.0, "fr" to 16.0, "ch" to 13.5, "de" to 13.0, "nl" to 7.0, "se" to 5.0, "dk" to 4.0, "eu_x" to 19.5)),
        Etf("EXSA", "IE00B53L3W79", "iShares Core EURO STOXX 50 UCITS ETF (Acc)", true, 0.10, 0.0, 6.0, 50,
            "50 größte Eurozone-Unternehmen. Sehr günstig (TER 0.10%).", emptyList(),
            mapOf("fr" to 24.0, "de" to 18.0, "nl" to 14.0, "es" to 8.0, "it" to 7.0, "fi" to 4.0, "eu_x" to 25.0)),

        // ── DEUTSCHLAND ──
        Etf("DBXD", "LU0274211480", "Xtrackers DAX UCITS ETF (Acc)", true, 0.09, 0.0, 6.5, 40,
            "Die 40 größten deutschen Unternehmen. Günstigster DAX-ETF.", emptyList(), mapOf("de" to 100.0)),
        Etf("EXS1", "DE0005933931", "iShares Core DAX UCITS ETF (Acc)", true, 0.16, 0.0, 6.5, 40,
            "DAX-ETF von iShares. Physisch replizierend, sehr liquide.", emptyList(), mapOf("de" to 100.0)),

        // ── GROSSBRITANNIEN ──
        Etf("VUKE", "IE00B3N0NT59", "Vanguard FTSE 100 UCITS ETF (Dist)", false, 0.09, 4.0, 6.0, 100,
            "100 größte britische Unternehmen, hohe Dividende (~4% p.a.).", Q, mapOf("gb" to 100.0)),

        // ── KOREA ──
        Etf("XKON", "IE00BFXR5W14", "Xtrackers MSCI South Korea Swap UCITS ETF", true, 0.20, 0.0, 7.0, 100,
            "Fokus auf südkoreanische Unternehmen (Samsung, SK Hynix, etc.).", emptyList(), mapOf("kr" to 100.0)),

        // ── ESG / NACHHALTIG ──
        Etf("SUSW", "IE00BYX2JD69", "iShares MSCI World SRI UCITS ETF (Acc)", true, 0.20, 0.0, 7.0, 380,
            "MSCI World mit strengem SRI-Filter. Kein Tabak, Waffen, fossile Brennstoffe.", emptyList(),
            mapOf("usa" to 63.0, "jp" to 7.0, "gb" to 6.0, "fr" to 5.0, "ch" to 5.0, "de" to 3.0, "nl" to 2.0, "dk" to 1.0, "se" to 2.0, "au" to 2.0, "ca" to 4.0)),
        Etf("V3AA", "IE00BNG8L278", "Vanguard ESG Global All Cap UCITS ETF (Acc)", true, 0.24, 0.0, 7.0, 7000,
            "Global ESG inkl. Schwellenländer und Small Caps. ~7.000 Positionen.", emptyList(),
            mapOf("usa" to 58.0, "jp" to 5.0, "gb" to 4.0, "fr" to 3.0, "ca" to 3.0, "ch" to 3.0, "de" to 2.0, "au" to 2.0, "nl" to 1.0, "cn" to 4.0, "in_" to 2.0, "tw" to 2.0, "kr" to 1.0, "eu_x" to 7.0, "em_x" to 3.0)),

        // ── FAKTOR-ETFS ──
        Etf("MVOL", "IE00B8FHGS14", "iShares Edge MSCI World Min Volatility UCITS ETF (Acc)", true, 0.30, 0.0, 6.0, 270,
            "Minimum-Volatilität-Strategie. Defensiv in Abschwungphasen.", emptyList(),
            mapOf("usa" to 53.0, "jp" to 10.0, "ch" to 8.0, "gb" to 6.0, "fr" to 4.0, "de" to 3.0, "ca" to 3.0, "au" to 3.0, "nl" to 2.0, "eu_x" to 8.0)),
        Etf("IWMO", "IE00BP3QZ825", "iShares MSCI World Momentum Factor UCITS ETF (Acc)", true, 0.25, 0.0, 8.0, 350,
            "Momentum-Faktor: Aktien mit der stärksten relativen Kursentwicklung.", emptyList(),
            mapOf("usa" to 71.0, "jp" to 8.0, "gb" to 4.0, "fr" to 3.0, "ca" to 3.0, "ch" to 3.0, "de" to 2.0, "nl" to 2.0, "eu_x" to 4.0)),

        // ── SMALL CAPS ──
        Etf("IUSN", "IE00BF4RFH31", "iShares MSCI World Small Cap UCITS ETF (Acc)", true, 0.35, 0.0, 7.5, 3400,
            "Kleine und mittlere Unternehmen weltweit. Small-Cap-Prämie.", emptyList(),
            mapOf("usa" to 57.0, "jp" to 12.0, "gb" to 7.0, "ca" to 3.0, "au" to 3.0, "de" to 3.0, "fr" to 2.0, "nl" to 1.0, "dk" to 0.5, "se" to 0.5, "eu_x" to 8.0, "em_x" to 2.0)),

        // ── IMMOBILIEN (REIT) ──
        Etf("IWDP", "IE00B1FZS350", "iShares Developed Markets Property Yield UCITS ETF (Dist)", false, 0.59, 3.5, 6.0, 350,
            "Global REITs & Immobilienaktien. Mietrenditen als Ausschüttung (~3.5% p.a.).", Q,
            mapOf("usa" to 62.0, "jp" to 10.0, "au" to 8.0, "gb" to 5.0, "sg" to 4.0, "hk" to 3.0, "ca" to 2.0, "fr" to 2.0, "eu_x" to 4.0)),

        // ── DIVIDENDEN ──
        Etf("VHYL", "IE00B8GKDB10", "Vanguard FTSE All-World High Div. Yield (Dist)", false, 0.29, 3.4, 6.5, 1800,
            "Global dividendenstarke Unternehmen. ~3.4% p.a. Ausschüttung.", Q,
            mapOf("usa" to 40.0, "jp" to 9.0, "gb" to 12.0, "fr" to 4.0, "ca" to 4.0, "ch" to 4.0, "de" to 3.0, "au" to 5.0, "nl" to 2.0, "cn" to 5.0, "kr" to 2.0, "tw" to 2.0, "br" to 1.0, "eu_x" to 3.0, "em_x" to 4.0)),
        Etf("WQDV", "IE00BYYHSQ67", "iShares MSCI World Quality Dividend (Dist)", false, 0.38, 2.8, 6.5, 400,
            "Qualitätsunternehmen mit stabiler Dividendenpolitik. ~2.8% p.a.", Q,
            mapOf("usa" to 45.0, "jp" to 12.0, "gb" to 14.0, "fr" to 5.0, "ca" to 4.0, "ch" to 3.0, "au" to 5.0, "de" to 2.0, "nl" to 2.0, "eu_x" to 4.0, "kr" to 1.0, "em_x" to 3.0)),
        Etf("GGRG", "IE00BYXVGZ48", "Fidelity Global Quality Income UCITS ETF (Dist)", false, 0.40, 3.5, 6.5, 255,
            "Qualitätsfilter + hohe Ausschüttungen global. ~3.5% p.a.", Q,
            mapOf("usa" to 44.0, "jp" to 10.0, "gb" to 12.0, "fr" to 4.0, "ca" to 4.0, "ch" to 4.0, "de" to 3.0, "au" to 5.0, "nl" to 2.0, "cn" to 3.0, "eu_x" to 4.0, "em_x" to 5.0)),
        Etf("TDIV", "NL0011683594", "VanEck Morningstar Dev. Markets Div Leaders UCITS ETF (Dist)", false, 0.38, 4.0, 6.5, 100,
            "Dividendenführer in Industrieländern: höchste Rendite (~4.0% p.a.).", Q,
            mapOf("usa" to 36.0, "gb" to 14.0, "ca" to 10.0, "au" to 8.0, "jp" to 6.0, "fr" to 4.0, "ch" to 4.0, "de" to 3.0, "nl" to 3.0, "eu_x" to 12.0)),
        Etf("EUDV", "IE00B5M1WJ87", "SPDR S&P Euro Dividend Aristocrats UCITS ETF (Dist)", false, 0.30, 3.5, 6.0, 40,
            "Europäische Dividenden-Aristokraten mit 10+ Jahren Wachstum (~3.5% p.a.).", listOf(2, 8),
            mapOf("fr" to 22.0, "de" to 18.0, "ch" to 14.0, "it" to 8.0, "es" to 8.0, "nl" to 7.0, "at" to 5.0, "eu_x" to 18.0)),
    )

    val byTicker: Map<String, Etf> = ALL.associateBy { it.ticker }

    /** Im ETF-Universum abbildbare Grenzen — begrenzt die Simulator-Regler. */
    fun bounds(): EtfBounds = EtfBounds(
        minReturn = ALL.minOf { it.expReturn },
        maxReturn = ALL.maxOf { it.expReturn },
        maxDividend = ALL.maxOf { it.divY },
    )
}
