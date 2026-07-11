// Chart: Effective Factor Inputs (L_cog, L_phys, L_eff, K_total — log scale)
function createLaborProductivityChart(results, years) {
    var T = CHART_THEME.colors;
    var datasets = [
        ds('L_eff (effective labor)', results.map(function(r) { return r.L_eff; }), T.black, { borderWidth: 3 }),
        ds('L_cog (cognitive)', results.map(function(r) { return r.L_cog; }), T.cognitive, { borderWidth: 1.75, dash: [6, 3] }),
        ds('L_phys (physical)', results.map(function(r) { return r.L_phys; }), T.physical),
        ds('K (total capital)', results.map(function(r) { return r.K; }), T.red, { dash: [6, 3] })
    ];
    var ctx = document.getElementById('laborProductivityChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yType: 'logarithmic', yTitle: 'Effective Input', yFormat: 'count' },
        { title: 'Effective factor inputs' }
    ));
}
