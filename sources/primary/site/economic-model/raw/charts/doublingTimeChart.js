// Chart: Real Output Doubling Time / Growth Rate (toggleable)
//
// GROWTH-RATE CONVENTION: the model's Y(t) is a point-in-time (Jan-1) output
// rate, not a full-year flow — the scenario table's AI/robot stocks are Jan-1
// stocks and K(t) is built from year t−1 savings. So the growth realized
// DURING calendar year t is Y(t+1)/Y(t) − 1, and it is attributed FORWARD to
// year t (the 2025→2026 step is 2025's GDP growth). The last simulated year
// has no next year and gets no value.
//
// Two display modes (controlled by global `doublingMode`):
//   - 'doubling' (default): plots forward-difference doubling time
//        T_d(t) = ln(2) / ln(Y_{t+1} / Y_t)   in years, log y-axis.
//   - 'growth':            plots forward-difference growth during year t
//        g(t) = (Y_{t+1} / Y_t) - 1           in %, linear y-axis.
//
// Depends on: CHART_THEME, makeChartConfig, ds (from theme.js)

// Global mode state (toggled by setDoublingMode button).
var doublingMode = 'doubling';   // 'doubling' or 'growth'

// Stash last results/years for re-rendering on toggle.
var _lastDoublingResults = null;
var _lastDoublingYears = null;

function setDoublingMode(mode) {
    doublingMode = mode;
    var btns = document.querySelectorAll('#doublingTimeContainer .ai-cost-mode-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
    }
    // Update h3 + rebuild chart instance.
    var container = document.getElementById('doublingTimeContainer');
    if (container) {
        var h3 = container.querySelector('h3');
        if (h3) {
            var newTitle, newSub;
            if (mode === 'growth') {
                newTitle = 'Real Output Growth Rate';
                newSub = 'growth during year t (t→t+1), linear scale';
            } else {
                newTitle = 'Real Output Doubling Time';
                newSub = 'growth during year t (t→t+1), log scale';
            }
            h3.textContent = newTitle;
            h3.setAttribute('data-subtitle', newSub);
            // Invalidate cached base title used by updateChartTitlesWithRegion
            // so the next render reflects the new mode.
            h3.setAttribute('data-base-title', newTitle);
        }
    }
    if (_lastDoublingResults && _lastDoublingYears) {
        if (typeof doublingTimeChart !== 'undefined' && doublingTimeChart) {
            doublingTimeChart.destroy();
        }
        doublingTimeChart = createDoublingTimeChart(_lastDoublingResults, _lastDoublingYears);
        if (typeof updateChartTitlesWithRegion === 'function') {
            updateChartTitlesWithRegion();
        }
    }
}

function createDoublingTimeChart(results, years) {
    if (!results || results.length < 2) return null;

    // Stash for toggle re-renders.
    _lastDoublingResults = results;
    _lastDoublingYears = years;

    var T = CHART_THEME.colors;
    var LN2 = Math.log(2);

    // Format a doubling time (in years) as a compact human label.
    function fmtDT(v) {
        if (v == null || !isFinite(v)) return '';
        if (v >= 1)        return Math.round(v) + 'y';
        if (v >= 1/12)     return Math.round(v * 12) + 'mo';
        if (v >= 1/365.25) return Math.round(v * 365.25) + 'd';
        return Math.round(v * 365.25 * 24) + 'h';
    }

    // Forward-difference series (see convention note at top of file): the
    // value at year t is the growth DURING year t, Y(t+1)/Y(t). The last
    // simulated year has no next year → null (the line stops one year early).
    var dt = new Array(results.length).fill(null);   // doubling time (years)
    var gr = new Array(results.length).fill(null);   // growth rate (%)
    for (var i = 0; i + 1 < results.length; i++) {
        var Yt    = results[i]   ? (results[i].Y_predicted   || results[i].Y   || 0) : 0;
        var Ynext = results[i+1] ? (results[i+1].Y_predicted || results[i+1].Y || 0) : 0;
        if (Yt > 0 && Ynext > 0) {
            var g = Math.log(Ynext / Yt);
            if (g > 1e-9) dt[i] = LN2 / g;
            gr[i] = (Ynext / Yt - 1) * 100;
        }
    }

    // X-axis labels: each point covers a year-t → year-t+1 transition and is
    // labeled with the STARTING year (growth during 2025 sits at 2025).
    var rangeLabels = years.map(function(y) { return String(y); });

    var ctx = document.getElementById('doublingTimeChart').getContext('2d');

    if (doublingMode === 'growth') {
        // ── Growth-rate mode ──
        var datasets = [ ds('Y growth rate', gr, T.cognitive, { borderWidth: 2, spanGaps: true }) ];
        return new Chart(ctx, makeChartConfig(datasets, rangeLabels,
            {
                yMin: 0,
                yTitle: 'Real Y growth rate (%)',
                yTickCallback: function(v) { return v.toFixed(0) + '%'; }
            },
            {
                legendPos: 'bottom',
                legendDisplay: false,
                tooltipCallback: function(ctx) {
                    var v = ctx.parsed.y;
                    if (v == null || !isFinite(v)) return ctx.dataset.label;
                    return ctx.dataset.label + ': ' + v.toFixed(2) + '%';
                }
            }
        ));
    }

    // ── Doubling-time mode (default) ──
    var datasets = [ ds('Doubling time of Y', dt, T.cognitive, { borderWidth: 2, spanGaps: true }) ];
    return new Chart(ctx, makeChartConfig(datasets, rangeLabels,
        {
            yType: 'logarithmic',
            yMin: 10 / 365.25,    // ~10 days
            yMax: 100,            // 100 years
            yTitle: 'Doubling time of Y (log)',
            yTickCallback: function(v) { return fmtDT(v); }
        },
        {
            legendPos: 'bottom',
            legendDisplay: false,
            tooltipCallback: function(ctx) {
                return ctx.dataset.label + ': ' + fmtDT(ctx.parsed.y);
            }
        }
    ));
}
