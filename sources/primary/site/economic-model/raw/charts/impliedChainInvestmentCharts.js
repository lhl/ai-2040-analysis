// Charts: Implied AI Investment + Implied Robot Investment (side-by-side pair).
// Replaces the old single "Investment Required ($)" chart (backedOutSavingsChart).
//
// Each chart shows its chain's TOTAL SPEND per year, decomposed (in the
// tooltip / % view) as:
//   production cost  = invest_{ai,robot}_production (mc_total_life × new units)
//   markup profits   = invest_{ai,robot}_market − invest_{ai,robot}_production
//   permit fees      = invest_{ai,robot}_permits (permit_price × new units)
//
// Two views, shared toggle (toggleImpliedInvMode in assets/app.js):
//   'dollar' — ONE line per chart ($, log scale): the chain's total spend,
//              with a dashed GDP reference behind. The hover tooltip carries
//              the production / profits / permits $ breakdown for the year.
//   'pct'    — 100% stacked areas: production / profits / permits share of the
//              chain's spend that year (solid print-palette fills, linear scale).
//
// YEAR CONVENTION: the cost side books production FORWARD (see the
// production-booking note in model/costSide.js): costResults[t].new units are
// S(t+1) − S(t)·(1−δ), i.e. the units built — and the dollars spent — DURING
// year t. So the chart reads each series at its own index: x-tick "2025" is
// costResults for 2025, no shift. This matches the compute supplement's
// implied-investment figure (impliedInvestmentModel.ts). The GDP reference is
// the output DURING the [t, t+1] window — gdpDuringYear (log-mean of the Y
// endpoints, see theme.js) — so the flow is compared to the window integral,
// not an endpoint level (the final year falls back to its own level).
//
// Depends on: CHART_THEME, makeChartConfig, ds, gdpDuringYear, formatTickValue
// (theme.js)

function createImpliedChainInvestmentChart(chain, costResults, years, mode) {
    if (!costResults || costResults.length < 2) return null;
    mode = (mode === 'pct') ? 'pct' : 'dollar';
    var T = CHART_THEME.colors;
    var isAi = (chain === 'ai');

    // Plain year labels, one per year: 2025 … 2040. Same length as costResults.
    var labels = years.map(function(y) { return String(y); });

    // Spend during year y[j] lives at costResults[j] (forward booking, above).
    function series(field) {
        return labels.map(function(_, j) {
            var r = costResults[j];
            return r ? (r[field] || 0) : 0;
        });
    }

    var production = series(isAi ? 'invest_ai_production' : 'invest_robot_production');
    var market     = series(isAi ? 'invest_ai_market'      : 'invest_robot_market');
    var permits    = series(isAi ? 'invest_ai_permits'     : 'invest_robot_permits');
    var profits = market.map(function(m, j) { return Math.max(0, m - production[j]); });
    var total   = market.map(function(m, j) { return m + permits[j]; });
    // GDP DURING the flow window [y[j], y[j+1]] — log-mean of the endpoint
    // levels (gdpDuringYear, theme.js), so the flow-during-a-year is compared
    // to the output integral over the same year. The last year has no y[j+1];
    // gdpDuringYear falls back to its own level.
    var gdp = labels.map(function(_, j) {
        var r0 = costResults[j], r1 = costResults[j + 1];
        return gdpDuringYear(r0 && r0.Y, r1 ? r1.Y : null);
    });

    var canvasId   = isAi ? 'impliedAiInvestmentChart' : 'impliedRobotInvestmentChart';
    var chainLabel = isAi ? 'AI' : 'robot';
    var tone       = isAi ? T.red : T.physical;   // AI = theme red, robots = muted amber

    function fmtDollars(v) {
        if (v == null || !isFinite(v)) return '—';
        return formatTickValue(v, '$', '');
    }

    var datasets, scaleOpts, extraOpts;

    if (mode === 'pct') {
        // 100% stacked area breakdown of the chain's spend per year.
        // Solid print-palette fills (chain tone / purple / green — the light
        // hatch patterns were too faint to read as three distinct bands).
        function share(seriesArr) {
            return seriesArr.map(function(v, j) {
                return total[j] > 0 ? 100 * v / total[j] : null;
            });
        }
        var sep = { fill: true, borderWidth: 1.25 };
        datasets = [
            ds('Production cost', share(production), tone,     sep),
            ds('Markup profits',  share(profits),    T.purple, sep),
            ds('Permit fees',     share(permits),    T.green,  sep)
        ];
        scaleOpts = { yStacked: true,
                      yTitle: 'Share of ' + chainLabel + '-chain spend', yMin: 0, yMax: 100, yFormat: '%' };
        var dollarBehind = { 'Production cost': production, 'Markup profits': profits, 'Permit fees': permits };
        extraOpts = {
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return null;
                var dollars = dollarBehind[ctx.dataset.label];
                return ctx.dataset.label + ': ' + v.toFixed(1) + '% (' +
                    fmtDollars(dollars ? dollars[ctx.dataIndex] : null) + ')';
            }
        };
    } else {
        // Annual $ view: ONE line — total chain spend (log scale) — with the
        // dashed GDP reference behind. Zeros can't render on the log axis —
        // null them so the line simply starts when the chain turns on (e.g.
        // robot spend before robots exist).
        function logSafe(seriesArr) {
            return seriesArr.map(function(v) { return v > 0 ? v : null; });
        }
        var totalLabel = 'Total ' + chainLabel + ' spend';
        datasets = [
            ds(totalLabel, logSafe(total), tone, { borderWidth: 2.5 }),
            // Listed last, no order override: Chart.js draws datasets back to
            // front from the end of the array, so the reference sits behind.
            ds('GDP', gdp, T.gray, { borderWidth: 2, dash: [6, 4] })
        ];
        scaleOpts = { yTitle: 'Annual $ (log scale)', yType: 'logarithmic', yMin: 1e9,
                      yTickCallback: function(v) { return formatTickValue(v, '$', ''); } };
        extraOpts = {
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return null;
                if (ctx.dataset.label !== totalLabel) {
                    return ctx.dataset.label + ': ' + fmtDollars(v);
                }
                // Total line: carry the component $ breakdown in the tooltip.
                var j = ctx.dataIndex;
                var lines = [
                    totalLabel + ': ' + fmtDollars(v),
                    '  production cost: ' + fmtDollars(production[j]),
                    '  markup profits: ' + fmtDollars(profits[j])
                ];
                if (permits[j] > 0) lines.push('  permit fees: ' + fmtDollars(permits[j]));
                return lines;
            }
        };
    }

    var ctx = document.getElementById(canvasId).getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, labels, scaleOpts, extraOpts));
}

function createImpliedAiInvestmentChart(costResults, years, mode) {
    return createImpliedChainInvestmentChart('ai', costResults, years, mode);
}

function createImpliedRobotInvestmentChart(costResults, years, mode) {
    return createImpliedChainInvestmentChart('robot', costResults, years, mode);
}
