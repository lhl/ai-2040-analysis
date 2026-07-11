// Chart: Output Decomposition (stacked area, absolute $ values)
// 6-band decomposition matching surplusDecompChart (share version):
//   Human Productive Economy + Human Economy Markup + AI/Robot MC + AI/Robot Markup + AI/Robot Surplus + Gov
// Uses decomp6 fields (lifetime × new production for chain components).
// Includes Y overlay line.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createTotalSurplusChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    // Colors match surplusDecompChart and the broader darker theme palette.
    var chainMcColor   = '#AA0000';  // theme red
    var chainPsColor   = '#AA6600';  // theme physical/brown
    var surplusColor   = '#B8860B';  // darkgoldenrod
    var restCostColor  = '#004080';  // theme cognitive/navy
    var restPsColor    = '#6B8BBF';  // muted cognitive
    var govColor       = '#005000';  // theme green

    // Extract 6 components from decomp6
    var chainMc  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.chain_mc : 0; });
    var chainPs  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.chain_markup : 0; });
    var surplus  = costResults.map(function(r) { return r.decomp6 ? r.decomp6.ai_robot_surplus : 0; });
    var restCost = costResults.map(function(r) { return r.decomp6 ? r.decomp6.rest_costs : 0; });
    var restPs   = costResults.map(function(r) { return r.decomp6 ? r.decomp6.rest_markup : 0; });
    var gov      = costResults.map(function(r) { return r.decomp6 ? r.decomp6.gov : 0; });

    var datasets = [];

    // Stack order: Rest (bottom) → Human Economy Markup → Chain MC → Chain Markup → Surplus → Gov (top)
    // Use cumulative data so each band represents a slice between consecutive lines
    // This avoids the fill overlap/blending issue with Chart.js stacked areas
    var cum1 = restCost.slice();
    var cum2 = cum1.map(function(v, i) { return v + restPs[i]; });
    var cum3 = cum2.map(function(v, i) { return v + chainMc[i]; });
    var cum4 = cum3.map(function(v, i) { return v + chainPs[i]; });
    var cum5 = cum4.map(function(v, i) { return v + surplus[i]; });
    var cum6 = cum5.map(function(v, i) { return v + gov[i]; });

    datasets.push(ds('Human Productive Economy',
        cum1, restCostColor,
        { fill: 'origin', fillColor: restCostColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('Human Economy Markup',
        cum2, restPsColor,
        { fill: '-1', fillColor: restPsColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Production Cost',
        cum3, chainMcColor,
        { fill: '-1', fillColor: chainMcColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Markup',
        cum4, chainPsColor,
        { fill: '-1', fillColor: chainPsColor, borderWidth: 0.5 }
    ));
    datasets.push(ds('AI/Robot Surplus',
        cum5, surplusColor,
        { fill: '-1', fillColor: surplusColor, borderWidth: 0.5 }
    ));

    var hasGov = costResults.some(function(r) { return r.decomp6 && r.decomp6.gov > 0; });
    if (hasGov) {
        datasets.push(ds('Government Revenue',
            cum6, govColor,
            { fill: '-1', fillColor: govColor, borderWidth: 0.5 }
        ));
    }

    // Y line (overlay — own stack so it doesn't stack with anything)
    datasets.push(ds('Total output (Y)',
        costResults.map(function(r) { return r.Y; }),
        T.black, { borderWidth: 2.5, fill: false, stack: 'yLine', order: -2 }
    ));

    var ctx = document.getElementById('totalSurplusChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: false, yTitle: 'Value ($)', yFormat: '$' },
        { legendPos: 'bottom' }
    ));
}
