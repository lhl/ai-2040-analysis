// Chart 4: Human labor allocation over time (stacked area)
// mode: 'abs' (worker counts, default) or 'share' (100% stacked share).
function createEllChart(results, years, mode) {
    mode = mode || 'abs';
    var T = CHART_THEME.colors;
    var H_cog = results.map(function(r) { return r.H_cog_allocated || r.Hc || 0; });
    var H_phys = results.map(function(r) { return r.H_phys_allocated || r.Hp || 0; });
    var H_trust = results.map(function(r) { return r.H_trust || 0; });
    var hasTrust = H_trust.some(function(v) { return v > 0; });

    if (mode === 'share') {
        for (var i = 0; i < years.length; i++) {
            var total = H_cog[i] + H_phys[i] + H_trust[i];
            H_cog[i] = total > 0 ? H_cog[i] / total * 100 : 0;
            H_phys[i] = total > 0 ? H_phys[i] / total * 100 : 0;
            H_trust[i] = total > 0 ? H_trust[i] / total * 100 : 0;
        }
    }

    // Cognitive = navy, physical = amber (CC-alpha tints so the bands stay
    // airy), trusted = red hatch; paper borders separate the bands.
    var datasets = [
        ds('Cognitive Workers', H_cog, T.cognitive, { fill: true, fillColor: T.cognitive + 'CC', borderWidth: 1 }),
        ds('Physical Workers', H_phys, T.physical, { fill: true, fillColor: T.physical + 'CC', borderWidth: 1 })
    ];
    if (hasTrust) {
        datasets.push(ds('Trusted Workers', H_trust, T.red, { fill: true, fillColor: CHART_THEME.print.redBars, borderWidth: 1 }));
    }
    var scaleOpts = mode === 'share'
        ? { xStacked: true, yStacked: true, yTitle: 'Share of Workers', yMin: 0, yMax: 100, yFormat: '%' }
        : { xStacked: true, yStacked: true, yTitle: 'Workers', yMin: 0, yFormat: 'count' };
    var ctx = document.getElementById('ellChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years, scaleOpts,
        { title: 'Human labor allocation over time' }
    ));
}
