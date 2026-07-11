// Chart: Cost of Permits (lifetime cap-and-trade permit price per unit)
// Three lines: per AI human-equivalent, per robot human-equivalent (robots
// are 1:1 HE in the model), and per H100e chip. permit_price_ai is already
// per chip; per AI HE divides by the HE-per-chip ratio (Q_ai / H100e), the
// same conversion aiPriceVsCostChart uses. Prices are zero before
// cap-and-trade starts — mapped to null so the log axis skips those years.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createPermitCostChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    function pos(v) { return v > 0 ? v : null; }

    var aiHE = costResults.map(function(r) {
        var st = r.surplusTax || {};
        if (!st.permit_price_ai || !r.Q_ai || !r.H100e || r.Q_ai <= 0 || r.H100e <= 0) return null;
        return pos(st.permit_price_ai * r.H100e / r.Q_ai);
    });
    var robotHE = costResults.map(function(r) {
        return pos((r.surplusTax || {}).permit_price_robot || 0);
    });
    var perChip = costResults.map(function(r) {
        return pos((r.surplusTax || {}).permit_price_ai || 0);
    });

    // AI = navy (per-HE solid, per-chip dashed), robot = red.
    var T = CHART_THEME.colors;
    var datasets = [
        ds('AI permit per HE', aiHE, T.cognitive, { borderWidth: 2.5, spanGaps: true }),
        ds('Robot permit per HE', robotHE, T.red, { borderWidth: 2.5, spanGaps: true }),
        ds('AI permit per H100e chip', perChip, T.cognitive, { borderWidth: 1.5, dash: [5, 4], spanGaps: true })
    ];

    var ctx = document.getElementById('permitCostChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Lifetime permit price ($)', yFormat: '$', yType: 'logarithmic' },
        { legendPos: 'bottom' }
    ));
}
