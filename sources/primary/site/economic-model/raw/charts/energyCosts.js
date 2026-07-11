// Energy generation cost model — CapEx + OpCost (no LCOE as primary).
//
// CORE COSTS (per source, per year):
//   CapEx(t)          [$/W-delivered]   — upfront overnight cost, Jones-driven
//   OpCost(t)         [$/MWh delivered] — fuel + O&M + decom, Jones-driven
//
// DERIVED COSTS:
//   LCOE(t)           = CapEx(t) × CRF × 114.16 + OpCost(t) + externality(t)
//                                                                  ↑ $/MWh
//                       where CRF = WACC / (1 − (1+WACC)^−Lifetime)
//                       and 114.16 = 1000 / 8760  (W·hr→MWh conversion)
//   This is the standard Levelized Cost Of Energy formula, INCLUDING the
//   externality term (CO2 + heat). Used for both new-build allocation and
//   for the per-MWh price the market pays.
//   marginal_cost(t)  = OpCost(t) + externality(t)         ← for retirement
//
// WACC interpreted as r−g (real risk premium / Ramsey time preference).
// Hardcoded at 0.07. In a singularity scenario, both r and g rise together;
// the spread r−g stays at the risk-premium level.
//
// Lifetimes: physical plant lives in years. Hardcoded — these are physics,
// not preferences (and are reused for natural retirement rates in the mix
// chart). Effective economic lifetime is shorter in singularity scenarios,
// but that emerges endogenously through decommissioning logic, not by
// shortening the amortization window.
//
// Solar siting: assumed CROPLAND (default-displaced agricultural).
// $200/acre opportunity cost. We don't split out desert or ocean variants
// because the cost difference is negligible at scale (<$2/MWh) — solar will
// site wherever cheap, and the model captures land rent endogenously through
// r.rent_per_ha.agricultural.
//
// Physical externality factors (lifecycle, IPCC AR6):
//   CO2 emissions  : tCO2/MWh delivered (decline with CapEx Jones for tech sources)
//   Waste heat     : TW heat per TW delivered (thermal cycle)
//   Albedo         : Δα for solar siting
//   Land           : agricultural rent × area/MWh (priced from r.rent_per_ha)

