// Chart: Output Decomposition (stacked area, % of output)
// 6-band decomposition split by AI/Robot chain vs Human Productive Economy:
//
//   Y = Chain MC + Chain Markup + AI/Robot Surplus + Rest Costs + Human Economy Markup + Gov
//
// All components are net-of-tax (taxes attributed to Gov).
// Government revenue sits on top and can push total above 100% (lifetime permit pricing).
// A horizontal 100% reference line marks total real output.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createSurplusDecompChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    // Colors: match the broader darker theme palette (see CHART_THEME.colors).
    var chainMcColor   = '#AA0000';   // theme red — AI/Robot production cost
    var chainPsColor   = '#AA6600';   // theme physical/brown — AI/Robot markup
    var surplusColor   = '#B8860B';   // darkgoldenrod — AI/Robot surplus (value above price)
    var restCostColor  = '#004080';   // theme cognitive/navy — human productive economy factor costs
    var restPsColor    = '#6B8BBF';   // muted cognitive — human productive economy markup
    var govColor       = '#005000';   // theme green — government revenue

    var totals = costResults.map(function(r) { return Math.max(r.Y, 1); });

    function pct(vals) {
        return vals.map(function(v, i) { return (v / totals[i]) * 100; });
    }

    // Extract 6 components from decomp6
    var chainMc  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.chain_mc : 0; });
    var chainPs  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.chain_markup : 0; });
    var surplus  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.ai_robot_surplus : 0; });
    var restCost = costResults.map(function(r) { return r.decomp6 ? r.decomp6.rest_costs : 0; });
    var restPs   = costResults.map(function(r) { return r.decomp6 ? r.decomp6.rest_markup : 0; });
    var gov      = costResults.map(function(r) { return r.decomp6 ? r.decomp6.gov : 0; });

    var datasets = [];

    // Stack order: Rest costs (bottom, largest early) → Rest markup → Chain MC → Chain markup → Surplus → Gov (top)
    // All fills fully opaque to prevent color bleeding in stacked areas
    datasets.push(ds('Human Productive Economy',
        pct(restCost), restCostColor,
        { fill: true, fillColor: restCostColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('Human Economy Markup',
        pct(restPs), restPsColor,
        { fill: true, fillColor: restPsColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Production Cost',
        pct(chainMc), chainMcColor,
        { fill: true, fillColor: chainMcColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Markup',
        pct(chainPs), chainPsColor,
        { fill: true, fillColor: chainPsColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Surplus',
        pct(surplus), surplusColor,
        { fill: true, fillColor: surplusColor, borderWidth: 0.5 }
    ));

    var hasGov = costResults.some(function(r) { return r.decomp6 && r.decomp6.gov > 0; });
    if (hasGov) {
        datasets.push(ds('Government Revenue',
            pct(gov), govColor,
            { fill: true, fillColor: govColor, borderWidth: 0.5 }
        ));
    }

    // Compute max for y-axis. Stack can legitimately exceed 100% of Y when cap-and-trade
    // permit revenue (priced off lifetime surplus) dominates in a fast-growth year,
    // but in endog / no-cap-trade modes the stack stays ≤ 100% and the axis does too.
    var maxPct = 100;
    costResults.forEach(function(r, i) {
        var total = chainMc[i] + chainPs[i] + surplus[i] + restCost[i] + restPs[i] + gov[i];
        var p = (total / totals[i]) * 100;
        if (p > maxPct) maxPct = p;
    });
    var yMax = Math.ceil(maxPct / 10) * 10;
    if (yMax < 100) yMax = 100;

    var ctx = document.getElementById('surplusDecompChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: 'Share of Output', yMin: 0, yMax: yMax, yFormat: '%' },
        { legendPos: 'bottom' }
    ));
}
