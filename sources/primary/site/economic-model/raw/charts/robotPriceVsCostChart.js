// Chart: Robot Prices vs. Costs (Lifetime Production Cost Framing)
// Shows lifetime value, purchase price (P_final), production cost (full MC)
// for the Robot supply chain.
// All prices per robot-HE (no conversion needed).
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createRobotPriceVsCostChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var datasets = [
        ds('Lifetime value (qr × life)',
            costResults.map(function(r) { return r.qr * r.lifetime_robot; }),
            T.black, { borderWidth: 2.5 }),
        ds('Purchase price (P_final)',
            costResults.map(function(r) { return r.prices_robot.consumer_price_life; }),
            T.red, { borderWidth: 2 }),
        ds('Production cost (MC)',
            costResults.map(function(r) { return r.prices_robot.competitive_price_life; }),
            '#F97316', { borderWidth: 1.5, dash: [5, 5] })
    ];

    var ctx = document.getElementById('robotPriceVsCostChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Lifetime cost per HE ($)', yFormat: '$', yType: 'logarithmic' },
        { legendPos: 'bottom' }
    ));
}
