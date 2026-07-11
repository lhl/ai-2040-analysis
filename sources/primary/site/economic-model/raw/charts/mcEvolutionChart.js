// Chart: AI Marginal Cost Evolution
// Shows total MC ($) and multiplicative decline indices.
// Supports two modes: "per H100e" (HW only) and "per human-equiv" (HW + SW).

// Global mode state for AI charts (toggled by button)
var aiCostMode = 'h100e';  // 'h100e' or 'he'

// Stash last costResults/years so we can rebuild charts on toggle
var _lastAiCostResults = null;
var _lastAiCostYears = null;

function setAiCostMode(mode) {
    aiCostMode = mode;
    // Update toggle buttons
    var btns = document.querySelectorAll('.ai-cost-mode-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
    }
    // Rebuild AI charts
    if (_lastAiCostResults && _lastAiCostYears) {
        rebuildAiCostCharts(_lastAiCostResults, _lastAiCostYears);
    }
}

function rebuildAiCostCharts(costResults, years) {
    var isHE = (aiCostMode === 'he');

    // 1. MC Evolution
    if (typeof aiMCEvolutionChart !== 'undefined' && aiMCEvolutionChart) aiMCEvolutionChart.destroy();
    aiMCEvolutionChart = createAiMCEvolutionChart(costResults, years);

    // 2. MC Improvement
    if (typeof aiMCImprovementChart !== 'undefined' && aiMCImprovementChart) aiMCImprovementChart.destroy();
    aiMCImprovementChart = createAiMCImprovementChart(costResults, years);

    // 3. Price vs Cost
    if (typeof aiPriceVsCostChart !== 'undefined' && aiPriceVsCostChart) aiPriceVsCostChart.destroy();
    aiPriceVsCostChart = createAiPriceVsCostChart(costResults, years);

    // 4. Counterfactual (only if container visible)
    var aiCfContainer = document.getElementById('aiCounterfactualContainer');
    if (aiCfContainer && aiCfContainer.style.display !== 'none') {
        if (typeof aiCounterfactualChart !== 'undefined' && aiCounterfactualChart) aiCounterfactualChart.destroy();
        aiCounterfactualChart = createAiCounterfactualChart(costResults, years);
    }

    // Update chart titles
    var evoContainer = document.getElementById('aiMCEvolutionContainer');
    var impContainer = document.getElementById('aiMCImprovementContainer');
    var priceContainer = document.getElementById('aiPriceVsCostContainer');

    function setTitle(container, heTitle, heSub, h100eTitle, h100eSub) {
        if (!container) return;
        var h3 = container.querySelector('h3');
        if (!h3) return;
        var newTitle = isHE ? heTitle : h100eTitle;
        var newSub = isHE ? heSub : h100eSub;
        h3.textContent = newTitle;
        h3.setAttribute('data-subtitle', newSub);
        // Invalidate the cached base title (set by updateChartTitlesWithRegion)
        // so the next call re-reads the mode-specific title — otherwise PNG
        // downloads bake in the stale (HE-mode) title even when H100e is selected.
        h3.setAttribute('data-base-title', newTitle);
    }

    setTitle(evoContainer,
        'AI Marginal Cost Evolution (per HE)',
        'Lifetime production cost per AI human-equiv: mfg (Wright) × HW design (Jones) × SW capability',
        'AI Marginal Cost Evolution (per H100e)',
        'Lifetime production cost per H100e: manufacturing (Wright\'s Law) × HW design (Jones) — multiplicative');

    setTitle(impContainer,
        'AI Annual Cost Improvement per HE (×/yr)',
        'Year-over-year cost-per-human-equiv improvement: HW + SW',
        'AI Annual Cost Improvement per H100e (×/yr)',
        'Year-over-year cost-per-H100e improvement: total and by mechanism');

    setTitle(priceContainer,
        'AI: Prices vs. Costs (per HE)',
        'Lifetime per human equivalent: value, purchase price, production cost',
        'AI: Prices vs. Costs (per H100e)',
        'Lifetime per H100e: value, purchase price, production cost');

    if (aiCfContainer) {
        setTitle(aiCfContainer,
            'AI: Actual vs. No Cap-and-Trade (HE)',
            'Naive counterfactual in human-equivalents: permit revenue reinvested at counterfactual prices',
            'AI: Actual vs. No Cap-and-Trade (H100e)',
            'Naive counterfactual in H100e: permit revenue reinvested at counterfactual prices (Wright\'s Law feedback)');
    }

    // Re-apply region labels and set _downloadTitle/_downloadSubtitle on the
    // newly-created chart instances. Without this, downloaded PNGs of the
    // H100e-toggled charts have no title baked in.
    if (typeof updateChartTitlesWithRegion === 'function') {
        updateChartTitlesWithRegion();
    }
}

// Helper: compute equivs_per_h100e from cost results
function equivsPerH100e(r) {
    var epa = r.equivs_per_ai || 1;
    var hpc = r.h100e_per_ai_copy || 1;
    return epa / hpc;
}

function createAiMCEvolutionChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;
    var T = CHART_THEME.colors;

    // Stash for toggle rebuilds
    _lastAiCostResults = costResults;
    _lastAiCostYears = years;

    var isHE = (aiCostMode === 'he');

    var mc_2025_h100e = costResults[0].mc_ai.mc_total_life || 1;
    var eph_2025 = equivsPerH100e(costResults[0]);
    var mc_2025 = isHE ? mc_2025_h100e / eph_2025 : mc_2025_h100e;

    // Total MC series
    var totalMC = costResults.map(function(r) {
        var mc = r.mc_ai.mc_total_life;
        return isHE ? mc / equivsPerH100e(r) : mc;
    });

    // Mfg only (Wright)
    var mfgOnly = costResults.map(function(r) {
        return mc_2025 * r.mc_ai.wright_idx;
    });

    // HW design only (Jones) — if HE mode, still shows just HW design component
    var hwDesignOnly = costResults.map(function(r) {
        return mc_2025 * r.mc_ai.design_idx;
    });

    // Auto yMin from smallest positive value
    var minVal = Infinity;
    totalMC.forEach(function(v) { if (v > 0 && v < minVal) minVal = v; });
    var yMin = Math.max(0.001, Math.pow(10, Math.floor(Math.log10(Math.max(minVal, 0.001)))));

    var datasets = [
        ds('Total Cost ($)', totalMC, T.red, { borderWidth: 2.5 }),
        ds('Mfg only ($)', mfgOnly, '#8B5CF6', { borderWidth: 1.5, dash: [4, 4] }),
        ds('HW design only ($)', hwDesignOnly, '#059669', { borderWidth: 1.5, dash: [2, 3] })
    ];

    if (isHE) {
        // SW capability component: mc_2025_he / equivsPerH100e_ratio
        var swOnly = costResults.map(function(r) {
            var sw_idx = eph_2025 / equivsPerH100e(r);  // <1 = improving
            return mc_2025 * sw_idx;
        });
        datasets.push(
            ds('SW capability only ($)', swOnly, '#D97706', { borderWidth: 1.5, dash: [6, 2] })
        );
    }

    var yTitle = isHE ? 'Production cost per AI human-equiv ($)' : 'Production cost per H100e ($)';

    var ctx = document.getElementById('aiMCEvolutionChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: yTitle, yType: 'logarithmic', yMin: yMin,
          yTickCallback: function(v) {
              if (v >= 1) return '$' + v.toFixed(0);
              if (v >= 0.01) return '$' + v.toFixed(2);
              return '$' + v.toExponential(0);
          } },
        { legendPos: 'bottom' }
    ));
}

// Chart: Robot Marginal Cost Evolution (no toggle — always per robot-HE)

function createRobotMCEvolutionChart(costResults, years) {
    if (!costResults || costResults.length === 0) return null;
    var T = CHART_THEME.colors;
    var mc_2025 = costResults[0].mc_robot.mc_total_life || 1;

    var minVal = Infinity;
    costResults.forEach(function(r) {
        var v = r.mc_robot.mc_total_life;
        if (v > 0 && v < minVal) minVal = v;
    });
    var yMin = Math.max(0.001, Math.pow(10, Math.floor(Math.log10(Math.max(minVal, 0.001)))));

    var datasets = [
        ds('Total Cost ($)', costResults.map(function(r) { return r.mc_robot.mc_total_life; }),
            T.cognitive, { borderWidth: 2.5 }),
        ds('Mfg only ($)', costResults.map(function(r) { return mc_2025 * r.mc_robot.wright_idx; }),
            '#8B5CF6', { borderWidth: 1.5, dash: [4, 4] }),
        ds('Design only ($)', costResults.map(function(r) { return mc_2025 * r.mc_robot.design_idx; }),
            '#059669', { borderWidth: 1.5, dash: [2, 3] })
    ];

    var ctx = document.getElementById('robotMCEvolutionChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yTitle: 'Production cost per robot-HE ($)', yType: 'logarithmic', yMin: yMin,
          yTickCallback: function(v) {
              if (v >= 1) return '$' + v.toFixed(0);
              if (v >= 0.01) return '$' + v.toFixed(2);
              return '$' + v.toExponential(0);
          } },
        { legendPos: 'bottom' }
    ));
}

// Chart: AI Annual MC Improvement Rate
// YoY cost improvement as multiplier. Starts at 2026.

