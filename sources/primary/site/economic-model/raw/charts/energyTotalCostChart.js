// Chart: Average Market Price + per-source LCOE.
// Shows the lifetime cost of energy ($/MWh delivered) by source — capex
// amortized over plant life + opcost + externality. Plus a thick black
// "average market price" line = stock-weighted LCOE across the operating
// fleet (set externally by the mix model).
//
// LCOE(t, src) = CapEx(t,src) × CRF × 114.16 + OpCost(t,src) + externality(t,src)
//
// Solar split into siting variants (cropland, desert, ocean) for externality
// comparison. Default-visible: fossil, nuclear, all 3 solar variants.
//
// File name (energyTotalCostChart.js) and canvas id retained for less-
// invasive refactor — we no longer call this "total cost" but kept ids.
// Depends on: makeChartConfig, ds, EnergyCosts, EnergyHelpers,
//             computeEnergyMixStocks (for market price).

function createEnergyTotalCostChart(growthResults) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyCosts === 'undefined') return null;
    var years = growthResults.map(function(r) { return r.year; });

    var datasets = [];

    EnergyCosts.SOURCES_EXT.forEach(function(src) {
        var color  = EnergyCosts.SOURCE_COLORS[src];
        var label  = EnergyCosts.SOURCE_LABELS[src];
        var hidden = EnergyCosts.DEFAULT_VISIBLE_EXT.indexOf(src) === -1;
        var lcoeSeries = EnergyCosts.lcoeTrajectory(src, growthResults);
        datasets.push(ds(label, lcoeSeries, color, {
            borderWidth: 2.0, pointRadius: 0, hidden: hidden
        }));
    });

    // Average market price (stock-weighted avg LCOE from mix model).
    if (typeof EnergyHelpers !== 'undefined' && typeof computeEnergyMixStocks === 'function') {
        var data = EnergyHelpers.computeAll(growthResults, null, years);
        if (data && data.total_TW) {
            var mix = computeEnergyMixStocks(growthResults, null, data.total_TW, years);
            if (mix && mix.marketPrice) {
                datasets.push(ds('Avg market price', mix.marketPrice, '#111827', {
                    borderWidth: 3.0, pointRadius: 0,
                    // Dashed so the heavy black line is visually distinguishable
                    // from the (also dark) fossil LCOE line which it tracks closely.
                    dash: [6, 4]
                }));
            }
        }
    }

    var ctx = document.getElementById('energyTotalCostChart').getContext('2d');
    var cfg = makeChartConfig(datasets, years,
        {
            yType: 'linear',
            yTitle: '$/MWh delivered',
            yFormat: 'count',
            yMin: 0
        },
        {
            title: 'Lifetime Cost of Energy by Source',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                return ctx.dataset.label + ': $' + v.toFixed(1) + '/MWh';
            }
        }
    );

    // Inline plugin: draw a dotted vertical line at the carbon-cap enactment
    // year (2035) with a small "Carbon Cap" label at the top.
    cfg.plugins = (cfg.plugins || []).concat([{
        id: 'carbonCapMarker',
        afterDatasetsDraw: function(chart) {
            var xScale = chart.scales.x;
            var area = chart.chartArea;
            if (!xScale || !area) return;
            // Year axis is category-based with year strings, so use the index.
            var labels = chart.data && chart.data.labels;
            if (!labels) return;
            var idx = labels.indexOf(2035);
            if (idx < 0) idx = labels.indexOf('2035');
            if (idx < 0) return;
            var px = xScale.getPixelForValue(idx);
            var c = chart.ctx;
            c.save();
            c.strokeStyle = '#6b7280';
            c.lineWidth = 1.2;
            c.setLineDash([3, 3]);
            c.beginPath();
            c.moveTo(px, area.top);
            c.lineTo(px, area.bottom);
            c.stroke();
            c.setLineDash([]);
            c.fillStyle = '#6b7280';
            c.font = '10px ' + (CHART_THEME.fonts.family || '"Courier New", monospace');
            c.textAlign = 'left';
            c.textBaseline = 'top';
            c.fillText('Carbon Cap', px + 4, area.top + 2);
            c.restore();
        }
    }]);

    return new Chart(ctx, cfg);
}
