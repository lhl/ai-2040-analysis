// Chart 3: Automation frontier and AI/robot penetration
// All shares here are denominated in the "2024 non-automated task" set —
// i.e. of the tasks humans were doing in 2024, what fraction can AI/robots
// perform (frontier) vs. what fraction is actually performed by them.
function createMuChart(results, years) {
    var T = CHART_THEME.colors;

    // Frontier: what fraction of 2024 non-automated tasks CAN be automated (exogenous)
    var cog_frontier = results.map(function(r) { return 1 - r.mu_h_c_min; });
    var phys_frontier = results.map(function(r) { return 1 - r.mu_h_p_min; });

    // AI/robot penetration: what fraction of 2024 non-automated tasks are
    // actually done by AI/robots (= AI_HEs / (AI_HEs + humans_on_auto), scaled by frontier).
    var cog_penetration = results.map(function(r) {
        var ai = r.AI_cog || 0;
        var h_auto = r.cog_h_auto || 0;
        var frontier = 1 - (r.mu_h_c_min || 0);
        if (frontier < 1e-9) return 0;
        var ai_share_of_auto = (ai + h_auto) > 0 ? ai / (ai + h_auto) : 0;
        return frontier * ai_share_of_auto;
    });
    var phys_penetration = results.map(function(r) {
        var rp = r.R_phys || 0;
        var h_auto = r.phys_h_auto || 0;
        var frontier = 1 - (r.mu_h_p_min || 0);
        if (frontier < 1e-9) return 0;
        var robot_share_of_auto = (rp + h_auto) > 0 ? rp / (rp + h_auto) : 0;
        return frontier * robot_share_of_auto;
    });

    var datasets = [
        ds('Cognitive: automatable (frontier)', cog_frontier, T.cognitive, { dash: [5, 5], borderWidth: 2 }),
        ds('Cognitive: done by AI', cog_penetration, T.cognitive, { borderWidth: 2.5 }),
        ds('Physical: automatable (frontier)', phys_frontier, T.physical, { dash: [5, 5], borderWidth: 2 }),
        ds('Physical: done by robots', phys_penetration, T.physical, { borderWidth: 2.5 })
    ];
    var ctx = document.getElementById('muChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Fraction of 2024 non-automated tasks', yMin: 0, yMax: 1 },
        { title: 'Automation fraction' }
    ));
}