function createAiMCImprovementChart(costResults, years) {
    if (!costResults || costResults.length < 2) return null;
    var T = CHART_THEME.colors;

    // Stash for toggle rebuilds
    _lastAiCostResults = costResults;
    _lastAiCostYears = years;

    var isHE = (aiCostMode === 'he');
    var yrs = years.slice(1);

    var totalImprove = [], wrightImprove = [], hwDesignImprove = [], swImprove = [];
    for (var i = 1; i < costResults.length; i++) {
        var prev = costResults[i - 1], curr = costResults[i];

        // Wright (manufacturing)
        var prevW = prev.mc_ai.wright_idx, currW = curr.mc_ai.wright_idx;
        wrightImprove.push((currW > 0 && prevW > 0) ? prevW / currW : 1);

        // HW design (Jones)
        var prevD = prev.mc_ai.design_idx, currD = curr.mc_ai.design_idx;
        hwDesignImprove.push((currD > 0 && prevD > 0) ? prevD / currD : 1);

        // SW capability (equivs per H100e improvement)
        var prevEph = equivsPerH100e(prev), currEph = equivsPerH100e(curr);
        var swRatio = (prevEph > 0 && currEph > 0) ? currEph / prevEph : 1;
        swImprove.push(swRatio);

        // Total: in HE mode = wright × hw_design × sw; in H100e mode = wright × hw_design
        if (isHE) {
            var prevMC = prev.mc_ai.mc_total_life / equivsPerH100e(prev);
            var currMC = curr.mc_ai.mc_total_life / equivsPerH100e(curr);
            totalImprove.push((currMC > 0 && prevMC > 0) ? prevMC / currMC : 1);
        } else {
            var prevMC2 = prev.mc_ai.mc_total_life, currMC2 = curr.mc_ai.mc_total_life;
            totalImprove.push((currMC2 > 0 && prevMC2 > 0) ? prevMC2 / currMC2 : 1);
        }
    }

    // Auto yMax – cap at 3× unless data exceeds it
    var allVals = totalImprove.concat(wrightImprove, hwDesignImprove);
    if (isHE) allVals = allVals.concat(swImprove);
    var maxVal = 1;
    allVals.forEach(function(v) { if (v > maxVal) maxVal = v; });
    var yMax = Math.min(Math.ceil(maxVal + 0.5), 3);
    if (maxVal > 3) yMax = Math.ceil(maxVal + 0.5);

    var datasets = [
        ds('Total', totalImprove, T.red, { borderWidth: 2.5 }),
        ds('Manufacturing (Wright)', wrightImprove, '#8B5CF6', { borderWidth: 1.5, dash: [4, 4] }),
        ds('HW design (Jones)', hwDesignImprove, '#059669', { borderWidth: 1.5, dash: [2, 3] })
    ];

    if (isHE) {
        datasets.push(
            ds('SW capability', swImprove, '#D97706', { borderWidth: 1.5, dash: [6, 2] })
        );
    }

    var yTitle = isHE ? 'Annual improvement per HE (×/yr)' : 'Annual improvement per H100e (×/yr)';

    var ctx = document.getElementById('aiMCImprovementChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, yrs,
        { yTitle: yTitle, yType: 'logarithmic', yMin: 1, yMax: yMax,
          yTickCallback: function(v) { return v.toFixed(v >= 10 ? 0 : 1) + '×'; } },
        { legendPos: 'bottom' }
    ));
}

// Chart: Robot Annual MC Improvement Rate (no toggle)

function createRobotMCImprovementChart(costResults, years) {
    if (!costResults || costResults.length < 2) return null;
    var T = CHART_THEME.colors;

    var yrs = years.slice(1);

    var totalImprove = [], wrightImprove = [], designImprove = [];
    for (var i = 1; i < costResults.length; i++) {
        var prev = costResults[i - 1], curr = costResults[i];

        var prevMC = prev.mc_robot.mc_total_life, currMC = curr.mc_robot.mc_total_life;
        totalImprove.push((currMC > 0 && prevMC > 0) ? prevMC / currMC : 1);

        var prevW = prev.mc_robot.wright_idx, currW = curr.mc_robot.wright_idx;
        wrightImprove.push((currW > 0 && prevW > 0) ? prevW / currW : 1);

        var prevD = prev.mc_robot.design_idx, currD = curr.mc_robot.design_idx;
        designImprove.push((currD > 0 && prevD > 0) ? prevD / currD : 1);
    }

    var maxVal = 1;
    totalImprove.concat(wrightImprove, designImprove).forEach(function(v) { if (v > maxVal) maxVal = v; });
    var yMax = Math.min(Math.ceil(maxVal + 0.5), 3);
    if (maxVal > 3) yMax = Math.ceil(maxVal + 0.5);

    var datasets = [
        ds('Total', totalImprove, T.cognitive, { borderWidth: 2.5 }),
        ds('Manufacturing (Wright)', wrightImprove, '#8B5CF6', { borderWidth: 1.5, dash: [4, 4] }),
        ds('Design (Jones)', designImprove, '#059669', { borderWidth: 1.5, dash: [2, 3] })
    ];

    var ctx = document.getElementById('robotMCImprovementChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, yrs,
        { yTitle: 'Annual improvement (×/yr)', yType: 'logarithmic', yMin: 1, yMax: yMax,
          yTickCallback: function(v) { return v.toFixed(v >= 10 ? 0 : 1) + '×'; } },
        { legendPos: 'bottom' }
    ));
}
