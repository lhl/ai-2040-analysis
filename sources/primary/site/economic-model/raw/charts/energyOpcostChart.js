// Chart: Energy OpCost by Source ($/MWh delivered, log scale).
// Operating cost = fuel + O&M + decom sinking fund. Jones-driven trajectory.
// Reads anchors + Jones params from side-panel "Energy OpCost" table.

function createEnergyOpcostChart(growthResults) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyCosts === 'undefined') return null;
    var years = growthResults.map(function(r) { return r.year; });

    var datasets = EnergyCosts.SOURCES.map(function(src) {
        var data = EnergyCosts.opcostTrajectory(src, growthResults);
        return ds(EnergyCosts.SOURCE_LABELS[src], data, EnergyCosts.SOURCE_COLORS[src],
            { borderWidth: 2.5, pointRadius: 0 });
    });

    var ctx = document.getElementById('energyOpcostChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yType: 'logarithmic',
            yTitle: 'OpCost ($/MWh, log scale)',
            yFormat: 'count'
        },
        {
            title: 'Energy OpCost by Source',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                return ctx.dataset.label + ': $' + v.toFixed(2) + '/MWh';
            }
        }
    ));
}
