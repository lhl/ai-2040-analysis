// Chart: Rental Prices (Marginal Products) — annual marginal product per
// unit, by factor type. "Marginal product" = the value the production
// function assigns to one additional unit of the factor for one year (q_c,
// q_r from the FOC). Market rental price may differ from marginal product
// if there is consumer surplus (i.e., a markup or scarcity rent above MC).
//
// Modes:
//   simple   — human-equivalent AI cognitive worker + human-equivalent
//              robot (raw q_c, q_r from the FOC).
//   detailed — adds H100e per-chip (purple, solid) and per-actual-unit
//              dashed lines for AI copies and robots, like the old version.
function createRentalCostChart(results, years, mode) {
    mode = mode || 'simple';
    var T = CHART_THEME.colors;

    // Per human-equivalent (raw rental rates from the production function FOC)
    var rental_ai_he     = results.map(function(r) { return r.qc; });
    var rental_robot_he  = results.map(function(r) { return r.qr; });

    var datasets = [
        ds('Human-equiv AI worker (yearly)', rental_ai_he,    T.cognitive, { borderWidth: 2.5 }),
        ds('Human-equiv robot (yearly)',     rental_robot_he, T.red,    { borderWidth: 2.5 })
    ];

    if (mode === 'detailed') {
        // Per H100e chip = per-AI-copy rental ÷ chips per AI copy
        var rental_h100e = results.map(function(r) {
            var val = r.qc * (r.equivs_per_ai || 1);
            return val / (r.h100e_per_ai_copy || 1);
        });
        // Per actual AI copy / per actual robot (raw unit, not human-equivalent)
        var rental_ai_copy = results.map(function(r) {
            return r.qc * (r.equivs_per_ai || 1);
        });
        var rental_robot_unit = results.map(function(r) {
            return r.qr * (r.equivs_per_robot || 1);
        });

        datasets.push(ds('H100e (yearly)',          rental_h100e,      T.purple, { borderWidth: 2.5 }));
        datasets.push(ds('AI copy (yearly)',        rental_ai_copy,    T.cognitive, { borderWidth: 1.5, dash: [4, 4] }));
        datasets.push(ds('Robot, per unit (yearly)', rental_robot_unit, T.red,    { borderWidth: 1.5, dash: [4, 4] }));
    }

    var ctx = document.getElementById('rentalCostChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yType: 'logarithmic', yTitle: 'Rental price ($/yr)', yFormat: '$' },
        { title: 'Rental Prices (Marginal Products)' }
    ));
}
