// Chart: Energy intensity curves (W per unit, log scale).
// 4 lines — for each asset class (H100e, Robot), shows:
//   solid:  W per NEW unit (frontier efficiency = W_2025 × design_idx_t)
//   dashed: W per AVERAGE unit in stock (vintage-weighted, lags frontier
//           because old stock with old efficiency persists per depreciation)
//
// All math lives in EnergyHelpers (charts/energyHelpers.js) so this chart
// and the total-consumption chart show consistent numbers.
//
// Depends on: CHART_THEME, makeChartConfig, ds, EnergyHelpers.

function createEnergyIntensityChart(growthResults, costResults, years) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyHelpers === 'undefined') return null;

    years = growthResults.map(function(r) { return r.year; });

    var data = EnergyHelpers.computeAll(growthResults, costResults, years);
    if (!data.h100e) return null;

    // Solid: frontier W (new vintage). Dashed: stock-avg W.
    var datasets = [
        ds('W per H100e (new)', data.h100e.W_new, '#8B5CF6', { borderWidth: 2.5 }),
        ds('W per H100e (avg)', data.h100e.W_avg, '#8B5CF6', { borderWidth: 1.6, dash: [5, 4] }),
        ds('W per HE-robot (new)', data.robot.W_new, '#D97706', { borderWidth: 2.5 }),
        ds('W per HE-robot (avg)', data.robot.W_avg, '#D97706', { borderWidth: 1.6, dash: [5, 4] })
    ];

    var ctx = document.getElementById('energyIntensityChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yType: 'logarithmic',
            yTitle: 'Watts per unit (log scale)',
            yFormat: 'count'
        },
        {
            title: 'Energy Intensities (frontier vs stock-avg)',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                var label = ctx.dataset.label;
                if (v >= 1000) return label + ': ' + (v / 1000).toFixed(2) + ' kW/unit';
                if (v >= 1)    return label + ': ' + v.toFixed(0) + ' W/unit';
                return label + ': ' + v.toFixed(3) + ' W/unit';
            }
        }
    ));
}
