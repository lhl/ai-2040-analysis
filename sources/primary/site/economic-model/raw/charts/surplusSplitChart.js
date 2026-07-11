// Chart: AI/Robot Production Cost vs Market Cost vs Total Output (Y)
// Only AI/Robot are shown (not capital / labor / rest-of-economy) because the model
// doesn't track a value or surplus for capital — putting non-AI factor costs next
// to modelled AI/Robot costs would be apples-to-oranges. The three lines are:
//   1. Combined AI/Robot production cost = MC × new units, summed across AI + Robot
//      (the actual $ spent producing new AI chips + new robots this year)
//   2. Combined AI/Robot market cost = (MC × markup) × new units — production cost
//      plus producer-surplus markup
//   3. Total output (Y) for reference
//
// In endog mode the production cost line reads from the growth loop's
// _endog_invest_ai / _endog_invest_robot, so it's consistent with the % Investment
// Allocation chart and the Implied AI/Robot Investment charts. The market cost uses
// the same quantities × (consumer_price_life / mc_total_life) to include the markup.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createSurplusSplitChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    // Combined production cost (AI + Robot). Reads from cost-model fields
    // invest_ai_production / invest_robot_production, which in endog mode are
    // already overwritten with the growth loop's actual _endog_invest values.
    var prod_vals = costResults.map(function(r) {
        return (r.invest_ai_production || 0) + (r.invest_robot_production || 0);
    });

    // Combined market cost (production × markup).
    var market_vals = costResults.map(function(r) {
        return (r.invest_ai_market || 0) + (r.invest_robot_market || 0);
    });

    // Total Output
    var y_vals = costResults.map(function(r) { return r.Y; });

    var datasets = [
        ds('Combined AI/Robot production cost',
            prod_vals, '#3B82F6', { borderWidth: 2.5 }),
        ds('Combined AI/Robot market cost',
            market_vals, '#F97316', { borderWidth: 2.5 }),
        ds('Total output (Y)',
            y_vals, T.black, { borderWidth: 2.5 })
    ];

    var ctx = document.getElementById('surplusSplitChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Value ($)', yFormat: '$', yType: 'logarithmic' },
        { legendPos: 'bottom' }
    ));
}
