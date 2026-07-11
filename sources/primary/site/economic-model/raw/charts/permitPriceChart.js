// Chart: Government Revenue (surplus tax)
// Line chart showing tax revenue and effective tax rate when surplus tax is active.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createPermitPriceChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var datasets = [
        ds('Government revenue',
            costResults.map(function(r) { return r.surplusTax.total_revenue || 0; }),
            T.cognitive, { borderWidth: 2.5 }),
        ds('Total surplus (pre-tax)',
            costResults.map(function(r) {
                return (r.total_PS || 0) + (r.pure_CS || 0);
            }),
            T.gray, { borderWidth: 1.5, dash: [6, 3] }),
        ds('AI/Robot surplus (net)',
            costResults.map(function(r) { return r.total_CS || 0; }),
            '#06B6D4', { borderWidth: 2 })
    ];

    var ctx = document.getElementById('permitPriceChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Value', yFormat: '$', yType: 'logarithmic' },
        { legendPos: 'bottom' }
    ));
}