var EnergyCosts = (function() {

    var CREDIT_ENACTMENT_YEAR = 2035;
    var MWH_PER_TW_YR = 8.76e9;       // 1 TW continuous = 8.76e9 MWh/yr
    var WACC          = 0.07;          // r−g real risk premium (hardcoded)
    var W_DEL_TO_MWH  = 114.16;        // 1000 / 8760  ($/W-del × CRF → $/MWh)

    // Plant lifetimes (years) — physical, not user-editable.
    var LIFETIMES = {
        fossil:  35,
        nuclear: 55,
        hydro:   90,
        solar:   28,
        wind:    22,
        other:   28
    };

    // Capital recovery factor at hardcoded WACC.
    function crf(lifeYrs) {
        var life = Math.max(1, lifeYrs);
        return WACC / (1 - Math.pow(1 + WACC, -life));
    }

    // ─── Solar density assumption (aggressive 2040+ ceiling) ─────────────
    //   GCR             = 80 %
    //   η_module        = 40 %   (3-junction tandem, AI-accelerated R&D)
    //   capacity factor = 25 %
    //   → P_avg / m² land = 80 W/m²
    var SOLAR_AREA_M2_PER_MWH = 1.43;
    var SOLAR_MWH_PER_HA_PER_YR = 7008;

    // Source list for cost charts.
    var SOURCES = ['fossil', 'nuclear', 'hydro', 'solar', 'wind', 'other'];

    // Source list for externality chart — same as SOURCES (no variants).
    var SOURCES_EXT = SOURCES;

    // Default-visible series on the avg-market-price chart (legend toggleable).
    var DEFAULT_VISIBLE_EXT = ['fossil', 'nuclear', 'solar', 'wind'];

    var SOURCE_LABELS = {
        fossil:  'Fossil',
        nuclear: 'Nuclear',
        hydro:   'Hydro',
        solar:   'Solar (firmed)',
        wind:    'Wind (firmed)',
        other:   'Other'
    };

    var SOURCE_COLORS = {
        fossil:  '#374151',
        nuclear: '#7C3AED',
        hydro:   '#0891B2',
        solar:   '#FBBF24',
        wind:    '#10B981',
        other:   '#F59E0B'
    };

    // Physical externality factors.
    //
    // tCO2_per_MWh = LIFECYCLE emissions (LCA), not operational. Median values
    // from IPCC AR6 WGIII Annex III, Table A.III.2 (electricity supply LCA):
    //   Fossil  660 g/kWh  combustion + fuel cycle
    //   Nuclear  12 g/kWh  enrichment + concrete + decommissioning
    //   Hydro    24 g/kWh  dam concrete/steel + reservoir CH₄ over 100-yr life
    //   Wind     11 g/kWh  turbine + tower manufacturing
    //   Solar    48 g/kWh  panel + battery manufacturing
    //   Other   230 g/kWh  geothermal + biofuel blend
    // co2_jones_decline scales the factor with CapEx Jones index for sources
    // where emissions are manufacturing-driven (solar/wind/other) — as the
    // grid decarbonizes, the embodied footprint falls with capex.
    // Solar assumed cropland-sited. Heat / albedo factors removed (negligible,
    // see comment in externalityForYear). See ENERGY_SUMMARY.md §3 for full
    // discussion + citation.
    var FACTORS = {
        fossil:  { tCO2_per_MWh: 0.66,  co2_jones_decline: false, landCategory: null },
        nuclear: { tCO2_per_MWh: 0.012, co2_jones_decline: false, landCategory: null },
        hydro:   { tCO2_per_MWh: 0.024, co2_jones_decline: false, landCategory: null },
        solar:   { tCO2_per_MWh: 0.048, co2_jones_decline: true,  landCategory: 'agricultural', landMultiplier: 1.0 },
        wind:    { tCO2_per_MWh: 0.011, co2_jones_decline: true,  landCategory: null },
        other:   { tCO2_per_MWh: 0.23,  co2_jones_decline: true,  landCategory: null }
    };

    // Identity (no variants anymore — kept for back-compat).
    function costKey(source) { return source; }

    function readNum(id, fallback) {
        var el = document.getElementById(id);
        if (!el) return fallback;
        var v = parseFloat(el.value);
        return isFinite(v) ? v : fallback;
    }

    // ─── CapEx Jones defaults (Wright's law on physical manufacturing) ────
    // anchor in $/W-delivered (firmed where applicable).
    // GLOBAL-BLENDED 2025 anchors: weighted by where new capacity is actually
    // built (China + Korea + India dominate; Western premium is a weighted-
    // minor share). Compare to Lazard Western new-build which is ~2× higher
    // for nuclear, hydro, and capex-heavy renewables.
    // Anchors revised in 2025 from Claude's research audit; see Appendix A of
    // MODEL_WRITEUP.pdf for build-mix-weighted source math and citations.
    var CAPEX_DEFAULTS = {
        fossil:  { anchor:  1.3, r_base: 0.015, lambda: 0.08, phi: 0.85 },  // CN CCGT $0.7k/kW + US $1.2k/kW blend
        nuclear: { anchor:  4.5, r_base: 0.07,  lambda: 0.25, phi: 0.90 },  // CN Hualong $2.8k/kW heavy weight; West $9/W
        hydro:   { anchor:  5.0, r_base: 0.01,  lambda: 0.05, phi: 0.30 },  // IRENA 2024 global $3,053/kW; mostly CN/RoW builds
        solar:   { anchor:  4.0, r_base: 0.15,  lambda: 0.15, phi: 0.70 },  // firmed; PV $4.05/W unfirmed + ~$1/W BESS adder
        wind:    { anchor:  3.5, r_base: 0.08,  lambda: 0.10, phi: 0.70 },  // firmed; CN $0.85k/kW + OECD $1.4k/kW blend
        other:   { anchor:  5.0, r_base: 0.04,  lambda: 0.08, phi: 0.90 }   // offshore wind + geothermal + CSP + biomass mix
    };

    // ─── OpCost Jones defaults (labor + fuel + maintenance, AGI-sensitive) ─
    // anchor in $/MWh delivered. Global blend.
    var OPCOST_DEFAULTS = {
        fossil:  { anchor: 40, r_base: 0.01,  lambda: 0.08, phi: 0.85 },  // CN coal+CCGT $30 + US gas $19 + LNG-Asia $80 mix
        nuclear: { anchor: 25, r_base: 0.07,  lambda: 0.25, phi: 0.90 },  // NEI 2024 US non-capital ops $20.48/MWh; CN/KR ~$17
        hydro:   { anchor: 10, r_base: 0.005, lambda: 0.05, phi: 0.30 },  // IRENA hydro O&M $12.8/MWh global; CN $5–8
        solar:   { anchor:  8, r_base: 0.10,  lambda: 0.15, phi: 0.70 },  // LBNL/NREL utility PV $8.8/MWh US; CN $5
        wind:    { anchor: 12, r_base: 0.06,  lambda: 0.10, phi: 0.70 },  // LBNL/WoodMac US $14.7/MWh; CN $7.6
        other:   { anchor: 30, r_base: 0.03,  lambda: 0.08, phi: 0.90 }   // offshore $24.5 + geo $17.4 + biomass $40–50 mix
    };

    function readCapexParams(source) {
        var key = costKey(source);
        var d = CAPEX_DEFAULTS[key] || CAPEX_DEFAULTS.other;
        return {
            anchor: readNum('capex_' + key + '_2025',   d.anchor),
            r_base: readNum('capex_' + key + '_base',   d.r_base),
            lambda: readNum('capex_' + key + '_lambda', d.lambda),
            phi:    readNum('capex_' + key + '_phi',    d.phi)
        };
    }

    function readOpcostParams(source) {
        var key = costKey(source);
        var d = OPCOST_DEFAULTS[key] || OPCOST_DEFAULTS.other;
        return {
            anchor: readNum('opcost_' + key + '_2025',   d.anchor),
            r_base: readNum('opcost_' + key + '_base',   d.r_base),
            lambda: readNum('opcost_' + key + '_lambda', d.lambda),
            phi:    readNum('opcost_' + key + '_phi',    d.phi)
        };
    }

    // Jones design-index recurrence:
    //   ratio = max(1, L_eff(t)/L_eff(0))
    //   rate  = r_base × ratio^λ × D(t-1)^(1-φ)
    //   D(t)  = D(t-1) × (1 - rate), capped to avoid >95%/yr drops
    //
    // Robust to NaN/Infinity in L_eff (can happen in endogenous-mode
    // takeoff scenarios) — falls back to last valid ratio, keeping the
    // index strictly decreasing instead of breaking the chart.
    function computeDesignIdx(growthResults, jonesParams) {
        var n = growthResults.length;
        var idx = new Array(n);
        idx[0] = 1.0;
        if (n === 0) return idx;
        var L_eff_0_raw = growthResults[0].L_eff || growthResults[0].L_cog || 1;
        var L_eff_0 = (isFinite(L_eff_0_raw) && L_eff_0_raw > 0) ? Math.max(1, L_eff_0_raw) : 1;
        var r_base = jonesParams.r_base;
        var lambda = jonesParams.lambda;
        var phi    = jonesParams.phi;
        var lastRatio = 1;
        for (var t = 1; t < n; t++) {
            var L_eff_t_raw = growthResults[t].L_eff || growthResults[t].L_cog || L_eff_0;
            var ratio;
            if (isFinite(L_eff_t_raw) && L_eff_t_raw > 0) {
                ratio = Math.max(1, L_eff_t_raw / L_eff_0);
                lastRatio = ratio;
            } else {
                ratio = lastRatio;   // forward-fill if L_eff broke this year
            }
            var fishing = Math.pow(Math.max(1e-12, idx[t-1]), 1 - phi);
            var rate = r_base * Math.pow(ratio, lambda) * fishing;
            if (!isFinite(rate)) rate = 0;
            idx[t] = idx[t-1] * Math.max(0, 1 - Math.min(rate, 0.95));
            if (!isFinite(idx[t]) || idx[t] <= 0) idx[t] = idx[t-1];
        }
        return idx;
    }

    // CapEx trajectory ($/W-delivered per year).
    function capexTrajectory(source, growthResults) {
        var p = readCapexParams(source);
        var idx = computeDesignIdx(growthResults, p);
        return idx.map(function(d) { return p.anchor * d; });
    }

    // OpCost trajectory ($/MWh per year).
    function opcostTrajectory(source, growthResults) {
        var p = readOpcostParams(source);
        var idx = computeDesignIdx(growthResults, p);
        return idx.map(function(d) { return p.anchor * d; });
    }

    // LCOE trajectory ($/MWh) — Levelized Cost Of Energy with externality.
    //   = CapEx(t) × CRF × 114.16 + OpCost(t) + externality(t)
    // i.e., the lifetime-amortized cost per MWh delivered, all-in.
    function lcoeTrajectory(source, growthResults) {
        var key   = costKey(source);
        var life  = LIFETIMES[key] || 30;
        var amort = crf(life);
        var capex  = capexTrajectory(source, growthResults);
        var opcost = opcostTrajectory(source, growthResults);
        return growthResults.map(function(r, i) {
            var ext = externalityForYear(source, r.year, r, growthResults);
            return capex[i] * amort * W_DEL_TO_MWH + opcost[i] + ext.total;
        });
    }

    // Marginal operating cost trajectory ($/MWh) — for retirement decisions.
    //   = OpCost(t) + externality(t)        [no sunk capex]
    function marginalCostTrajectory(source, growthResults) {
        var opcost = opcostTrajectory(source, growthResults);
        return growthResults.map(function(r, i) {
            var ext = externalityForYear(source, r.year, r, growthResults);
            return opcost[i] + ext.total;
        });
    }

    // Externality cost per MWh by component, given year + result row.
    // CO2 declines with CapEx Jones index for tech sources (solar/wind/other) —
    // manufacturing decarbonizes alongside capex learning.
    function externalityForYear(source, year, resultRow, growthResults) {
        var f = FACTORS[source] || { tCO2_per_MWh: 0, landCategory: null };

        // Land cost — always charged (real input cost, even pre-2035).
        // Guard against NaN/Infinity rents (can happen in endogenous-mode
        // land-equilibrium failure during takeoff).
        var land_cost = 0;
        if (f.landCategory && f.landCategory !== 'free' &&
            resultRow && resultRow.rent_per_ha &&
            typeof resultRow.rent_per_ha[f.landCategory] === 'number' &&
            isFinite(resultRow.rent_per_ha[f.landCategory])) {
            var rent = Math.max(0, resultRow.rent_per_ha[f.landCategory]);
            var mult = (f.landMultiplier != null) ? f.landMultiplier : 1.0;
            land_cost = SOLAR_AREA_M2_PER_MWH * rent * mult / 10000;
            if (!isFinite(land_cost)) land_cost = 0;
        }

        // CO2 credit — only post-enactment AND only in regulated (non-endogenous)
        // scenarios. In Default-World endogenous (loss-of-control) mode, we
        // assume policy doesn't bind, so no CO2 externality cost.
        // Heat / albedo externalities removed — even with the most aggressive
        // MCB-anchored pricing they are 5,000-50,000× smaller than CO2.
        var isEndogMode = !!(growthResults && growthResults[0] &&
                             (growthResults[0]._endog_ai_share != null ||
                              growthResults[0]._endog_K_share  != null));
        var co2_cost = 0;
        if (!isEndogMode && year >= CREDIT_ENACTMENT_YEAR && typeof CreditPricing !== 'undefined') {
            var co2Price = CreditPricing.co2PriceForYear(year);

            // Lifecycle CO2: declines with CapEx Jones index for sources where
            // emissions are manufacturing-driven (solar, wind, other).
            var co2_factor = f.tCO2_per_MWh;
            if (f.co2_jones_decline && growthResults && growthResults.length > 0) {
                var p = readCapexParams(source);
                var idxSeries = computeDesignIdx(growthResults, p);
                var i = -1;
                for (var k = 0; k < growthResults.length; k++) {
                    if (growthResults[k].year === year) { i = k; break; }
                }
                if (i >= 0) co2_factor = f.tCO2_per_MWh * idxSeries[i];
            }

            co2_cost = co2_factor * co2Price;
        }
        return {
            co2: co2_cost, land: land_cost,
            total: co2_cost + land_cost
        };
    }

    return {
        SOURCES: SOURCES,
        SOURCES_EXT: SOURCES_EXT,
        DEFAULT_VISIBLE_EXT: DEFAULT_VISIBLE_EXT,
        SOURCE_LABELS: SOURCE_LABELS,
        SOURCE_COLORS: SOURCE_COLORS,
        FACTORS: FACTORS,
        SOLAR_MWH_PER_HA_PER_YR: SOLAR_MWH_PER_HA_PER_YR,
        LIFETIMES: LIFETIMES,
        WACC: WACC,
        crf: crf,
        readCapexParams: readCapexParams,
        readOpcostParams: readOpcostParams,
        capexTrajectory: capexTrajectory,
        opcostTrajectory: opcostTrajectory,
        lcoeTrajectory: lcoeTrajectory,
        marginalCostTrajectory: marginalCostTrajectory,
        externalityForYear: externalityForYear,
        // Diagnostic helper.
        dumpLandCost: function(source) {
            var g = window._growthResults; if (!g || g.length === 0) return null;
            var rows = g.map(function(r) {
                var ext = externalityForYear(source, r.year, r, g);
                var rent = r.rent_per_ha && typeof r.rent_per_ha.agricultural === 'number'
                    ? r.rent_per_ha.agricultural : null;
                return {
                    year: r.year,
                    agri_rent_per_ha: rent,
                    MWh_per_ha_yr: SOLAR_MWH_PER_HA_PER_YR,
                    land_cost_per_MWh: ext.land,
                    co2_per_MWh: ext.co2,
                    ext_total_per_MWh: ext.total
                };
            });
            console.table(rows);
            return rows;
        }
    };
})();

if (typeof window !== 'undefined') window.EnergyCosts = EnergyCosts;
