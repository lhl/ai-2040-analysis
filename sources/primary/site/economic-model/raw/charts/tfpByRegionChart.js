// Chart: TFP by Region (line chart, absolute A values)
function createTfpByRegionChart(gwpBreakdown, years) {
    var T = CHART_THEME.colors;

    var usTfp = gwpBreakdown.us.map(function(r) { return r.A_tfp || 0; });
    var cnTfp = gwpBreakdown.china.map(function(r) { return r.A_tfp || 0; });
    var rowTfp = gwpBreakdown.row.map(function(r) { return r.A_tfp || 0; });

    var datasets = [
        ds('US', usTfp, T.cognitive, { borderWidth: 2.5 }),
        ds('China', cnTfp, T.red, { borderWidth: 2.5 }),
        ds('Rest of World', rowTfp, T.cognitive, { borderWidth: 2, dash: [6, 3] })
    ];

    var ctx = document.getElementById('tfpByRegionChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'TFP (A)', yMin: 0 },
        { title: 'TFP by Region', legendPos: 'bottom' }
    ));
}
