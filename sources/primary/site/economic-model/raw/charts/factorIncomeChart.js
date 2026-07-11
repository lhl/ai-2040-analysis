// Chart 7: Factor income shares over time (stacked area)
// Simple: Capital, Human Labor, AI/Robots
// Detailed: Capital, Human Cognitive, Human Physical, AI Labor, Robot Labor
function createFactorIncomeChart(results, years, useLand, mode) {
    var T = CHART_THEME.colors;
    mode = mode || 'detailed';
    var datasets;

    // Solid area fills (no patterns). Series→color mapping per Romeo
    // (July 2026, deliberately overriding the earlier "AI = red family"
    // restyle for THIS chart): AI = the print-palette NAVY (the blue used in
    // other figures), robots = the muted AMBER (T.physical), humans = the
    // soft-RED family in two clearly different tints (cognitive fuller,
    // physical lighter) so they read apart from both machine series, capital
    // = recessive plain gray.
    //
    // OPAQUE bands + per-band fill targets (the muddy-colors fix): the old
    // config used fill:true (= 'origin'), so every band painted from its
    // stacked top all the way down to zero, over every band below it, and the
    // translucent tints blended multiplicatively. Now each band fills only to
    // the PREVIOUS dataset ('-1'; first band to the origin) and paints a
    // SOLID color — each hex below is the old tone+alpha tint flattened over
    // the #fffff8 paper (e.g. RED@60% -> '#c47c79'), so the intended tints
    // survive but nothing shows through. Thin paper-colored borders separate
    // adjacent bands (stacked solid bands don't need translucency).
    var PAPER = '#fffff8';
    var GRAY_BAND  = '#d9d9d3',   // #666666 @ 25% on paper
        RED_FULL   = '#c47c79',   // T.red @ 60% on paper (cognitive, fuller)
        RED_LIGHT  = '#e6c8c3',   // T.red @ 25% on paper (physical, lighter)
        NAVY_BAND  = '#819fb8',   // T.cognitive @ 60% on paper (AI)
        AMBER_BAND = '#d9b57c';   // T.physical @ 50% on paper (robots)
    var sepFirst = { fill: 'origin', borderWidth: 1.25 };
    var sep      = { fill: '-1',     borderWidth: 1.25 };
    if (mode === 'detailed') {
        datasets = [
            ds('Capital', results.map(function(r) { return r.capital_share * 100; }), PAPER, Object.assign({ fillColor: GRAY_BAND }, sepFirst)),
            ds('Human Cognitive', results.map(function(r) { return r.human_cog_share * 100; }), PAPER, Object.assign({ fillColor: RED_FULL }, sep)),
            ds('Human Physical', results.map(function(r) { return r.human_phys_share * 100; }), PAPER, Object.assign({ fillColor: RED_LIGHT }, sep)),
            ds('AI', results.map(function(r) { return r.ai_share * 100; }), PAPER, Object.assign({ fillColor: NAVY_BAND }, sep)),
            ds('Robots', results.map(function(r) { return r.robot_share * 100; }), PAPER, Object.assign({ fillColor: AMBER_BAND }, sep))
        ];
    } else {
        datasets = [
            ds('Capital', results.map(function(r) { return r.capital_share * 100; }), PAPER, Object.assign({ fillColor: GRAY_BAND }, sepFirst)),
            ds('Human Labor', results.map(function(r) { return (r.human_cog_share + r.human_phys_share) * 100; }), PAPER, Object.assign({ fillColor: RED_FULL }, sep)),
            ds('AI/Robots', results.map(function(r) { return (r.ai_share + r.robot_share) * 100; }), PAPER, Object.assign({ fillColor: NAVY_BAND }, sep))
        ];
    }

    var ctx = document.getElementById('factorIncomeChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yStacked: true, yTitle: 'Share of Output', yMin: 0, yMax: 100, yFormat: '%' },
        { title: 'Factor income shares over time', legendPos: 'bottom' }
    ));
}
