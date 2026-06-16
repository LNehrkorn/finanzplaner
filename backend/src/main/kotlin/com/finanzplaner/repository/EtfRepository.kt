package com.finanzplaner.repository

import com.finanzplaner.model.Etf
import org.springframework.stereotype.Repository

/**
 * Kuratierte Datenbank deutscher UCITS-ETFs (Xetra-handelbar, sparplanfaehig).
 * Portiert aus `legacy/js/data/etf-database.js`, erweitert um erwartete
 * Langfrist-Rendite (expReturn) und Ausschuettungs-Kalender (payoutMonths).
 */
@Repository
class EtfRepository {

    private val Q = listOf(3, 6, 9, 12) // quartalsweise Ausschuettung

    fun findAll(): List<Etf> = ALL

    fun byTicker(ticker: String): Etf = byTickerMap.getValue(ticker)

    fun byTickerOrNull(ticker: String): Etf? = byTickerMap[ticker]

    private val ALL: List<Etf> = listOf(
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

        // ── GLOBAL / WORLD (erweitert) ──
        Etf("WEBN", "IE0003XJA0J9", "Amundi Prime All Country World UCITS ETF (Acc)", true, 0.07, 0.0, 7.0, 2000,
            "Günstigster All-Country-World-ETF (TER 0.07%). Industrie- und Schwellenländer in einem.", emptyList(),
            mapOf("usa" to 62.0, "jp" to 5.8, "gb" to 3.6, "fr" to 3.2, "ca" to 2.9, "ch" to 2.6, "de" to 2.4, "au" to 1.8, "nl" to 1.4, "cn" to 3.4, "in_" to 2.4, "tw" to 2.5, "kr" to 1.5, "br" to 0.9, "eu_x" to 2.2, "em_x" to 1.4)),
        Etf("FWIA", "IE000716YHJ7", "Invesco FTSE All-World UCITS ETF (Acc)", true, 0.15, 0.0, 7.0, 2100,
            "Breiter Welt-ETF nach FTSE-Methodik. Konkurrent zu Vanguards All-World.", emptyList(),
            mapOf("usa" to 61.5, "jp" to 5.8, "gb" to 3.7, "fr" to 3.3, "ca" to 2.9, "ch" to 2.7, "de" to 2.5, "au" to 1.8, "nl" to 1.4, "cn" to 3.5, "in_" to 2.3, "tw" to 2.4, "kr" to 1.6, "br" to 0.9, "eu_x" to 2.2, "em_x" to 1.5)),
        Etf("ISAC", "IE00B6R52259", "iShares MSCI ACWI UCITS ETF (Acc)", true, 0.20, 0.0, 7.0, 2300,
            "Globaler Standard-Index MSCI ACWI: Industrie- und Schwellenländer.", emptyList(),
            mapOf("usa" to 63.0, "jp" to 5.5, "gb" to 3.5, "fr" to 3.1, "ca" to 2.9, "ch" to 2.6, "de" to 2.4, "au" to 1.8, "nl" to 1.4, "cn" to 3.0, "in_" to 2.2, "tw" to 2.3, "kr" to 1.5, "br" to 0.8, "eu_x" to 2.3, "em_x" to 1.7)),
        Etf("SPYI", "IE00B3YLTY66", "SPDR MSCI ACWI IMI UCITS ETF (Acc)", true, 0.17, 0.0, 7.0, 3500,
            "MSCI ACWI IMI: das gesamte investierbare Welt-Universum inkl. Small Caps.", emptyList(),
            mapOf("usa" to 61.0, "jp" to 5.6, "gb" to 3.6, "fr" to 3.1, "ca" to 2.9, "ch" to 2.6, "de" to 2.5, "au" to 1.9, "nl" to 1.4, "cn" to 3.1, "in_" to 2.4, "tw" to 2.3, "kr" to 1.6, "br" to 0.9, "eu_x" to 3.1, "em_x" to 1.5)),
        Etf("MWRD", "IE000BI8OT95", "Amundi MSCI World UCITS ETF (Acc)", true, 0.12, 0.0, 7.0, 1400,
            "Industrieländer-Welt nach MSCI, sehr günstig. Frühere Lyxor-Core-Reihe.", emptyList(),
            mapOf("usa" to 69.4, "jp" to 6.1, "gb" to 3.9, "fr" to 3.5, "ca" to 3.1, "ch" to 2.9, "de" to 2.7, "au" to 1.9, "nl" to 1.5, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.5)),
        Etf("VHVG", "IE00BK5BQV03", "Vanguard FTSE Developed World UCITS ETF (Acc)", true, 0.12, 0.0, 7.0, 2100,
            "Industrieländer weltweit nach FTSE. Günstige Welt-Kernposition ohne Schwellenländer.", emptyList(),
            mapOf("usa" to 70.0, "jp" to 6.0, "gb" to 3.9, "fr" to 3.4, "ca" to 3.2, "ch" to 2.8, "de" to 2.6, "au" to 1.9, "nl" to 1.5, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.2)),

        // ── USA / NORDAMERIKA (erweitert) ──
        Etf("VUAA", "IE00BFMXXD54", "Vanguard S&P 500 UCITS ETF (Acc)", true, 0.07, 0.0, 7.5, 503,
            "S&P 500 thesaurierend von Vanguard. Sehr günstig und liquide.", emptyList(), mapOf("usa" to 100.0)),
        Etf("SPY5", "IE00B6YX5C33", "SPDR S&P 500 UCITS ETF (Dist)", false, 0.03, 1.3, 7.5, 503,
            "Günstigster S&P-500-ETF überhaupt (TER 0.03%), quartalsweise Ausschüttung.", Q, mapOf("usa" to 100.0)),
        Etf("IUSA", "IE0031442068", "iShares Core S&P 500 UCITS ETF (Dist)", false, 0.07, 1.3, 7.5, 503,
            "S&P 500 mit Ausschüttung von iShares. Sehr hohes Fondsvolumen.", Q, mapOf("usa" to 100.0)),
        Etf("XDEW", "IE00BLNMYC90", "Xtrackers S&P 500 Equal Weight UCITS ETF (Acc)", true, 0.20, 0.0, 7.0, 503,
            "S&P 500 gleichgewichtet — geringeres Klumpenrisiko der Mega-Caps.", emptyList(), mapOf("usa" to 100.0)),
        Etf("XRS2", "IE00BJZ2DD79", "Xtrackers Russell 2000 UCITS ETF (Acc)", true, 0.30, 0.0, 7.5, 2000,
            "US Small Caps (Russell 2000). Höhere Schwankung, langfristige Größenprämie.", emptyList(), mapOf("usa" to 100.0)),
        Etf("EQAC", "IE00BFZXGZ54", "Invesco EQQQ NASDAQ-100 UCITS ETF (Acc)", true, 0.30, 0.0, 9.0, 100,
            "NASDAQ 100 thesaurierend. Technologielastig, hohe Renditechance.", emptyList(), mapOf("usa" to 100.0)),

        // ── EUROPA (erweitert) ──
        Etf("XSX6", "LU0328475792", "Xtrackers STOXX Europe 600 UCITS ETF (1C)", true, 0.20, 0.0, 6.5, 600,
            "600 Unternehmen aus ganz Europa — breiter als reine Eurozone-Indizes.", emptyList(),
            mapOf("gb" to 23.0, "fr" to 16.0, "ch" to 14.0, "de" to 12.5, "nl" to 6.5, "se" to 5.0, "dk" to 4.5, "it" to 4.0, "es" to 4.0, "fi" to 2.0, "eu_x" to 8.5)),
        Etf("ZPRX", "IE00BSPLC298", "SPDR MSCI Europe Small Cap Value Weighted UCITS ETF (Acc)", true, 0.30, 0.0, 7.0, 900,
            "Europäische Small Caps mit Value-Gewichtung. Doppelte Faktorprämie.", emptyList(),
            mapOf("gb" to 24.0, "de" to 12.0, "it" to 10.0, "se" to 10.0, "fr" to 8.0, "fi" to 6.0, "ch" to 5.0, "es" to 5.0, "nl" to 4.0, "at" to 3.0, "dk" to 3.0, "eu_x" to 10.0)),

        // ── ASIEN-PAZIFIK / EINZELREGIONEN ──
        Etf("CPXJ", "IE00B52MJY50", "iShares Core MSCI Pacific ex-Japan UCITS ETF (Acc)", true, 0.20, 0.0, 6.5, 120,
            "Industrieländer des Pazifikraums ohne Japan: Australien, Hongkong, Singapur.", emptyList(),
            mapOf("au" to 62.0, "hk" to 19.0, "sg" to 16.0, "eu_x" to 3.0)),
        Etf("XCHA", "IE00BGF31M21", "Xtrackers MSCI China UCITS ETF (1C)", true, 0.65, 0.0, 7.0, 700,
            "Breiter Zugang zu chinesischen Aktien (A-, H-Shares, ADRs).", emptyList(), mapOf("cn" to 100.0)),
        Etf("FLXI", "IE00BHZRQZ17", "Franklin FTSE India UCITS ETF (Acc)", true, 0.19, 0.0, 8.0, 240,
            "Indischer Aktienmarkt — strukturelles Wachstum, höhere Schwankung.", emptyList(), mapOf("in_" to 100.0)),
        Etf("XMME", "IE00BTJRMP35", "Xtrackers MSCI Emerging Markets UCITS ETF (1C)", true, 0.18, 0.0, 7.5, 1900,
            "Standard-Schwellenländer-Index MSCI EM, thesaurierend.", emptyList(),
            mapOf("cn" to 28.0, "in_" to 18.0, "tw" to 17.0, "kr" to 12.5, "br" to 5.0, "sa" to 3.8, "za" to 3.2, "mx" to 2.1, "id" to 1.7, "em_x" to 8.7)),
        Etf("VFEM", "IE00B3VVMM84", "Vanguard FTSE Emerging Markets UCITS ETF (Dist)", false, 0.22, 2.9, 7.5, 1900,
            "Schwellenländer mit Ausschüttung (~2.9% p.a.), quartalsweise. FTSE führt Südkorea als Industrieland.", Q,
            mapOf("cn" to 28.0, "in_" to 18.0, "tw" to 17.0, "br" to 5.5, "sa" to 3.8, "za" to 3.5, "mx" to 2.3, "id" to 1.8, "em_x" to 19.8)),

        // ── SEKTOREN & THEMEN ──
        Etf("XDWT", "IE00BM67HT60", "Xtrackers MSCI World Information Technology UCITS ETF (Acc)", true, 0.25, 0.0, 9.0, 160,
            "Technologiesektor der Industrieländer — Halbleiter, Software, Hardware.", emptyList(),
            mapOf("usa" to 88.0, "jp" to 4.0, "nl" to 3.0, "de" to 2.0, "eu_x" to 3.0)),
        Etf("HEAL", "IE00BM67HK77", "Xtrackers MSCI World Health Care UCITS ETF (Acc)", true, 0.25, 0.0, 7.0, 150,
            "Gesundheitssektor weltweit — defensiv, vom demografischen Wandel getragen.", emptyList(),
            mapOf("usa" to 70.0, "ch" to 9.0, "gb" to 6.0, "jp" to 5.0, "dk" to 4.0, "de" to 3.0, "fr" to 3.0)),
        Etf("WFIN", "IE00BM67HL84", "Xtrackers MSCI World Financials UCITS ETF (Acc)", true, 0.25, 0.0, 7.0, 200,
            "Finanzsektor der Industrieländer — Banken, Versicherer, Börsen.", emptyList(),
            mapOf("usa" to 50.0, "ca" to 9.0, "au" to 8.0, "jp" to 8.0, "gb" to 7.0, "fr" to 4.0, "ch" to 4.0, "de" to 3.0, "eu_x" to 7.0)),
        Etf("SMGB", "IE00BMC38736", "VanEck Semiconductor UCITS ETF (Acc)", true, 0.35, 0.0, 9.5, 25,
            "Die 25 größten Halbleiterunternehmen weltweit. Sehr fokussiert, schwankungsstark.", emptyList(),
            mapOf("usa" to 70.0, "tw" to 14.0, "nl" to 10.0, "kr" to 4.0, "eu_x" to 2.0)),
        Etf("XAIX", "IE00BGV5VN51", "Xtrackers Artificial Intelligence & Big Data UCITS ETF (Acc)", true, 0.35, 0.0, 9.0, 90,
            "Unternehmen rund um Künstliche Intelligenz und Big Data.", emptyList(),
            mapOf("usa" to 75.0, "cn" to 7.0, "jp" to 5.0, "tw" to 4.0, "de" to 3.0, "eu_x" to 6.0)),
        Etf("RBOT", "IE00BYZK4552", "iShares Automation & Robotics UCITS ETF (Dist)", false, 0.40, 0.3, 8.0, 150,
            "Automatisierung und Robotik weltweit. Minimale Ausschüttung.", listOf(6, 12),
            mapOf("usa" to 45.0, "jp" to 25.0, "tw" to 8.0, "de" to 5.0, "ch" to 4.0, "eu_x" to 13.0)),
        Etf("INRG", "IE00B1XNHC34", "iShares Global Clean Energy UCITS ETF (Dist)", false, 0.65, 0.7, 7.0, 100,
            "Erneuerbare Energien weltweit. Thematisch, zyklisch und schwankungsstark.", listOf(6, 12),
            mapOf("usa" to 40.0, "cn" to 10.0, "dk" to 8.0, "es" to 7.0, "it" to 5.0, "de" to 4.0, "br" to 3.0, "eu_x" to 23.0)),
        Etf("IH2O", "IE00B1TXK627", "iShares Global Water UCITS ETF (Dist)", false, 0.65, 1.6, 6.5, 50,
            "Wasserversorgung und -infrastruktur weltweit. Defensives Thema.", listOf(6, 12),
            mapOf("usa" to 55.0, "gb" to 12.0, "fr" to 9.0, "ch" to 6.0, "jp" to 5.0, "eu_x" to 13.0)),

        // ── FAKTOR-ETFS (erweitert) ──
        Etf("IWVL", "IE00BP3QZB59", "iShares Edge MSCI World Value Factor UCITS ETF (Acc)", true, 0.30, 0.0, 6.5, 400,
            "Welt-Aktien mit Value-Tilt: niedrig bewertete Unternehmen.", emptyList(),
            mapOf("usa" to 42.0, "jp" to 14.0, "gb" to 8.0, "fr" to 5.0, "de" to 5.0, "ca" to 4.0, "it" to 4.0, "es" to 3.0, "au" to 3.0, "eu_x" to 12.0)),
        Etf("IWQU", "IE00BP3QZ601", "iShares Edge MSCI World Quality Factor UCITS ETF (Acc)", true, 0.30, 0.0, 7.5, 300,
            "Qualitätsunternehmen mit stabilen Bilanzen und hoher Kapitalrendite.", emptyList(),
            mapOf("usa" to 72.0, "ch" to 6.0, "jp" to 5.0, "dk" to 3.0, "nl" to 2.0, "gb" to 2.0, "fr" to 2.0, "eu_x" to 8.0)),
        Etf("IFSW", "IE00BZ0PKT83", "iShares Edge MSCI World Multifactor UCITS ETF (Acc)", true, 0.50, 0.0, 7.0, 350,
            "Kombiniert Value, Quality, Momentum und Size in einem Welt-Portfolio.", emptyList(),
            mapOf("usa" to 58.0, "jp" to 11.0, "gb" to 6.0, "de" to 4.0, "ca" to 3.0, "fr" to 3.0, "au" to 3.0, "ch" to 3.0, "eu_x" to 9.0)),

        // ── DIVIDENDEN & REIT (erweitert) ──
        Etf("ISPA", "DE000A0F5UH1", "iShares STOXX Global Select Dividend 100 UCITS ETF (Dist)", false, 0.46, 5.0, 5.5, 100,
            "100 dividendenstarke Titel weltweit. Sehr hohe Ausschüttung (~5% p.a.), quartalsweise.", Q,
            mapOf("usa" to 40.0, "ca" to 8.0, "gb" to 6.0, "au" to 6.0, "de" to 6.0, "jp" to 4.0, "fr" to 4.0, "ch" to 3.0, "it" to 4.0, "eu_x" to 19.0)),
        Etf("UDVD", "IE00B6YX5D40", "SPDR S&P US Dividend Aristocrats UCITS ETF (Dist)", false, 0.35, 2.4, 6.5, 120,
            "US-Unternehmen mit 20+ Jahren steigender Dividende. Quartalsweise Ausschüttung.", Q,
            mapOf("usa" to 100.0)),
        Etf("IPRP", "IE00B0M63284", "iShares European Property Yield UCITS ETF (Dist)", false, 0.40, 2.8, 5.5, 50,
            "Europäische Immobilienaktien & REITs. Mietrenditen als Ausschüttung.", Q,
            mapOf("gb" to 28.0, "de" to 18.0, "fr" to 12.0, "se" to 12.0, "ch" to 6.0, "nl" to 6.0, "eu_x" to 18.0)),

        // ── ANLEIHEN / DEFENSIV ──
        Etf("AGGH", "IE00BDBRDM35", "iShares Core Global Aggregate Bond UCITS ETF EUR Hedged (Acc)", true, 0.10, 0.0, 4.0, 9000,
            "Weltweite Staats- und Unternehmensanleihen, EUR-abgesichert. Stabilitätsbaustein.", emptyList(),
            mapOf("usa" to 45.0, "jp" to 12.0, "fr" to 6.0, "de" to 6.0, "it" to 5.0, "gb" to 5.0, "es" to 4.0, "ca" to 3.0, "eu_x" to 14.0)),
        Etf("SEGA", "IE00B4WXJJ64", "iShares Core € Govt Bond UCITS ETF (Dist)", false, 0.07, 2.6, 4.0, 500,
            "Staatsanleihen der Eurozone. Defensiver Baustein, halbjährliche Ausschüttung.", listOf(1, 7),
            mapOf("de" to 24.0, "it" to 23.0, "fr" to 22.0, "es" to 14.0, "nl" to 6.0, "at" to 4.0, "eu_x" to 7.0)),
        Etf("VUTY", "IE00BZ163M45", "Vanguard USD Treasury Bond UCITS ETF (Dist)", false, 0.07, 3.5, 4.0, 100,
            "US-Staatsanleihen aller Laufzeiten. Sicherer Hafen in Krisenphasen.", listOf(6, 12),
            mapOf("usa" to 100.0)),
        Etf("SPPW", "IE00BFY0GT14", "SPDR MSCI World UCITS ETF (Acc)", true, 0.12, 0.0, 7.0, 1400,
            "Industrieländer-Welt von SPDR, günstig und thesaurierend.", emptyList(),
            mapOf("usa" to 69.4, "jp" to 6.1, "gb" to 3.9, "fr" to 3.5, "ca" to 3.1, "ch" to 2.9, "de" to 2.7, "au" to 1.9, "nl" to 1.5, "dk" to 0.8, "se" to 0.7, "eu_x" to 3.5)),
        Etf("WCBR", "IE00BLPK3577", "WisdomTree Cybersecurity UCITS ETF (Acc)", true, 0.45, 0.0, 8.5, 50,
            "Unternehmen aus dem strukturell wachsenden Cybersecurity-Markt.", emptyList(),
            mapOf("usa" to 70.0, "gb" to 6.0, "jp" to 5.0, "kr" to 3.0, "eu_x" to 16.0)),
    )

    private val byTickerMap: Map<String, Etf> = ALL.associateBy { it.ticker }
}
