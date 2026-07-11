// Chart: Input Factors (log scale) — Human WAP, AI Cognitive, Robot Physical
// (Total Capital removed per request — human-equivalent labor populations only.)
function createInputFactorsChart(results, years) {
    var T = CHART_THEME.colors;
    var datasets = [];

    datasets.push(ds('Human Working Age Population', results.map(function(r) {
        return r.WorkingAgePop || r.H_cog || 0;
    }), '#333', { lineWidth: 2.5 }));

    datasets.push(ds('Human Equiv. AI Cognitive Workforce', results.map(function(r) {
        return r.AI_cog || 0;
    }), T.cognitive, { lineWidth: 2.5 }));

    datasets.push(ds('Human Equiv. Robotic Physical Workforce', results.map(function(r) {
        return r.R_phys || 0;
    }), T.red, { lineWidth: 2.5 }));

    var ctx = document.getElementById('inputFactorsChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yType: 'logarithmic', yTitle: 'Workers (human-equiv)', yFormat: 'count' },
        { title: 'Input Factors', legendPos: 'bottom' }
    ));
}
