// Chart 6: Capital returns
// Uses makeChartConfig (same helper as all other charts) so the axis spacing and
// container-fill behaviour (maintainAspectRatio: false) match the rest of the grid.
function createInterestChart(results, years) {
    var T = CHART_THEME.colors;
    var delta_K = parseFloat(document.getElementById('delta_K').value) || 0.05;
    var datasets = [
        ds('Gross return (r = MPK)', results.map(function(r) {
            return (r.r || 0) * 100;
        }), '#D97706'),
        ds('Net return (r − δ)', results.map(function(r) {
            return ((r.r || 0) - delta_K) * 100;
        }), T.cognitive),
        ds('Savings rate (%)', results.map(function(r) {
            return (r.savings_rate_eff || 0.20) * 100;
        }), T.red, { dash: [6, 3], borderWidth: 2 })
    ];

    var ctx = document.getElementById('interestChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yType: 'logarithmic', yTitle: 'Return Rate (%)', yFormat: '%' },
        { title: 'Returns to Capital', legendPos: 'bottom' }
    ));
}
