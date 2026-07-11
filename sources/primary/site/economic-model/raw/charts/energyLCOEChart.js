// Chart: Energy CapEx by Source ($/W-delivered, log scale).
// Wright's-law / Jones-driven trajectory per source. Reads anchors + Jones
// params from side-panel "Energy CapEx" table.
//
// Note: file name (energyLCOEChart.js) kept for less-invasive refactor —
// we no longer use LCOE as a primary input. Canvas id `energyLCOEChart`
// is also kept for the same reason.

function createEnergyLCOEChart(growthResults) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyCosts === 'undefined') return null;
    var years = growthResults.map(function(r) { return r.year; });

    var datasets = EnergyCosts.SOURCES.map(function(src) {
        var data = EnergyCosts.capexTrajectory(src, growthResults);
        return ds(EnergyCosts.SOURCE_LABELS[src], data, EnergyCosts.SOURCE_COLORS[src],
            { borderWidth: 2.5, pointRadius: 0 });
    });

    var ctx = document.getElementById('energyLCOEChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yType: 'logarithmic',
            yTitle: 'CapEx ($/W-delivered, log scale)',
            yFormat: 'count'
        },
        {
            title: 'Energy CapEx by Source',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                return ctx.dataset.label + ': $' + v.toFixed(2) + '/W';
            }
        }
    ));
}
