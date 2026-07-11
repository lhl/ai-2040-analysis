// Chart: Real Output (with optional US/China/World regional lines)
// Y-axis is INDEXED to each line's own first-year value (so 2025 = 1×).
// showRegions: if true, show all regional lines; if false, show single-line for selected region
function createOutputChart(results, years, gwpBreakdown, showRegions) {
    var T = CHART_THEME.colors;

    // Index a series to its first non-null/positive value (so 2025 → 1.0)
    function indexToFirst(arr) {
        var base = null;
        for (var i = 0; i < arr.length; i++) {
            if (arr[i] != null && arr[i] > 0) { base = arr[i]; break; }
        }
        if (!base) return arr.slice();
        return arr.map(function(v) { return v != null ? v / base : null; });
    }

    // Baseline growth reference lines: start at 1.0, compound annually
    var growth2pct   = years.map(function(yr) { return Math.pow(1.02, yr - years[0]); });
    var growth30pct  = years.map(function(yr) { return Math.pow(1.30, yr - years[0]); });
    var growth100pct = years.map(function(yr) { return Math.pow(2.0,  yr - years[0]); });

    var datasets = [];

    // Show regional lines only if toggle is on and gwpBreakdown is available
    if (showRegions && gwpBreakdown) {
        // Build per-year vectors of length years.length, padding with 0 for years
        // where a sub-simulation truncated early (e.g. singularity cutoff in endog mode).
        function alignToYears(results) {
            var out = new Array(years.length);
            for (var i = 0; i < years.length; i++) {
                var r = results[i];
                out[i] = r ? (r.Y_predicted || r.Y || 0) : 0;
            }
            return out;
        }
        var usOutput    = alignToYears(gwpBreakdown.us);
        var cnOutput    = alignToYears(gwpBreakdown.china);
        var rowOutput   = alignToYears(gwpBreakdown.row);
        var worldOutput = usOutput.map(function(v, i) { return v + cnOutput[i] + rowOutput[i]; });

        // Index ALL lines to GLOBAL 2025 base (= world 2025) so:
        //   - World line starts at 1.0
        //   - Each region starts at its 2025 share (sum to 1.0)
        //   - World = US + CN + RoW at every point (visual sum preserved)
        var globalBase = worldOutput[0] > 0 ? worldOutput[0] : 1;
        function indexToGlobal(arr) {
            return arr.map(function(v) { return v != null ? v / globalBase : null; });
        }
        datasets.push(ds('World (sum)',    indexToGlobal(worldOutput), '#333',       { lineWidth: 3 }));
        datasets.push(ds('US',             indexToGlobal(usOutput),    T.cognitive,  { lineWidth: 2 }));
        datasets.push(ds('China',          indexToGlobal(cnOutput),    T.red,        { lineWidth: 2 }));
        datasets.push(ds('Rest of World',  indexToGlobal(rowOutput),   T.cognitive,  { lineWidth: 2, dash: [6, 3] }));
    } else {
        // Default: show current region's output (indexed)
        var rawY = results.map(function(r) { return r.Y_predicted || r.Y; });
        datasets.push(ds('Model Prediction', indexToFirst(rawY), T.cognitive));
    }

    // Baseline growth reference lines (unchanged shape, just start at 1.0)
    datasets.push(ds('2% growth',   growth2pct,   '#aaa', { dash: [4, 4], borderWidth: 1, pointRadius: 0 }));
    datasets.push(ds('30% growth',  growth30pct,  '#ccc', { dash: [4, 4], borderWidth: 1, pointRadius: 0 }));
    datasets.push(ds('100% growth', growth100pct, '#ddd', { dash: [4, 4], borderWidth: 1, pointRadius: 0 }));

    var ctx = document.getElementById('outputChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yType: 'logarithmic',
            yTitle: 'Output (× 2025 base)',
            yTickCallback: function(v) { return formatTickValue(v, '', ''); }
        },
        {
            title: 'Real Output',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label;
                return ctx.dataset.label + ': ' + formatTickValue(v, '', '');
            }
        }
    ));
}
