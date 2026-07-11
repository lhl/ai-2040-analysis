// Chart: CO2 Credit Price Trajectory (DAC-anchored).
//
// Single line showing CO2 credit price over time, with anchor markers at
// 2025/2030/2035/2040.
//
// Why DAC and not tree planting? Trees cap at ~5 GtCO2/yr peak (only ~13 %
// of current emissions, requiring ~4 % of Earth's land) and saturate after
// ~30 years. For meaningful drawdown of legacy CO2 (~500 GtCO2), DAC must
// dominate.
//
// Real-world reference: EU ETS $65-85, CA $30-40, China $11-14 (compliance
// markets — these price marginal abatement cost, not removal cost; below
// our DAC anchor by design).
//
// Heat externality kept in the model but not displayed (negligible <$0.1/MWh
// in 2040).

function createCreditPricingChart(years) {
    if (!years || years.length === 0) return null;
    if (typeof CreditPricing === 'undefined') return null;

    // In endogenous (loss-of-control) mode, policy doesn't bind, so credits
    // are not applied. Hide the chart entirely.
    var g = (typeof window !== 'undefined') ? window._growthResults : null;
    var isEndogMode = !!(g && g[0] &&
                         (g[0]._endog_ai_share != null || g[0]._endog_K_share != null));
    var container = document.getElementById('creditPricingChartContainer');
    if (isEndogMode) {
        if (container) container.style.display = 'none';
        return null;
    } else if (container) {
        container.style.display = '';
    }

    var co2Series = years.map(function(y) { return CreditPricing.co2PriceForYear(y); });

    var datasets = [
        ds('CO₂ ($/tCO₂)', co2Series, '#DC2626',
            { borderWidth: 2.5, pointRadius: 0 })
    ];

    // Anchor markers.
    var co2Anchors  = CreditPricing.getCO2Anchors();
    var anchorYears = co2Anchors.map(function(a) { return a[0]; });
    datasets.push({
        label: 'Anchors',
        data: anchorYears.map(function(y, i) { return { x: y, y: co2Anchors[i][1] }; }),
        borderColor: '#DC2626', backgroundColor: '#DC2626',
        showLine: false, pointRadius: 5, pointStyle: 'circle'
    });

    var ctx = document.getElementById('creditPricingChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        {
            yType: 'logarithmic',
            yTitle: '$/tCO₂ (log scale)',
            yFormat: 'count'
        },
        {
            title: 'CO₂ Credit Price (DAC-anchored)',
            legendPos: 'bottom',
            tooltipCallback: function(ctx) {
                var v = ctx.parsed.y;
                if (v == null || !isFinite(v)) return ctx.dataset.label + ': —';
                return ctx.dataset.label + ': $' + v.toFixed(0) + '/tCO₂';
            }
        }
    ));
}
