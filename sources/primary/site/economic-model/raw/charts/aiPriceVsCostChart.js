// Chart: AI Prices vs. Costs (Lifetime Production Cost Framing)
// Supports two modes via global aiCostMode:
//   'h100e': values per H100e chip
//   'he':    values per human-equivalent (default, = per-H100e × H100e/Q_ai)
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)
//             aiCostMode (from mcEvolutionChart.js)

function createAiPriceVsCostChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;
    var isHE = (typeof aiCostMode !== 'undefined' && aiCostMode === 'he');

    // Convert per-H100e to per-HE: multiply by (H100e / Q_ai)
    function aiPerHE(r, perUnit) {
        if (!r.Q_ai || !r.H100e || r.Q_ai <= 0 || r.H100e <= 0) return null;
        return perUnit * r.H100e / r.Q_ai;
    }

    var valLabel, priceLabel, mcLabel, yTitle;
    var valData, priceData, mcData;

    if (isHE) {
        valLabel = 'Lifetime value (qc × life)';
        priceLabel = 'Purchase price (P_final)';
        mcLabel = 'Production cost (MC)';
        yTitle = 'Lifetime cost per HE ($)';
        valData = costResults.map(function(r) { return r.qc * r.lifetime_ai; });
        priceData = costResults.map(function(r) { return aiPerHE(r, r.prices_ai.consumer_price_life); });
        mcData = costResults.map(function(r) { return aiPerHE(r, r.prices_ai.competitive_price_life); });
    } else {
        valLabel = 'Lifetime value per H100e';
        priceLabel = 'Purchase price per H100e';
        mcLabel = 'Production cost per H100e (MC)';
        yTitle = 'Lifetime cost per H100e ($)';
        // Value per H100e = qc × (Q_ai / H100e) × lifetime
        // Uses actual Q_ai/H100e ratio which accounts for inference %
        // (not equivs_per_h100e, which ignores training compute overhead)
        valData = costResults.map(function(r) {
            if (!r.Q_ai || !r.H100e || r.H100e <= 0) return null;
            return r.qc * (r.Q_ai / r.H100e) * r.lifetime_ai;
        });
        priceData = costResults.map(function(r) { return r.prices_ai.consumer_price_life; });
        mcData = costResults.map(function(r) { return r.prices_ai.competitive_price_life; });
    }

    var datasets = [
        ds(valLabel, valData, T.black, { borderWidth: 2.5 }),
        ds(priceLabel, priceData, T.red, { borderWidth: 2 }),
        ds(mcLabel, mcData, '#F97316', { borderWidth: 1.5, dash: [5, 5] })
    ];

    var ctx = document.getElementById('aiPriceVsCostChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: yTitle, yFormat: '$', yType: 'logarithmic' },
        { legendPos: 'bottom' }
    ));
}
