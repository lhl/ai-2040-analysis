// Chart: Gov Revenue Breakdown (100% stacked share)
// Three categories: AI permit revenue, Robot permit revenue, Other taxes
//
// Depends on: CHART_THEME, makeChartConfig, ds (from theme.js)

function createPermitRevenueChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;

    var T = CHART_THEME.colors;

    // Compute raw values for each category
    var aiPermit = [], robotPermit = [], otherTax = [];
    costResults.forEach(function(r) {
        var st = r.surplusTax || {};
        var ai   = (st.permit_price_ai || 0) * (st.new_H100e || 0);
        var rob  = (st.permit_price_robot || 0) * (st.new_Robot || 0);
        var other = (st.conventional_ps_tax || 0)
                  + (st.labor_tax || 0)
                  + (st.gst_revenue || 0);
        aiPermit.push(ai);
        robotPermit.push(rob);
        otherTax.push(other);
    });

    // Convert to 100% shares
    var aiShare = [], robotShare = [], otherShare = [];
    for (var i = 0; i < aiPermit.length; i++) {
        var total = aiPermit[i] + robotPermit[i] + otherTax[i];
        if (total > 0) {
            aiShare.push(aiPermit[i] / total * 100);
            robotShare.push(robotPermit[i] / total * 100);
            otherShare.push(otherTax[i] / total * 100);
        } else {
            aiShare.push(0);
            robotShare.push(0);
            otherShare.push(100);
        }
    }

    var datasets = [
        ds('AI chip permits', aiShare, T.cognitive || '#667eea', {
            borderWidth: 1, fill: true,
            fillColor: T.cognitive || '#667eea'
        }),
        ds('Robot permits', robotShare, T.physical || '#F97316', {
            borderWidth: 1, fill: true,
            fillColor: T.physical || '#F97316'
        }),
        ds('Other taxes', otherShare, T.muted || '#6b7280', {
            borderWidth: 1, fill: true,
            fillColor: T.muted || '#6b7280'
        })
    ];

    var ctx = document.getElementById('permitRevenueChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: 'Share of Gov Revenue', yMin: 0, yMax: 100, yFormat: '%' },
        { legendPos: 'bottom' }
    ));
}
