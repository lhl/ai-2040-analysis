// Chart 9: Labor force and working age population (conditional)
// Two y-axes: left = population counts; right = LFP (labor force participation rate, 0–100%).
// LFP = L_endogenous / WorkingAgePop, drawn as a dotted line on the right axis.
function createLaborChart(results, years) {
    var T = CHART_THEME.colors;
    var L_trust = results.map(function(r) { return r.H_trust || 0; });
    var hasTrust = L_trust.some(function(v) { return v > 0; });

    var wap = results.map(function(r) { return r.WorkingAgePop || 0; });
    var laborForce = results.map(function(r) { return r.L_endogenous || r.H_cog || 0; });
    var lfp = results.map(function(r, i) {
        var L = laborForce[i];
        var W = wap[i];
        return W > 0 ? (L / W) * 100 : null;
    });

    var datasets = [
        ds('Working Age Population', wap,         T.gray,      { yAxisID: 'y' }),
        ds('Implied Labor Force',     laborForce, T.cognitive, { yAxisID: 'y' })
    ];
    if (hasTrust) {
        datasets.push(ds('Trusted Workers', L_trust, T.darkRed, { yAxisID: 'y' }));
    }
    datasets.push(ds('LFP (right axis)', lfp, T.red, {
        borderWidth: 2, dash: [4, 3], pointRadius: 0, yAxisID: 'y1'
    }));

    var ctx = document.getElementById('laborChart').getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: { labels: years, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            var v = ctx.parsed.y;
                            if (v == null || !isFinite(v)) return ctx.dataset.label;
                            if (ctx.dataset.yAxisID === 'y1') {
                                return ctx.dataset.label + ': ' + v.toFixed(1) + '%';
                            }
                            return ctx.dataset.label + ': ' + formatTickValue(v, '', '');
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Year',
                             font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.size } },
                    grid: { color: CHART_THEME.grid.color, lineWidth: CHART_THEME.grid.lineWidth, borderDash: CHART_THEME.grid.borderDash },
                    ticks: { font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall } }
                },
                y: {
                    type: 'linear',
                    position: 'left',
                    beginAtZero: true,
                    title: { display: true, text: 'Population',
                             font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.size } },
                    grid: { color: CHART_THEME.grid.color, lineWidth: CHART_THEME.grid.lineWidth, borderDash: CHART_THEME.grid.borderDash },
                    ticks: {
                        font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall },
                        callback: function(v) { return formatTickValue(v, '', ''); }
                    }
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    min: 0,
                    max: 100,
                    title: { display: true, text: 'LFP (%)',
                             font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.size },
                             color: T.red },
                    ticks: {
                        font: { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall },
                        color: T.red,
                        callback: function(v) { return v.toFixed(0) + '%'; }
                    },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}
