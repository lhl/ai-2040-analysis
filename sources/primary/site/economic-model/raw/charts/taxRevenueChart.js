// Chart: Government Revenue by Source
// Log-scale line chart showing:
//   - Cap-and-trade / permit revenue
//   - Conventional taxes (corporate, income, sales)
//   - Total (all revenue)
//   - Total real output Y as reference line
//
// REGIONAL VIEW: costResults are the WORLD cost-side run (the cost side runs
// once on world stocks — see getWorldCostRun in assets/app.js). This chart
// shows the SELECTED region's government revenue:
//   * permit revenue = the region's treaty share of the world permit revenue
//     (regionCtx.permitShare — PERMIT_REVENUE_SPLIT: US 35% / China 20% /
//     RoW 45% / World 100%);
//   * conventional taxes (corporate/income/sales) = the world rows scaled by
//     the region's share of world output that year (there is a single
//     world-level tax computation now — no per-region cost-side runs or
//     regional tax rates);
//   * Total Output = the region's own output;
//   * Total Revenue = the sum of the regional rows above.
// Without regionCtx (or in World view) the world rows are shown unscaled.
//
// Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)

function createTaxRevenueChart(costResults, years, regionCtx) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var permitShare = (regionCtx && regionCtx.permitShare != null) ? regionCtx.permitShare : 1.0;
    var regionYByYear = (regionCtx && regionCtx.regionYByYear) || null;

    // Region's own output for year index i (falls back to world Y when no ctx).
    function regionY(i) {
        var r = costResults[i];
        var worldY = (r && r.Y) || 0;
        if (!regionYByYear || !r || r.year == null) return worldY;
        var ry = regionYByYear[r.year];
        return (ry != null && isFinite(ry)) ? ry : worldY;
    }
    // Region's share of world output for year index i (scales conventional taxes).
    function yShare(i) {
        var r = costResults[i];
        var worldY = (r && r.Y) || 0;
        if (!regionYByYear || worldY <= 0) return 1.0;
        var s = regionY(i) / worldY;
        return isFinite(s) ? s : 1.0;
    }

    var permitRev = costResults.map(function(r, i) {
        return (r.surplusTax ? r.surplusTax.cap_trade_revenue : 0) * permitShare;
    });
    var corpTax = costResults.map(function(r, i) {
        return (r.surplusTax ? r.surplusTax.conventional_ps_tax : 0) * yShare(i);
    });
    var incomeTax = costResults.map(function(r, i) {
        return (r.surplusTax ? r.surplusTax.labor_tax : 0) * yShare(i);
    });
    var salesTax = costResults.map(function(r, i) {
        return (r.surplusTax ? r.surplusTax.gst_revenue : 0) * yShare(i);
    });
    var totalRev = permitRev.map(function(v, i) {
        return v + corpTax[i] + incomeTax[i] + salesTax[i];
    });

    var datasets = [
        // Real output reference — long-dashed ink so the solid ink stays with
        // Corporate Tax (dotted = Total Revenue, long dash = Total Output)
        ds('Total Output', costResults.map(function(r, i) {
            return regionY(i);
        }), T.black, { borderWidth: 1.75, dash: [8, 4] }),

        // Cap-and-trade / permit revenue (region's treaty share of world revenue)
        ds('Cap-and-Trade Permit Revenue', permitRev, '#D97706', { borderWidth: 2.5 }),

        // Conventional taxes
        ds('Corporate Tax', corpTax, T.cognitive, { borderWidth: 2 }),
        ds('Income Tax', incomeTax, T.red, { borderWidth: 2 }),
        ds('Sales Tax', salesTax, T.purple, { borderWidth: 2 }),

        // Total revenue (all sources) — thin black, lightly dotted for visibility
        ds('Total Revenue', totalRev, T.black, { borderWidth: 1, dash: [2, 3] })
    ];

    var ctx = document.getElementById('taxRevenueChart').getContext('2d');
    // Custom tick formatter: spell out 1e15/5e15/1e16 as $1,000T/$5,000T/$10,000T
    // instead of the default scientific notation, so the top of the axis is readable.
    var taxTickFmt = function(v) {
        if (v == null || !isFinite(v)) return '';
        if (v >= 1e15) {
            return '$' + Math.round(v / 1e12).toLocaleString() + 'T';
        }
        return formatTickValue(v, '$', '');
    };
    var cfg = makeChartConfig(datasets, years,
        { xTitle: 'Fiscal Calendar Year',
          yTitle: 'Government revenue (2025 $)', yType: 'logarithmic', yMin: 1e9, yMax: 1e16,
          yTickCallback: taxTickFmt },
        {
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label;
                return ctx.dataset.label + ': ' + formatTickValue(v, '$', '');
            }
        }
    );
    // Force specific ticks on the log scale so the top of the axis shows
    // $1,000T, $5,000T, $10,000T (1e15, 5e15, 1e16) in addition to the
    // usual powers-of-10 ticks below.
    cfg.options.scales.y.afterBuildTicks = function(scale) {
        scale.ticks = [
            { value: 1e9 },
            { value: 1e10 },
            { value: 1e11 },
            { value: 1e12 },
            { value: 1e13 },
            { value: 1e14 },
            { value: 1e15 },
            { value: 5e15 },
            { value: 1e16 }
        ];
    };
    return new Chart(ctx, cfg);
}
