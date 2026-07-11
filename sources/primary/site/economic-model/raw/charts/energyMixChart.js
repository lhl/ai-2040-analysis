// Chart: Global Energy Mix Over Time (stacked-area, absolute TW).
//
// COST-DRIVEN ALLOCATION (CapEx + OpCost framework — no LCOE).
// 2025 stocks initialized to today's observed mix (IEA / OWID).
// Each year afterward:
//   1. NEW BUILDS allocated by softmax over BUILD COST:
//          lcoe_i = CapEx_i × CRF × 114.16 + OpCost_i + externality_i
//          share_i ∝ exp(−(lcoe_i − min) / σ)
//   2. EXISTING PLANTS retire at a rate that depends on their MARGINAL
//      operating cost (no sunk capex) vs market clearing price:
//          marginal_i  = OpCost_i + externality_i
//          market_price = share-weighted avg lcoe (= "what new
//                         capacity costs", which is what a plant has
//                         to beat to stay running)
//          stress_i    = max(0, marginal_i / market_price − 1)
//          rate_i      = natural_i + stress_i / retirement_patience
//      Existing plants stay running until their marginal cost exceeds
//      what new capacity would cost, then they retire faster.
//   3. New_builds = total_demand − decayed_total, allocated by softmax shares.
//
// Plant lifetimes (used for natural retirement AND CRF amortization):
//   Solar 28y, Wind 22y, Nuclear 55y, Hydro 90y, Fossil 35y, Other 28y
//   (matches EnergyCosts.LIFETIMES — single source of truth)

var ENERGY_MIX_2025_TW = {
    fossil:  12.5,
    nuclear:  0.3,
    hydro:    1.0,
    solar:    0.4,
    wind:     0.4,
    other:    1.4
};

// Annual fractional retirement rate per source.
var ENERGY_DEPREC = {
    fossil:  0.029,
    nuclear: 0.018,
    hydro:   0.011,
    solar:   0.035,
    wind:    0.045,
    other:   0.035
};

var ENERGY_SOURCE_ORDER = ['fossil', 'nuclear', 'hydro', 'wind', 'other', 'solar'];

var ENERGY_SOURCE_COLORS = {
    fossil:  '#374151',
    nuclear: '#7C3AED',
    hydro:   '#0891B2',
    wind:    '#10B981',
    other:   '#F59E0B',
    solar:   '#FBBF24'
};

var ENERGY_SOURCE_LABELS = {
    fossil:  'Fossil',
    nuclear: 'Nuclear',
    hydro:   'Hydro',
    wind:    'Wind (firmed)',
    other:   'Other (biofuel, geo)',
    solar:   'Solar (firmed)'
};

function _readNum(id, fallback) {
    var el = (typeof document !== 'undefined') ? document.getElementById(id) : null;
    if (!el) return fallback;
    var v = parseFloat(el.value);
    return isFinite(v) ? v : fallback;
}

function _readMixParams() {
    return {
        sigma:               _readNum('mix_sigma', 10),
        retirement_patience: _readNum('mix_retirement_patience', 1)
    };
}

