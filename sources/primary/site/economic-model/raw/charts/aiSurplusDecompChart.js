// Chart: AI Supply Chain Decomposition (stacked area, % of AI value)
// Breaks down AI sector value (qc × Q_ai) into:
//   Resources, VA per layer (labor+capital), Rent per layer, AI Surplus
//
// Full MC model: Resources + VA(L+K) at each layer + Rent at each layer + Surplus
// Layer order: [Mfg=0, Design=1]
//
// productionOnly: if true, excludes surplus and normalizes to P_final × Q (consumer spend)
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createAiSurplusDecompChart(costResults, years, productionOnly) {
    if (!costResults || costResults.length === 0) return null;

    // Two-tone print fills: costs = red family (hatch, solid), profits = ink
    // family (hatch, solid), resources = muted amber, surplus = red waffle.
    var resourcesColor = '#b46b00';
    var costFills      = [CHART_THEME.print.redBars, '#8b0000'];    // Mfg, Design VA
    var profitFills    = [CHART_THEME.print.inkBars, '#111111'];    // Mfg, Design rent
    var csFill         = CHART_THEME.print.redCross;                // consumer surplus

    var totals = costResults.map(function(r) {
        if (productionOnly) {
            // Normalize to consumer spend (P_final × H100e)
            return Math.max(r.prices_ai.consumer_price * r.H100e, 1e-10);
        }
        return Math.max(r.surplus_ai.totalValue, 1e-10);
    });

    function pct(vals) {
        return vals.map(function(v, i) { return (v / totals[i]) * 100; });
    }

    var datasets = [];
    var layerNames = COST_SIDE_DEFAULTS.ai_layer_names;

    // 1. Resources (materials only — datacenter electricity is in main model K)
    datasets.push(ds('Resources',
        pct(costResults.map(function(r) { return r.mc_ai.mc_resources * r.H100e; })),
        '#fffff8', { fill: true, fillColor: resourcesColor, borderWidth: 1 }
    ));

    // 2. VA per layer (labor + capital cost)
    for (var v = 0; v < 2; v++) {
        (function(idx) {
            datasets.push(ds('Cost: ' + layerNames[idx],
                pct(costResults.map(function(r) { return r.mc_ai.va[idx] * r.H100e; })),
                '#fffff8', { fill: true, fillColor: costFills[idx], borderWidth: 0.5 }
            ));
        })(v);
    }

    // 3. Rent per layer (P_l - C_l)
    for (var p = 0; p < 2; p++) {
        (function(idx) {
            datasets.push(ds('Profit: ' + layerNames[idx],
                pct(costResults.map(function(r) { return r.surplus_ai.PS_by_layer[idx] || 0; })),
                '#fffff8', { fill: true, fillColor: profitFills[idx], borderWidth: 0.5 }
            ));
        })(p);
    }

    // 4. AI Surplus (only in full mode)
    if (!productionOnly) {
        datasets.push(ds('AI Surplus',
            pct(costResults.map(function(r) { return r.surplus_ai.CS; })),
            '#fffff8', { fill: true, fillColor: csFill, borderWidth: 1 }
        ));
    }

    var yTitle = productionOnly ? 'Share of Purchase Price' : 'Share of AI Value';

    var ctx = document.getElementById('aiSurplusDecompChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: yTitle, yMin: 0, yMax: 100, yFormat: '%' },
        { legendPos: 'bottom' }
    ));
}
