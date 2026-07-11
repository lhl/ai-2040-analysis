// Chart: Total Final Energy Consumption (TW), stacked.
//
// Total comes top-down from a GDP-anchored decoupling formula:
//   E(t) = E_2025 × (Y(t)/Y_2025)^(1 − α),  α = −log2(1 − decoupling/dbl)
// AI-compute and Robot energy are computed bottom-up from per-unit intensity
// × stocks (vintage-tracked), and "Other" is the residual that fills out the
// top-down total — covering everything else (industry, transport, buildings…).
//
// All math lives in EnergyHelpers (charts/energyHelpers.js).
//
// Depends on: CHART_THEME, makeChartConfig, ds, EnergyHelpers.

function createEnergyChart(growthResults, costResults, years) {
    if (!growthResults || growthResults.length === 0) return null;
    if (typeof EnergyHelpers === 'undefined') return null;

    // Always derive years from growthResults so lengths match exactly —
    // ignore any years arg that might have a different length.
    years = growthResults.map(function(r) { return r.year; });

    var data = EnergyHelpers.computeAll(growthResults, costResults, years);
    if (!data.h100e) return null;

    var datasets = [
        ds('Other',      data.other_TW,         '#9CA3AF',
            { fill: true, fillColor: '#9CA3AF' + 'CC', borderWidth: 1, stack: 'energy' }),
        ds('Robots',     data.robot.energy_TW,  '#D97706',
            { fill: true, fillColor: '#D97706' + 'CC', borderWidth: 1, stack: 'energy' }),
        ds('AI compute', data.h100e.energy_TW,  '#8B5CF6',
            { fill: true, fillColor: '#8B5CF6' + 'CC', borderWidth: 1, stack: 'energy' }),
        // Total overlay line — own stack group so it doesn't add to the area stack.
        ds('Total', data.total_TW, '#111827',
            { borderWidth: 2, fill: false, stack: 'total', order: -1, pointRadius: 0 })
    ];

    function twTickFormat(v) {
        if (!isFinite(v)) return '';
        var abs = Math.abs(v);
        if (abs >= 1000)  return (v / 1000).toFixed(abs >= 10000 ? 0 : 1) + ' PW-yr';
        if (abs >= 10)    return v.toFixed(0) + ' TW-yr';
        if (abs >= 1)     return v.toFixed(1) + ' TW-yr';
        return (v * 1000).toFixed(0) + ' GW-yr';
    }
    function twValFormat(v) {
        if (v == null || !isFinite(v)) return '—';
        if (v >= 1000)  return (v / 1000).toFixed(1) + ' PW-yr';
        if (v >= 1)     return v.toFixed(1) + ' TW-yr';
        return (v * 1000).toFixed(1) + ' GW-yr';
    }

    var ctx = document.getElementById('energyChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yStacked: true,
            yTitle: 'Annual energy consumption',
            yTickCallback: twTickFormat
        },
        {
            title: 'Total Final Energy Consumption',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                return ctx.dataset.label + ': ' + twValFormat(ctx.parsed.y);
            }
        }
    ));
}