// Cost-driven energy mix allocation.
//   growthResults : per-year rows with L_eff etc. (from main model run)
//   costResults   : per-year cost-side rows (for ext factors that depend on it)
//   totalTWPerYear: total energy demand per year (TW), from energy chart math
//   years         : year array
//
// Returns:
//   {
//     stocks:    { source: [TW per year] }
//     newBuilds: { source: [TW added in year] }
//     lcoe: { source: [$/MWh per year] }    — what new energy costs to build
//     marginalCost: { source: [$/MWh per year] } — what existing plants pay to operate
//     marketPrice:  [$/MWh per year]              — share-weighted avg LCOE
//   }
function computeEnergyMixStocks(growthResults, costResults, totalTWPerYear, years) {
    var n = years.length;
    var stocks = {};
    var newBuilds = {};
    var marketPrice = new Array(n).fill(0);
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        stocks[src]    = new Array(n).fill(0);
        newBuilds[src] = new Array(n).fill(0);
    });
    if (typeof EnergyCosts === 'undefined') {
        // Fallback if EnergyCosts not loaded — just give 100% to fossil.
        stocks.fossil = totalTWPerYear.slice();
        return {
            stocks: stocks, newBuilds: newBuilds,
            lcoe: {}, marginalCost: {}, marketPrice: marketPrice
        };
    }
    var params = _readMixParams();

    // Pre-compute lcoe and marginal_cost trajectories for each source.
    //   lcoe    = CapEx × CRF × 114.16 + OpCost + externality   (for new builds)
    //   marginal_cost = OpCost + externality                          (for existing plants)
    // Both are in $/MWh delivered.
    var lcoeSeries    = {};
    var marginalCostSeries = {};
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        lcoeSeries[src]    = EnergyCosts.lcoeTrajectory(src, growthResults);
        marginalCostSeries[src] = EnergyCosts.marginalCostTrajectory(src, growthResults);
    });

    // Initialize 2025 stocks: scale today's observed mix to model's total.
    var initialTotal = 0;
    ENERGY_SOURCE_ORDER.forEach(function(src) { initialTotal += ENERGY_MIX_2025_TW[src]; });
    var scale = initialTotal > 0 ? totalTWPerYear[0] / initialTotal : 1;
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        stocks[src][0] = ENERGY_MIX_2025_TW[src] * scale;
    });

    for (var t = 1; t < n; t++) {
        // LCOE per source (for new-build allocation softmax).
        // Guard against NaN/Infinity from upstream model issues
        // (e.g., land-rent breakdown in endogenous-takeoff scenarios).
        var lcoe = {};
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            var v = lcoeSeries[src][t];
            // Fall back to last year's value if this year's is broken.
            if (!isFinite(v) || v < 0) v = lcoeSeries[src][t-1] || 50;
            lcoe[src] = v;
        });

        // Softmax shares for new builds.
        var minC = Infinity;
        ENERGY_SOURCE_ORDER.forEach(function(src) { if (lcoe[src] < minC) minC = lcoe[src]; });
        var weights = {};
        var Z = 0;
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            var w = Math.exp(-(lcoe[src] - minC) / Math.max(1e-6, params.sigma));
            if (!isFinite(w)) w = 0;
            weights[src] = w;
            Z += w;
        });
        var shares = {};
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            shares[src] = Z > 0 ? weights[src] / Z : 1.0 / ENERGY_SOURCE_ORDER.length;
        });

        // Marginal operating cost (capex is sunk for existing plants).
        var marginalCost = {};
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            var v = marginalCostSeries[src][t];
            if (!isFinite(v) || v < 0) v = marginalCostSeries[src][t-1] || 30;
            marginalCost[src] = v;
        });

        var patience = Math.max(1, params.retirement_patience);

        // ITERATIVE FIXED-POINT for market_price + retirement.
        // The economic equilibrium has market_price determined by the post-
        // retirement fleet, but retirement decisions depend on market_price.
        // We iterate to convergence:
        //   Initial market_price = stock-weighted lcoe at t-1
        //   1. Compute retirement & new builds → stocks[t]
        //   2. Recompute market_price using stocks[t]
        //   3. Repeat until market_price converges (or 10 iterations)
        // This captures real-world dynamics: when CO2 credits hit, the
        // initial market reflects fossil-heavy fleet → high stress on
        // fossil → fossil retires → next iteration shows lower fleet cost
        // → even higher stress on remaining fossil → full retirement, all
        // in the same model year.
        var prevTotal = 0;
        ENERGY_SOURCE_ORDER.forEach(function(src) { prevTotal += stocks[src][t-1]; });
        var mp_t = 0;
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            var s = prevTotal > 0 ? stocks[src][t-1] / prevTotal : 0;
            mp_t += s * lcoe[src];
        });
        if (!isFinite(mp_t) || mp_t <= 0) mp_t = (marketPrice[t-1] > 0) ? marketPrice[t-1] : 50;

        var decayed = {};
        var MAX_ITER = 10;
        for (var iter = 0; iter < MAX_ITER; iter++) {
            var prev_mp = mp_t;

            // Compute retirement at current market_price guess.
            var decayedTotal = 0;
            ENERGY_SOURCE_ORDER.forEach(function(src) {
                var stress = Math.max(0, marginalCost[src] / Math.max(1e-6, mp_t) - 1);
                if (!isFinite(stress)) stress = 0;
                var rate = ENERGY_DEPREC[src] + stress / patience;
                rate = Math.min(Math.max(0, rate), 1);
                decayed[src] = stocks[src][t-1] * (1 - rate);
                decayedTotal += decayed[src];
            });

            // New builds fill demand gap.
            var newBuildTotal = Math.max(0, totalTWPerYear[t] - decayedTotal);
            ENERGY_SOURCE_ORDER.forEach(function(src) {
                var added = newBuildTotal * shares[src];
                newBuilds[src][t] = added;
                stocks[src][t]    = decayed[src] + added;
            });

            // Update market_price using post-retirement post-new-build stocks.
            var newTotal = 0;
            ENERGY_SOURCE_ORDER.forEach(function(src) { newTotal += stocks[src][t]; });
            var new_mp = 0;
            ENERGY_SOURCE_ORDER.forEach(function(src) {
                var s = newTotal > 0 ? stocks[src][t] / newTotal : 0;
                new_mp += s * lcoe[src];
            });
            // Guard against NaN propagation.
            if (isFinite(new_mp) && new_mp > 0) {
                mp_t = new_mp;
            } else {
                break;  // can't improve, exit iteration
            }

            // Convergence check (within 1% of previous).
            if (Math.abs(mp_t - prev_mp) / Math.max(prev_mp, 1) < 0.01) break;
        }

        marketPrice[t] = mp_t;
    }

    // Bootstrap year-0 market price = stock-weighted avg of LCOEs
    // using the initial 2025 mix.
    var stockTotal0 = 0;
    ENERGY_SOURCE_ORDER.forEach(function(src) { stockTotal0 += stocks[src][0]; });
    var mp0 = 0;
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        var s = stockTotal0 > 0 ? stocks[src][0] / stockTotal0 : 0;
        mp0 += s * lcoeSeries[src][0];
    });
    marketPrice[0] = mp0;

    return {
        stocks: stocks,
        newBuilds: newBuilds,
        lcoe: lcoeSeries,
        marginalCost: marginalCostSeries,
        marketPrice: marketPrice
    };
}

