// Chart: Output Overview — comparison of both presets on the same axes.
//
// Builds two charts:
//   1. Real Output (Y) — Plan A and Default World on one log-Y axis.
//   2. Doubling Time of Y — same, with formatted human-readable y-ticks.
//
// Plan A always runs the full 16 years (2025–2040). Default World may truncate
// at its singularity cutoff; we pad its data with nulls and use spanGaps:false
// so the line just stops cleanly at the cutoff year.
//
// Depends on: CHART_THEME, makeChartConfig, ds (from theme.js)

function createOutputOverviewCharts(planAResults, defaultResults, fullYears) {
    var T = CHART_THEME.colors;
    var LN2 = Math.log(2);

    function getY(r) { return r ? (r.Y_predicted || r.Y || 0) : 0; }

    // Pad a results array to fullYears length AND index to its own first-year value
    // (so each preset's 2025 = 1×). Missing years → null.
    function alignY(results) {
        var out = new Array(fullYears.length).fill(null);
        results.forEach(function(r) {
            var idx = fullYears.indexOf(r.year);
            if (idx >= 0) {
                var y = getY(r);
                out[idx] = y > 0 ? y : null;
            }
        });
        // Index to first non-null positive value
        var base = null;
        for (var i = 0; i < out.length; i++) {
            if (out[i] != null && out[i] > 0) { base = out[i]; break; }
        }
        if (base) {
            for (var j = 0; j < out.length; j++) {
                if (out[j] != null) out[j] = out[j] / base;
            }
        }
        return out;
    }

    // Forward-difference doubling time aligned to fullYears: the value at
    // year t covers growth DURING year t, T_d(t) = ln(2) / ln(Y_{t+1} / Y_t).
    // Y is a point-in-time (Jan-1) output rate, so the 2025→2026 step is
    // 2025's growth (same convention as doublingTimeChart.js). The last
    // simulated year has no next year → null.
    function computeDT(results) {
        var dt = new Array(fullYears.length).fill(null);
        for (var i = 0; i + 1 < results.length; i++) {
            var Yt    = getY(results[i]);
            var Ynext = getY(results[i+1]);
            var idx = fullYears.indexOf(results[i].year);
            if (idx >= 0 && Yt > 0 && Ynext > 0) {
                var g = Math.log(Ynext / Yt);
                if (g > 1e-9) dt[idx] = LN2 / g;
            }
        }
        return dt;
    }

    function fmtDT(v) {
        if (v == null || !isFinite(v)) return '';
        if (v >= 1)        return Math.round(v) + 'y';
        if (v >= 1/12)     return Math.round(v * 12) + 'mo';
        if (v >= 1/365.25) return Math.round(v * 365.25) + 'd';
        return Math.round(v * 365.25 * 24) + 'h';
    }

    // ---- Real Output chart ----
    var planAY  = alignY(planAResults);
    var defY    = alignY(defaultResults);

    var yChart = new Chart(
        document.getElementById('overviewOutputChart').getContext('2d'),
        makeChartConfig(
            [
                ds('AI 2030 Plan A',        planAY, T.cognitive, { borderWidth: 2.5 }),
                ds('AI 2030 Default World', defY,   T.red,       { borderWidth: 2.5 })
            ],
            fullYears,
            {
                yType: 'logarithmic',
                yTitle: 'Output (× 2025 base)',
                yTickCallback: function(v) { return formatTickValue(v, '', ''); }
            },
            {
                legendPos: 'bottom',
                tooltipCallback: function(ctx) {
                    var v = ctx.parsed.y;
                    if (v == null || !isFinite(v)) return ctx.dataset.label;
                    return ctx.dataset.label + ': ' + formatTickValue(v, '', '');
                }
            }
        )
    );

    // ---- Doubling Time chart ----
    var planADT = computeDT(planAResults);
    var defDT   = computeDT(defaultResults);

    // X-axis labels: computeDT puts the growth DURING year t at year t's index
    // (forward convention, same as doublingTimeChart.js), so each point is
    // labeled with its STARTING year — the 2032 tick shows the 2032→2033 step.
    // (An earlier edit blanked the first tick and claimed ending-year labels
    // without shifting the data; that half-applied convention is reverted.)
    var dtRangeLabels = fullYears.map(function(y) { return String(y); });

    var dtChart = new Chart(
        document.getElementById('overviewDoublingTimeChart').getContext('2d'),
        makeChartConfig(
            [
                ds('AI 2030 Plan A',        planADT, T.cognitive, { borderWidth: 2.5 }),
                ds('AI 2030 Default World', defDT,   T.red,       { borderWidth: 2.5 })
            ],
            dtRangeLabels,
            {
                yType: 'logarithmic',
                yMin: 10 / 365.25,
                yMax: 100,
                yTitle: 'Doubling time of Y (log)',
                yTickCallback: function(v) { return fmtDT(v); }
            },
            {
                legendPos: 'bottom',
                tooltipCallback: function(ctx) {
                    return ctx.dataset.label + ': ' + fmtDT(ctx.parsed.y);
                }
            }
        )
    );

    return { yChart: yChart, dtChart: dtChart };
}
