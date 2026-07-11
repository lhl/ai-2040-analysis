/**
 * AI Naive Annual Counterfactual Chart
 *
 * Compares actual H100e stock (exogenous cap-and-trade path) with the naive
 * counterfactual: "what if captured permit revenue were reinvested into
 * buying more chips at counterfactual prices?"  Includes IRS/DRS shaded
 * bands showing sensitivity to returns-to-scale assumptions.
 *
 * Depends on: CHART_THEME, ds (from theme.js)
 */

// Use the shared K/M/B/T formatter from theme.js (with scientific fallback for 1e15+).
function fmtSci(v) { return formatTickValue(v, '', ''); }

function createAiCounterfactualChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;
    var isHE = (typeof aiCostMode !== 'undefined' && aiCostMode === 'he');

    // Check if there's any divergence (cap-and-trade must be active at some point)
    var hasCf = costResults.some(function(r) { return r.cf_H100e > 0 && r.cf_H100e !== r.H100e; });
    if (!hasCf) return null;

    // In HE mode, multiply H100e by equivs_per_h100e to get human-equivalents
    var actual, cf;
    if (isHE) {
        actual = costResults.map(function(r) {
            var eph = (r.equivs_per_ai || 1) / (r.h100e_per_ai_copy || 1);
            return (r.H100e || 0) * eph;
        });
        cf = costResults.map(function(r) {
            var eph = (r.equivs_per_ai || 1) / (r.h100e_per_ai_copy || 1);
            return (r.cf_H100e || 0) * eph;
        });
    } else {
        actual = costResults.map(function(r) { return r.H100e || 0; });
        cf     = costResults.map(function(r) { return r.cf_H100e || 0; });
    }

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
            irsData.push(a * Math.pow(ratio, 2));      // r=2: ratio squared
            drsData.push(a * Math.pow(ratio, 0.5));     // r=0.5: square root of ratio
        } else {
            irsData.push(c);
            drsData.push(c);
        }
    }

    // Dataset order matters for fill references:
    // 0: IRS upper (fills down to CF)
    // 1: CF line (main dashed, fills down to DRS)
    // 2: DRS lower
    // 3: Actual (solid blue)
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
        ds(isHE ? 'Actual AI human-equivs (cap-and-trade)' : 'Actual H100e (cap-and-trade path)', actual, T.cognitive, {
            borderWidth: 2.5
        })
    ];

    var ctx = document.getElementById('aiCounterfactualChart').getContext('2d');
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
                        display: true, text: isHE ? 'AI human-equivalents (log)' : 'H100-equivalents (log)',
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
