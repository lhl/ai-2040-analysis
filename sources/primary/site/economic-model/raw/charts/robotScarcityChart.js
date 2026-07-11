/**
 * Robot Scarcity & Utilization Chart
 *
 * Shows capacity utilization (% of previous year's capacity) and the
 * resulting scarcity markup for robot manufacturing and design layers.
 *
 * Color = layer (Mfg vs Design), line style = metric (solid = utilization, dashed = markup).
 *
 * Depends on: CHART_THEME, makeScales, makeChartConfig, ds (from theme.js)
 */

function createRobotScarcityChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    var datasets = [
        ds('Mfg utilization', costResults.map(function(r) {
            return (r.util_robot ? r.util_robot[0] : 1) * 100;
        }), T.cognitive, { borderWidth: 2.5 }),

        ds('Design utilization', costResults.map(function(r) {
            return (r.util_robot ? r.util_robot[1] : 1) * 100;
        }), T.purple, { borderWidth: 2.5 }),

        ds('Mfg scarcity markup', costResults.map(function(r) {
            return (r.mu_scarcity_robot ? r.mu_scarcity_robot[0] : 1);
        }), T.cognitive, { borderWidth: 2, dash: [6, 3], yAxisID: 'y1' }),

        ds('Design scarcity markup', costResults.map(function(r) {
            return (r.mu_scarcity_robot ? r.mu_scarcity_robot[1] : 1);
        }), T.purple, { borderWidth: 2, dash: [6, 3], yAxisID: 'y1' }),

        ds('100% capacity', years.map(function() { return 100; }),
            T.gray, { borderWidth: 1, dash: [3, 3] })
    ];

    var ctx = document.getElementById('robotScarcityChart').getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: { labels: years, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: true,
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
                            if (ctx.dataset.yAxisID === 'y1') {
                                return ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(3) + '\u00d7';
                            }
                            return ctx.dataset.label + ': ' + ctx.parsed.y.toFixed(1) + '%';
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
                    type: 'linear',
                    position: 'left',
                    title: {
                        display: true, text: 'Capacity utilization (%)',
                        font: { family: CHART_THEME.fontFamily, size: 12 },
                        color: CHART_THEME.colors.black
                    },
                    ticks: {
                        font: { family: CHART_THEME.fontFamily, size: 11 },
                        color: CHART_THEME.colors.gray,
                        callback: function(v) { return v + '%'; }
                    },
                    grid: { color: '#e5e7eb' }
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    title: {
                        display: true, text: 'Scarcity markup (\u00d7)',
                        font: { family: CHART_THEME.fontFamily, size: 12 },
                        color: CHART_THEME.colors.gray
                    },
                    ticks: {
                        font: { family: CHART_THEME.fontFamily, size: 11 },
                        color: CHART_THEME.colors.gray,
                        callback: function(v) { return v.toFixed(2) + '\u00d7'; }
                    },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}
