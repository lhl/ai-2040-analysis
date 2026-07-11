// Chart: Markup Evolution
// Line chart showing how total compounded markups evolve over time.
// Reference line at μ=1 (perfect competition).
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createMarkupEvolutionChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var datasets = [
        ds('AI total markup', costResults.map(function(r) { return r.prices_ai.total_markup; }),
            T.red, { borderWidth: 2.5 }),
        ds('Robot total markup', costResults.map(function(r) { return r.prices_robot.total_markup; }),
            T.cognitive, { borderWidth: 2.5 }),
        ds('Economy markup', costResults.map(function(r) {
            return r.mu_economy || 1;
        }), '#6B7280', { borderWidth: 2, dash: [6, 3] }),
        // Perfect competition
        ds('Perfect competition', years.map(function() { return 1.0; }),
            T.gray, { borderWidth: 1, dash: [3, 3] })
    ];

    var ctx = document.getElementById('markupEvolutionChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Total markup (\u00d7)', yType: 'logarithmic',
          yTickCallback: function(v) { return v.toFixed(1) + '\u00d7'; } },
        { legendPos: 'bottom' }
    ));
}
