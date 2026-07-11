/**
 * Robot Naive Annual Counterfactual Chart
 *
 * Compares actual robot stock (exogenous cap-and-trade path) with the naive
 * counterfactual: "what if captured permit revenue were reinvested into
 * buying more robots at counterfactual prices?"  Includes IRS/DRS shaded
 * bands showing sensitivity to returns-to-scale assumptions.
 *
 * Depends on: CHART_THEME, ds (from theme.js)
 */

// Reuse the shared formatter from theme.js (K/M/B/T up to 1e12, scientific for 1e15+).
if (typeof fmtSci === 'undefined') {
    var fmtSci = function(v) { return formatTickValue(v, '', ''); };
}

function createRobotCounterfactualChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    // Check if there's any divergence (cap-and-trade must be active at some point)
    var hasCf = costResults.some(function(r) { return r.cf_Robot > 0 && r.cf_Robot !== r.Q_robot; });
    if (!hasCf) return null;

    var actual = costResults.map(function(r) { return r.Q_robot || 0; });
    var cf     = costResults.map(function(r) { return r.cf_Robot || 0; });

    // Pin y-axis to next power-of-10 above CF max (IRS band clips at top)
    var cfMax = Math.pow(10, Math.ceil(Math.log10(Math.max.apply(null, cf))));

    // Returns-to-scale bands: r is the exponent applied to the CF/actual ratio
    // r=2:   ratio^2       — increasing returns, feedback accelerates (upper band)
    // r=0.5: ratio^0.5     — diminishing returns, feedback decelerates (lower band)
    var irsData = [];
    var drsData = [];
    for (var i = 0; i < costResults.length; i++) {
        var a = actual[i];
        var c = cf[i];
        if (a > 0 && c > a) {
            var ratio = c / a;
            irsData.push(a * Math.pow(ratio, 2));
            drsData.push(a * Math.pow(ratio, 0.5));
        } else {
            irsData.push(c);
            drsData.push(c);
        }
    }

    // Dataset order: IRS upper → CF line → DRS lower → Actual
    var datasets = [
        // Upper bound: increasing returns
        ds('Increasing returns (r=2)', irsData, 'rgba(185,28,28,0.40)', {
            borderWidth: 1, pointRadius: 0, dash: [6, 3],
            fill: '+1', fillColor: 'rgba(185,28,28,0.08)'
        }),

        // Main CF line
        ds('Surplus reinvested (no cap-and-trade)', cf, T.red, {
            borderWidth: 2, dash: [6, 3],
            fill: '+1', fillColor: 'rgba(185,28,28,0.08)'
        }),

        // Lower bound: diminishing returns
        ds('Diminishing returns (r=0.5)', drsData, 'rgba(100,100,180,0.50)', {
            borderWidth: 1, pointRadius: 0, dash: [2, 2]
        }),

        // Actual line on top
        ds('Actual robots (cap-and-trade path)', actual, T.cognitive, {
            borderWidth: 2.5
        })
    ];

    var ctx = document.getElementById('robotCounterfactualChart').getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: { labels: years, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { family: CHART_THEME.fontFamily, size: 11 },
                        usePointStyle: true, pointStyle: 'line',
                        boxWidth: 30, padding: 12,
                        generateLabels: function(chart) {
                            return chart.data.datasets.map(function(ds, i) {
                                return {
                                    text: ds.label,
                                    fillStyle: ds.borderColor,
                                    strokeStyle: ds.borderColor,
                                    lineWidth: ds.borderWidth || 2,
                                    lineDash: ds.borderDash || [],
                                    hidden: !chart.isDatasetVisible(i),
                                    datasetIndex: i,
                                    pointStyle: 'line'
                                };
                            });
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            return ctx.dataset.label + ': ' + fmtSci(ctx.parsed.y);
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { font: { family: CHART_THEME.fontFamily, size: 11 },
                             color: CHART_THEME.colors.gray }
                },
                y: {
                    type: 'logarithmic',
                    position: 'left',
                    max: cfMax,
                    title: {
                        display: true, text: 'Robot human-equivalents (log)',
                        font: { family: CHART_THEME.fontFamily, size: 12 },
                        color: CHART_THEME.colors.black
                    },
                    ticks: {
                        font: { family: CHART_THEME.fontFamily, size: 11 },
                        color: CHART_THEME.colors.gray,
                        callback: function(v) { return fmtSci(v); }
                    },
                    grid: { color: '#e5e7eb' }
                }
            }
        }
    });
}
