// Chart: Permit Revenue / GDP
// Shows annual cap-and-trade permit revenue as a multiple of annual GDP.
// Truncated to start at 2032 — earlier years' permit volumes are negligible.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

var DEBT_TO_GDP_START_YEAR = 2032;

function createDebtToGdpChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var idxStart = 0;
    for (var i = 0; i < years.length; i++) {
        if (years[i] >= DEBT_TO_GDP_START_YEAR) { idxStart = i; break; }
    }
    var fYears = years.slice(idxStart);
    var fResults = costResults.slice(idxStart);

    var datasets = [
        ds('Permit Revenue / GDP', fResults.map(function(r) {
            return r.surplusTax ? r.surplusTax.permit_revenue_to_gdp : 0;
        }), '#D97706', { borderWidth: 2.5 }),

        // Reference line at 1.0× (revenue = GDP)
        ds('Revenue = GDP', fResults.map(function() {
            return 1.0;
        }), T.black, { borderWidth: 1.5, dash: [4, 4] })
    ];

    var ctx = document.getElementById('debtToGdpChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, fYears,
        { yTitle: 'Permit Revenue / GDP (×)', yFormat: '', yType: 'linear' },
        { legendPos: 'bottom' }
    ));
}