function createEnergyMixChart(growthResults, costResults, years) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyHelpers === 'undefined') return null;

    years = growthResults.map(function(r) { return r.year; });

    var data = EnergyHelpers.computeAll(growthResults, costResults, years);
    if (!data.h100e) return null;

    // Total TW per year — top-down GDP-anchored total (matches the
    // Total Final Energy Consumption chart). This is what gets allocated
    // across fossil/nuclear/etc. by the cost-driven softmax.
    var totalTW = data.total_TW.slice();

    var mix = computeEnergyMixStocks(growthResults, costResults, totalTW, years);
    var stocks = mix.stocks;

    var datasets = ENERGY_SOURCE_ORDER.map(function(src) {
        var color = ENERGY_SOURCE_COLORS[src];
        return ds(ENERGY_SOURCE_LABELS[src], stocks[src], color, {
            fill: true, fillColor: color + 'CC', borderWidth: 0.8, stack: 'mix'
        });
    });

    // Per-year stack total (Σ stocks). Should track total_TW.
    var totalSeries = years.map(function(_, i) {
        var s = 0;
        ENERGY_SOURCE_ORDER.forEach(function(src) {
            var v = stocks[src][i];
            if (isFinite(v)) s += v;
        });
        return s;
    });
    datasets.push(ds('Total', totalSeries, '#111827',
        { borderWidth: 2, fill: false, stack: 'total', order: -1, pointRadius: 0 }));

    function twTickFormat(v) {
        if (!isFinite(v)) return '';
        var abs = Math.abs(v);
        if (abs >= 1000)  return (v / 1000).toFixed(abs >= 10000 ? 0 : 1) + ' PW-yr';
        if (abs >= 10)    return v.toFixed(0) + ' TW-yr';
        if (abs >= 1)     return v.toFixed(1) + ' TW-yr';
        return (v * 1000).toFixed(0) + ' GW-yr';
    }
    function twValFormat(v) {
        if (v == null || !isFinite(v)) return '—';
        if (v >= 1000)  return (v / 1000).toFixed(1) + ' PW-yr';
        if (v >= 1)     return v.toFixed(1) + ' TW-yr';
        return (v * 1000).toFixed(1) + ' GW-yr';
    }

    var ctx = document.getElementById('energyMixChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yStacked: true,
            yTitle: 'Annual energy consumption',
            yMin: 0,
            yTickCallback: twTickFormat
        },
        {
            title: 'Global Energy Mix',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                return ctx.dataset.label + ': ' + twValFormat(ctx.parsed.y);
            }
        }
    ));
}

// Export for downstream consumers (climate model).
if (typeof window !== 'undefined') {
    window.computeEnergyMixStocks = computeEnergyMixStocks;
    window.ENERGY_SOURCE_ORDER = ENERGY_SOURCE_ORDER;
}
