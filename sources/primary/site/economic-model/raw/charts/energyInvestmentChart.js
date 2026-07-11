// Chart: Annual Energy Buildout Investment ($T/year), stacked by source.
//
// CapEx is the primary cost input now (anchored to Lazard / IRENA / NREL),
// with its own Jones-driven Wright's-law trajectory. Investment per year =
// new builds × CapEx — no derivation through LCOE shares anymore.
//
//     investment(t, src) = new_builds(t, src) [TW] × CapEx(t, src) [$/W-del]
//                        = $T directly (units cancel: 1e12 W × $/W = $1T)
//
// new_builds comes from the mix model (decayed → fill back to demand).
// CapEx(t, src) comes from EnergyCosts.capexTrajectory.
//
// Cross-check: world energy investment 2024 ≈ $3T (IEA WEI). At ~14 TW stock
// × ~3% turnover + ~1% growth ⇒ ~0.56 TW/yr new build × weighted-avg ~$5/W
// ⇒ ~$2.8T/yr. Matches.
//
// Right axis: % of WORLD GDP (anchored at $110T 2024 IMF, scaled by model
// growth shape). Energy is global, so we use global GDP not the model's
// regional GDP.
//
// Depends on: CHART_THEME, makeChartConfig, ds, EnergyHelpers, EnergyCosts,
//             computeEnergyMixStocks (from energyMixChart.js).

function createEnergyInvestmentChart(growthResults, costResults, years) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyHelpers === 'undefined') return null;
    if (typeof EnergyCosts === 'undefined') return null;
    if (typeof computeEnergyMixStocks !== 'function') return null;

    var data = EnergyHelpers.computeAll(growthResults, costResults, years);
    if (!data.h100e) return null;
    var totalTW = data.total_TW;
    var mix = computeEnergyMixStocks(growthResults, costResults, totalTW, years);
    var newBuilds = mix.newBuilds;

    // CapEx trajectory per source ($/W-delivered). Investment = TW × $/W = $T.
    var capexSeries = {};
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        capexSeries[src] = EnergyCosts.capexTrajectory(src, growthResults);
    });

    // Year-t investment = capacity added between year t and year t+1, i.e.
    // newBuilds[t+1] (which is "what came online in t+1, paid for during t").
    // We use CapEx at year t (the year of spending), and drop the last data
    // point since we don't know t+1 for the final year.
    var nFull = years.length;
    var nShown = nFull - 1;
    var displayYears = years.slice(0, nShown);
    var investment = {};
    ENERGY_SOURCE_ORDER.forEach(function(src) {
        investment[src] = new Array(nShown);
        for (var i = 0; i < nShown; i++) {
            investment[src][i] = (newBuilds[src][i + 1] || 0) * (capexSeries[src][i] || 0);
        }
    });

    // Total investment + % of WORLD GDP (using year-t GDP for year-t spending).
    var WORLD_GDP_2025 = 110e12;
    var totalInv_T = displayYears.map(function(_, i) {
        var s = 0;
        ENERGY_SOURCE_ORDER.forEach(function(src) { s += investment[src][i] || 0; });
        return s;
    });
    var Y0 = growthResults[0] ? (growthResults[0].Y_predicted || growthResults[0].Y || 1) : 1;
    var pctOfGdp = displayYears.map(function(_, i) {
        var r = growthResults[i];
        var Y_model = r ? (r.Y_predicted || r.Y || 0) : 0;
        if (!isFinite(Y_model) || Y_model <= 0) return null;
        var worldGdp = WORLD_GDP_2025 * (Y_model / Y0);
        return 100 * (totalInv_T[i] * 1e12) / worldGdp;
    });

    // Stacked-area datasets ($T) on left axis + Total line + % GDP line on right.
    var datasets = ENERGY_SOURCE_ORDER.map(function(src) {
        var color = ENERGY_SOURCE_COLORS[src];
        return ds(ENERGY_SOURCE_LABELS[src], investment[src], color, {
            fill: true, fillColor: color + 'CC', borderWidth: 0.8, stack: 'inv',
            yAxisID: 'y'
        });
    });
    // Total line (own stack group so it doesn't add to the area stack).
    datasets.push(ds('Total', totalInv_T, '#374151', {
        borderWidth: 2, fill: false, pointRadius: 0, yAxisID: 'y',
        stack: 'total', order: -2
    }));
    datasets.push(ds('% of GDP (right axis)', pctOfGdp, '#111827', {
        borderWidth: 2.5, dash: [5, 4], pointRadius: 0, yAxisID: 'y1',
        stack: 'gdp',
        order: -1   // drawn in front of stacked areas
    }));

    var cfg = makeChartConfig(datasets, displayYears,
        {
            yStacked: true,
            yTitle: 'Annual investment ($T/yr)',
            yMin: 0,
            yFormat: 'count'
        },
        {
            title: 'Energy Buildout Investment',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                if (ctx.dataset.yAxisID === 'y1') {
                    return ctx.dataset.label + ': ' + v.toFixed(2) + '%';
                }
                if (v >= 1)     return ctx.dataset.label + ': $' + v.toFixed(2) + 'T';
                if (v >= 0.001) return ctx.dataset.label + ': $' + (v * 1000).toFixed(1) + 'B';
                return ctx.dataset.label + ': $' + (v * 1e6).toFixed(1) + 'M';
            }
        }
    );

    cfg.options.scales.y1 = {
        position: 'right',
        title:  { display: true, text: '% of GDP', font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.size } },
        ticks:  { font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall },
                  callback: function(v) { return v.toFixed(1) + '%'; } },
        grid:   { display: false },
        beginAtZero: true
    };

    var ctx = document.getElementById('energyInvestmentChart').getContext('2d');
    return new Chart(ctx, cfg);
}
