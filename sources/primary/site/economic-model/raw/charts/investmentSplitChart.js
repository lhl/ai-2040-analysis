// Chart: AI/Robot Investment as % of GDP
//
// Stacked areas (background): Capital (K), AI, Robots — share of GDP each,
// summing to total investment % of GDP.
//
// Line overlays:
//   simple   — single line: AI/Robot investment / GDP. Default.
//   detailed — three lines:
//                Total investment / GDP                (= top of stack)
//                AI/Robot investment / GDP             (just K_C + K_R flow)
//                AI/Robot investment cap / GDP         (max share absorbable
//                                                       by AI+Robots, from
//                                                       avg automation frontier)
//
// All derived from endogenous-mode diagnostics on each growthResults row:
//   _endog_total_invest      — total investment $ this year
//   _endog_ai_share          — share of total going to AI hardware
//   _endog_robot_share       — share of total going to robot hardware
//   _endog_K_share           — share of total going to general capital
//   _endog_reinvest_cap      — max fraction of total investment that AI+Robots
//                              can absorb (= avg automation frontier).
//
// Only available in Endogenous Quantities mode.

function createInvestmentSplitChart(growthResults, years, mode) {
    mode = mode || 'simple';
    if (!growthResults || growthResults.length === 0) return null;
    var hasEndog = growthResults.some(function(r) {
        return r._endog_ai_share != null || r._endog_K_share != null;
    });
    if (!hasEndog) return null;

    // Denominator: _endog_total_invest is spent DURING year i, while Y is the
    // point-in-time level at year i. Pair the flow with the output DURING the
    // [i, i+1] window — gdpDuringYear (log-mean of the Y endpoints, theme.js);
    // the last row falls back to its own level (no i+1).
    var yDuring = growthResults.map(function(r, i) {
        var next = growthResults[i + 1];
        return gdpDuringYear(r.Y_predicted || r.Y, next ? (next.Y_predicted || next.Y) : null);
    });

    function pctOfGdp(i, share) {
        var Y = yDuring[i];
        var inv = growthResults[i]._endog_total_invest;
        if (Y == null || Y <= 0 || inv == null || share == null) return null;
        return (inv * share / Y) * 100;
    }

    // Stacked components (% of GDP each).
    var kOfGdp     = growthResults.map(function(r, i) { return pctOfGdp(i, r._endog_K_share); });
    var aiOfGdp    = growthResults.map(function(r, i) { return pctOfGdp(i, r._endog_ai_share); });
    var robotOfGdp = growthResults.map(function(r, i) { return pctOfGdp(i, r._endog_robot_share); });

    // Total investment / GDP (line at top of stack).
    var totalOfGdp = growthResults.map(function(r, i) { return pctOfGdp(i, 1); });

    // AI/Robot investment / GDP (line — sum of AI + Robot stacks).
    var aibotOfGdp = growthResults.map(function(r, i) {
        if (r._endog_ai_share == null || r._endog_robot_share == null) return null;
        return pctOfGdp(i, r._endog_ai_share + r._endog_robot_share);
    });

    // AI/Robot investment cap / GDP (line — max absorbable by AI+Robots).
    var aibotCapOfGdp = growthResults.map(function(r, i) { return pctOfGdp(i, r._endog_reinvest_cap); });

    // Stacked-area datasets — share the 'invest' stack group.
    // Line overlays — each in its own stack group so they don't add to the
    // stacks (Chart.js stacks within a group, lines stand alone in theirs).
    // Stack order (bottom → top): AI, Robots, Capital.
    var datasets = [
        ds('AI',          aiOfGdp, '#8B5CF6',
            { fill: true, fillColor: '#8B5CF6' + 'CC', borderWidth: 0.8, stack: 'invest' }),
        ds('Robots',      robotOfGdp, '#D97706',
            { fill: true, fillColor: '#D97706' + 'CC', borderWidth: 0.8, stack: 'invest' }),
        ds('Capital (K)', kOfGdp, '#9CA3AF',
            { fill: true, fillColor: '#9CA3AF' + 'CC', borderWidth: 0.8, stack: 'invest' })
    ];

    if (mode === 'detailed') {
        datasets.push(ds('Total investment',        totalOfGdp,    '#000000',
            { borderWidth: 2.0, fill: false, stack: 'lineTotal',  order: -3 }));
        datasets.push(ds('AI/Robot investment',     aibotOfGdp,    '#4338CA',
            { borderWidth: 2.5, fill: false, stack: 'lineAibot',  order: -2 }));
        datasets.push(ds('AI/Robot investment cap', aibotCapOfGdp, '#111827',
            { borderWidth: 1.8, dash: [4, 3], fill: false, stack: 'lineCap', order: -1 }));
    } else {
        datasets.push(ds('AI/Robot investment',     aibotOfGdp,    '#4338CA',
            { borderWidth: 2.5, fill: false, stack: 'lineAibot',  order: -1 }));
    }

    var ctx = document.getElementById('investmentSplitChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: '% of GDP', yMin: 0,
          yTickCallback: function(v) { return v.toFixed(1) + '%'; }
        },
        { legendPos: 'bottom' }
    ));
}
