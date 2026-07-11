// Chart 5: Productive capital allocation shares (stacked area)
function createCapitalChart(results, years) {
    var T = CHART_THEME.colors;
    // Two-tone print fills: traditional = solid ink, compute = solid red,
    // robots = red hatch; paper borders knock the bands apart.
    var datasets = [
        ds('Traditional', results.map(function(r) { return r.share_KY * 100; }), '#fffff8', { fill: true, fillColor: T.cognitive, borderWidth: 1 }),
        ds('Compute', results.map(function(r) { return r.share_KC * 100; }), '#fffff8', { fill: true, fillColor: T.physical, borderWidth: 1 }),
        ds('Robots', results.map(function(r) { return r.share_KR * 100; }), '#fffff8', { fill: true, fillColor: CHART_THEME.print.redBars, borderWidth: 1 })
    ];
    var ctx = document.getElementById('capitalChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: 'Share of Capital', yMin: 0, yMax: 100, yFormat: '%' },
        { title: 'Productive capital allocation shares over time', legendPos: 'bottom' }
    ));
}
