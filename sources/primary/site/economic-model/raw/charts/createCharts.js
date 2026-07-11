// Get region label for chart titles
function getRegionLabel() {
    var mode = typeof getRegionMode === 'function' ? getRegionMode() : 'us';
    if (mode === 'us') return 'US';
    if (mode === 'china') return 'China';
    if (mode === 'row') return 'Rest of World';
    if (mode === 'world') return 'World';
    return 'World';
}

// Update all visible chart h3 titles and Chart.js title plugins with region
function updateChartTitlesWithRegion() {
    var regionLabel = getRegionLabel();
    var containers = document.querySelectorAll('.charts-section .chart-container');
    containers.forEach(function(container) {
        var h3 = container.querySelector('h3');
        var canvas = container.querySelector('canvas');
        if (!h3 || !canvas) return;

        // Store base title and subtitle on first encounter
        if (!h3.getAttribute('data-base-title')) {
            h3.setAttribute('data-base-title', h3.textContent);
        }
        var baseTitle = h3.getAttribute('data-base-title');
        var subtitle = h3.getAttribute('data-subtitle') || '';
        // Capitalize first letter of subtitle
        if (subtitle) subtitle = subtitle.charAt(0).toUpperCase() + subtitle.slice(1);

        // Region-agnostic charts (GWP Breakdown shows all regions, energy charts
        // always represent global stocks). For these we DON'T append the region
        // label to the h3 or download title — but we still need to set the
        // Chart.js _downloadTitle/_downloadSubtitle metadata so PNG exports
        // bake in the chart title (otherwise downloads have no title at all).
        var chartId = canvas.id;
        // Cost-side charts always show WORLD totals: the cost side runs once
        // on world stocks (single global AI/robot market — see getWorldCostRun
        // in assets/app.js), so implied-investment / permit / price-cost /
        // surplus charts get no region suffix. The one regional cost-side
        // chart is taxRevenueChart (region's treaty share of permit revenue) —
        // it keeps its region label.
        var COST_SIDE_WORLD_CHART_IDS = [
            'impliedAiInvestmentChart', 'impliedRobotInvestmentChart',
            'permitRevenueChart', 'permitCostChart', 'permitPriceChart',
            'debtToGdpChart',
            'surplusDecompChart', 'surplusSplitChart', 'totalSurplusChart',
            'aiSurplusDecompChart', 'robotSurplusDecompChart',
            'aiPriceVsCostChart', 'robotPriceVsCostChart',
            'aiMCEvolutionChart', 'robotMCEvolutionChart',
            'aiMCImprovementChart', 'robotMCImprovementChart',
            'markupEvolutionChart',
            'aiScarcityChart', 'robotScarcityChart',
            'aiCounterfactualChart', 'robotCounterfactualChart',
            'leffRdChart'
        ];
        var skipRegion = (chartId === 'gwpBreakdownChart') ||
                         (COST_SIDE_WORLD_CHART_IDS.indexOf(chartId) !== -1) ||
                         (chartId === 'energyChart' || chartId === 'energyIntensityChart' ||
                          chartId === 'energyMixChart' || chartId === 'creditPricingChart' ||
                          chartId === 'energyLCOEChart' || chartId === 'energyOpcostChart' ||
                          chartId === 'energyTotalCostChart' || chartId === 'energyInvestmentChart');

        var fullTitle = skipRegion ? baseTitle : (baseTitle + ' (' + regionLabel + ')');

        // Update h3 only for region-bearing charts; energy / GWP keep their
        // hand-crafted h3 markup as-is.
        if (!skipRegion) {
            h3.innerHTML = '';
            h3.style.marginBottom = '3px';
            h3.appendChild(document.createTextNode(fullTitle));
            if (subtitle) {
                var sub = document.createElement('span');
                sub.style.cssText = 'display:block;font-size:11px;font-weight:normal;font-style:italic;color:#8a8a82;margin-top:2px;';
                sub.textContent = subtitle;
                h3.appendChild(sub);
            }
        }

        // Always store title + subtitle on the Chart.js instance — this is
        // what the PNG-download handler in index.html reads when baking the
        // header onto the exported image.
        var chartInstance = Chart.getChart(canvas);
        if (chartInstance) {
            chartInstance._downloadTitle = fullTitle;
            chartInstance._downloadSubtitle = subtitle;
        }
    });
}

// Thin dispatcher: creates/destroys all main charts
function createCharts(results, useLand, showLaborChart, showConsumptionChart, gwpBreakdown) {
    useLand = useLand || false;
    showLaborChart = showLaborChart || false;
    showConsumptionChart = showConsumptionChart || false;
    var years = results.map(function(r) { return r.year; });

    // Destroy all existing chart instances
    [outputChart, doublingTimeChart, gwpBreakdownChart, factorIncomeChart, wagesChart,
     muChart, laborChart, ellChart, laborProductivityChart, rentalCostChart,
     capitalChart, interestChart, sectorPriceChart,
     landRentChart, landUseShareChart, consumerBudgetChart, landIncomeShareChart,
     energyChart, energyIntensityChart, energyMixChart, creditPricingChart,
     energyLCOEChart, energyOpcostChart, energyTotalCostChart,
     realConsumptionChart, wageIncomeChart, ubiTransferChart,
     incomeDistChart, incomeCompChart, netWorthChart, giniChart,
     inputFactorsChart,
     surplusDecompChart, surplusSplitChart, markupEvolutionChart, aiMCEvolutionChart, robotMCEvolutionChart, permitPriceChart, taxRevenueChart,
     totalSurplusChart, aiSurplusDecompChart, robotSurplusDecompChart,
     aiPriceVsCostChart, robotPriceVsCostChart, debtToGdpChart, permitRevenueChart, permitCostChart,
     aiScarcityChart, robotScarcityChart,
     aiCounterfactualChart, robotCounterfactualChart,
     leffRdChart
    ].forEach(function(c) { if (c) c.destroy(); });

    // Store last results/gwpBreakdown for output chart toggle
    window._lastOutputResults = results;
    window._lastOutputYears = years;
    window._lastGwpBreakdown = gwpBreakdown;

    // 1. Output (check toggle state)
    var showRegions = document.getElementById('outputRegionToggle') && document.getElementById('outputRegionToggle').checked;
    outputChart = createOutputChart(results, years, gwpBreakdown, showRegions);

    // 1b. Doubling Time of Y
    doublingTimeChart = createDoublingTimeChart(results, years);

    // 2. GWP Breakdown (only visible when "Show All Regions" toggle is on)
    var gwpContainer = document.getElementById('gwpBreakdownContainer');
    if (gwpBreakdown && showRegions) {
        gwpContainer.style.display = '';
        gwpBreakdownChart = createGwpBreakdownChart(gwpBreakdown, years);
    } else {
        gwpContainer.style.display = 'none';
    }

    // 3. Factor Income Shares
    _fiCachedResults = results; _fiCachedYears = years;
    var _capitalNesting = !!(document.getElementById('capital_nesting') && document.getElementById('capital_nesting').checked);
    factorIncomeChart = createFactorIncomeChart(results, years, useLand, 'detailed');

    // 4. Wages
    wagesChart = createWagesChart(results, years);

    // 5. Automated Task Shares
    muChart = createMuChart(results, years);

    // 6. Labor Force and WAP
    var laborChartContainer = document.getElementById('laborChart').closest('.chart-container');
    if (showLaborChart) {
        laborChartContainer.style.display = '';
        laborChart = createLaborChart(results, years);
    } else {
        laborChartContainer.style.display = 'none';
    }

    // 7. Human Labor Allocation
    _ellCachedResults = results; _ellCachedYears = years;
    ellChart = createEllChart(results, years, typeof _ellMode !== 'undefined' ? _ellMode : 'abs');

    // 8. Labor Productivity
    laborProductivityChart = createLaborProductivityChart(results, years);

    // 8b. Input Factors (Human-Equivalent)
    inputFactorsChart = createInputFactorsChart(results, years);

    // 9. Rental Prices (Marginal Products) — cache results for mode toggle
    _rentalCachedResults = results;
    _rentalCachedYears = years;
    rentalCostChart = createRentalCostChart(results, years, _rentalMode);

    // 10. Capital Allocation (removed — K_Y/K_C/K_R split no longer meaningful)
    var capitalChartContainer = document.getElementById('capitalChart').closest('.chart-container');
    if (capitalChartContainer) capitalChartContainer.style.display = 'none';

    // 11. Returns to Capital
    interestChart = createInterestChart(results, years);

    // 12. Capital Efficiency
    // techChart removed

    // 13. Two-Sector Decomposition (Goods vs Services)
    var sectorPriceContainer = document.getElementById('sectorPriceContainer');
    if (results[0].P_S != null) {
        sectorPriceContainer.style.display = '';
        sectorPriceChart = createSectorPriceChart(results, years);
    } else {
        sectorPriceContainer.style.display = 'none';
    }

    // 14. Land Rents
    var landRentContainer = document.getElementById('landRentContainer');
    if (useLand && results[0].rent_per_ha) {
        landRentContainer.style.display = '';
        landRentChart = createLandRentChart(results, years);
    } else {
        landRentContainer.style.display = 'none';
    }

    // 14. Land Use
    var landUseShareContainer = document.getElementById('landUseShareContainer');
    if (useLand && results.length > 0 && results[0].physical_land) {
        landUseShareContainer.style.display = '';
        landUseShareChart = createLandUseShareChart(results, years);
    } else {
        landUseShareContainer.style.display = 'none';
    }

    // 15. Consumer Budget
    var consumerBudgetContainer = document.getElementById('consumerBudgetContainer');
    if (useLand && results[0].E_t && results[0].qc) {
        consumerBudgetContainer.style.display = '';
        var cbParams = getParams();
        var cbPctSelect = document.getElementById('consumerBudgetPctSelect');
        var cbPct = cbPctSelect ? cbPctSelect.value : 'mean';
        consumerBudgetChart = createConsumerBudgetChart(results, years, cbParams, cbPct);
        _cachedCBResults = results;
        _cachedCBYears = years;
    } else {
        consumerBudgetContainer.style.display = 'none';
        _cachedCBResults = null;
        _cachedCBYears = null;
    }

    // Household Expenditure Split (Land / Services / Goods) — after sector prices
    landIncomeShareChart = createLandIncomeShareChart(results, years);

    // Energy chart is created later in createCostSideCharts, since it needs
    // the cost-model design_idx (Jones index) for AI and robot intensity decline.

    // Real Consumption Growth per Working-Age Person
    var realConsContainer = document.getElementById('realConsumptionContainer');
    if (results[0].P_S != null && results[0].P_G != null) {
        realConsContainer.style.display = '';
        realConsumptionChart = createRealConsumptionChart(results, years);
    } else {
        realConsContainer.style.display = 'none';
    }

    // 17-18. Wage Income & UBI Transfers
    var wageIncomeContainer = document.getElementById('wageIncomeChartContainer');
    if (showConsumptionChart) {
        wageIncomeContainer.style.display = '';
        var params = getParams();
        wageIncomeChart = createWageIncomeChart(results, years);

        var ubiContainer = document.getElementById('ubiTransferChartContainer');
        var showAnyTax = params.ubi_use_cap_trade || params.tau_R > 0 || params.tau_AI > 0 || params.tau_k > 0;
        if (showAnyTax) {
            ubiContainer.style.display = '';
            var ubiMode = (typeof _ubiMode !== 'undefined') ? _ubiMode : 'perPerson';
            ubiTransferChart = createUbiTransferChart(results, years, params, ubiMode, gwpBreakdown);
            // Cache so the toggle handler can re-render without rerunning the model.
            _cachedUbiResults = results;
            _cachedUbiYears = years;
            _cachedUbiParams = params;
            _cachedUbiGwpBreakdown = gwpBreakdown;
        } else {
            ubiContainer.style.display = 'none';
        }
    } else {
        wageIncomeContainer.style.display = 'none';
        document.getElementById('ubiTransferChartContainer').style.display = 'none';
    }

    // 19-22. Income Distribution, Composition, Net Worth, Gini
    // (created by separate distribution code, just need destroy handled above)

    // Update all chart titles with region label
    updateChartTitlesWithRegion();
}

// Cost-side chart creation (called separately after cost-side computation).
// costResults are the WORLD cost-side run (world totals in every region view).
// regionCtx ({permitShare, regionYByYear}) feeds the one regional chart —
// Government Revenue by Source (createTaxRevenueChart).
function createCostSideCharts(costResults, years, regionCtx) {
    // Destroy any existing cost-side charts
    [surplusDecompChart, surplusSplitChart, markupEvolutionChart, permitPriceChart, taxRevenueChart,
     totalSurplusChart, aiSurplusDecompChart, robotSurplusDecompChart,
     aiPriceVsCostChart, robotPriceVsCostChart, aiMCEvolutionChart, robotMCEvolutionChart,
     debtToGdpChart, permitRevenueChart, permitCostChart,
     aiCounterfactualChart, robotCounterfactualChart,
     leffRdChart
    ].forEach(function(c) { if (c) c.destroy(); });

    var surplusContainer  = document.getElementById('surplusDecompContainer');
    var surplusSplitContainer = document.getElementById('surplusSplitContainer');
    var totalContainer    = document.getElementById('totalSurplusContainer');
    var markupContainer   = document.getElementById('markupEvolutionContainer');
    var aiMCContainer     = document.getElementById('aiMCEvolutionContainer');
    var robotMCContainer  = document.getElementById('robotMCEvolutionContainer');
    var aiPriceContainer  = document.getElementById('aiPriceVsCostContainer');
    var robotPriceContainer = document.getElementById('robotPriceVsCostContainer');
    var permitContainer   = document.getElementById('permitPriceContainer');
    var taxRevenueContainer = document.getElementById('taxRevenueContainer');
    var permitRevenueContainer = document.getElementById('permitRevenueContainer');
    var permitCostContainer = document.getElementById('permitCostContainer');
    var debtToGdpContainer = document.getElementById('debtToGdpContainer');
    var aiDecompContainer = document.getElementById('aiSurplusDecompContainer');
    var aiCfContainer     = document.getElementById('aiCounterfactualContainer');
    var robotCfContainer  = document.getElementById('robotCounterfactualContainer');
    var robotDecompContainer = document.getElementById('robotSurplusDecompContainer');

    var leffRdContainer = document.getElementById('leffRdContainer');

    if (!costResults || costResults.length === 0) {
        // surplusContainer and totalContainer were removed from the page;
        // null-check before touching .style on any of these.
        if (surplusContainer) surplusContainer.style.display = 'none';
        if (surplusSplitContainer) surplusSplitContainer.style.display = 'none';
        if (totalContainer) totalContainer.style.display   = 'none';
        if (markupContainer) markupContainer.style.display  = 'none';
        if (aiMCContainer) aiMCContainer.style.display = 'none';
        if (robotMCContainer) robotMCContainer.style.display = 'none';
        if (aiPriceContainer) aiPriceContainer.style.display = 'none';
        if (robotPriceContainer) robotPriceContainer.style.display = 'none';
        if (permitContainer) permitContainer.style.display  = 'none';
        if (taxRevenueContainer) taxRevenueContainer.style.display = 'none';
        if (permitRevenueContainer) permitRevenueContainer.style.display = 'none';
        if (permitCostContainer) permitCostContainer.style.display = 'none';
        if (debtToGdpContainer) debtToGdpContainer.style.display = 'none';
        if (aiDecompContainer) aiDecompContainer.style.display = 'none';
        if (robotDecompContainer) robotDecompContainer.style.display = 'none';
        if (aiCfContainer) aiCfContainer.style.display = 'none';
        if (robotCfContainer) robotCfContainer.style.display = 'none';
        if (leffRdContainer) leffRdContainer.style.display = 'none';
        return;
    }

    if (leffRdContainer) leffRdContainer.style.display = '';

    // Store cost results for slider-driven re-render
    window._costResults = costResults;
    window._costYears = years;

    // Output Decomposition (% share) — container was removed from page;
    // chart still created if container reappears, but skipped otherwise.
    if (surplusContainer) {
        surplusContainer.style.display = '';
        surplusDecompChart = createSurplusDecompChart(costResults, years);
    }

    // Surplus Decomposition (PS / CS / Tax)
    if (surplusSplitContainer) {
        surplusSplitContainer.style.display = '';
        surplusSplitChart = createSurplusSplitChart(costResults, years);
    }

    // AI Supply Chain Decomposition
    aiDecompContainer.style.display = '';
    var aiProdOnly = document.getElementById('aiDecompProdOnly');
    aiSurplusDecompChart = createAiSurplusDecompChart(costResults, years, aiProdOnly && aiProdOnly.checked);

    // Robot Supply Chain Decomposition
    robotDecompContainer.style.display = '';
    var robotProdOnly = document.getElementById('robotDecompProdOnly');
    robotSurplusDecompChart = createRobotSurplusDecompChart(costResults, years, robotProdOnly && robotProdOnly.checked);

    // Total Output Decomposition (absolute values) — container was removed
    // from the page; chart still created if container reappears, skipped otherwise.
    if (totalContainer) {
        totalContainer.style.display = '';
        var decompEndSlider = document.getElementById('totalDecompEnd');
        var decompEndYear = decompEndSlider ? parseInt(decompEndSlider.value) : 2040;
        var decompStartSlider = document.getElementById('totalDecompStart');
        var decompStartYear = decompStartSlider ? parseInt(decompStartSlider.value) : 2025;
        var filteredCR = [], filteredYrs = [];
        for (var fi = 0; fi < years.length; fi++) {
            if (years[fi] >= decompStartYear && years[fi] <= decompEndYear) {
                filteredCR.push(costResults[fi]);
                filteredYrs.push(years[fi]);
            }
        }
        totalSurplusChart = createTotalSurplusChart(filteredCR.length > 0 ? filteredCR : costResults, filteredCR.length > 0 ? filteredYrs : years);
    }

    // Government Revenue & Surplus chart was removed (confusing).
    // Container null-check kept so any stray references to permitContainer
    // don't throw if a future refactor brings it back.
    if (permitContainer) {
        permitContainer.style.display = 'none';
    }

    // Tax Revenue by Source (regional: treaty share of world permit revenue)
    if (taxRevenueContainer) {
        taxRevenueContainer.style.display = '';
        taxRevenueChart = createTaxRevenueChart(costResults, years, regionCtx);
    }

    // Permit Revenue Breakdown (AI vs Robot) — only when cap-and-trade is actually active
    var hasCapTradeRevenue = costResults.some(function(r) {
        return r.surplusTax && r.surplusTax.cap_trade_revenue > 0;
    });
    if (permitRevenueContainer) {
        if (hasCapTradeRevenue) {
            permitRevenueContainer.style.display = '';
            permitRevenueChart = createPermitRevenueChart(costResults, years);
        } else {
            permitRevenueContainer.style.display = 'none';
        }
    }

    // Cost of Permits (per AI HE / robot HE / H100e chip) — cap-and-trade only
    if (permitCostContainer) {
        if (hasCapTradeRevenue) {
            permitCostContainer.style.display = '';
            permitCostChart = createPermitCostChart(costResults, years);
        } else {
            permitCostContainer.style.display = 'none';
        }
    }

    // Permit Debt / GDP — only when cap-and-trade is actually active
    if (debtToGdpContainer) {
        if (hasCapTradeRevenue) {
            debtToGdpContainer.style.display = '';
            debtToGdpChart = createDebtToGdpChart(costResults, years);
        } else {
            debtToGdpContainer.style.display = 'none';
        }
    }

    // Markup Evolution (log scale)
    markupContainer.style.display = '';
    markupEvolutionChart = createMarkupEvolutionChart(costResults, years);

    // L_eff on R&D (L_design = L_eff × rd_alloc)
    if (leffRdContainer) {
        leffRdContainer.style.display = '';
        var leffAi = costResults.map(function(r) { return r.L_design_ai || 0; });
        var leffRobot = costResults.map(function(r) { return r.L_design_robot || 0; });
        var leffCtx = document.getElementById('leffRdChart').getContext('2d');
        leffRdChart = new Chart(leffCtx, makeChartConfig([
            ds('AI HW R&D', leffAi, '#7C3AED', { borderWidth: 2 }),
            ds('Robot R&D', leffRobot, '#F59E0B', { borderWidth: 2 })
        ], years,
            { yTitle: 'Effective Labor on R&D', yType: 'logarithmic',
              yTickCallback: function(v) { return formatTickValue(v, '', ''); } },
            { legendPos: 'bottom',
              tooltipCallback: function(ctx) {
                  var v = ctx.parsed.y;
                  if (v == null || !isFinite(v)) return ctx.dataset.label;
                  return ctx.dataset.label + ': ' + formatTickValue(v, '', '');
              } }
        ));
    }

    // AI: Price vs Cost
    aiPriceContainer.style.display = '';
    aiPriceVsCostChart = createAiPriceVsCostChart(costResults, years);

    // Robot: Price vs Cost
    robotPriceContainer.style.display = '';
    robotPriceVsCostChart = createRobotPriceVsCostChart(costResults, years);

    // MC Evolution (separate AI and Robot charts)
    if (aiMCContainer) {
        aiMCContainer.style.display = '';
        aiMCEvolutionChart = createAiMCEvolutionChart(costResults, years);
    }
    if (robotMCContainer) {
        robotMCContainer.style.display = '';
        robotMCEvolutionChart = createRobotMCEvolutionChart(costResults, years);
    }

    // MC Improvement Rate charts
    var aiImpContainer = document.getElementById('aiMCImprovementContainer');
    if (aiImpContainer) {
        aiImpContainer.style.display = '';
        if (typeof aiMCImprovementChart !== 'undefined' && aiMCImprovementChart) aiMCImprovementChart.destroy();
        aiMCImprovementChart = createAiMCImprovementChart(costResults, years);
    }
    var robotImpContainer = document.getElementById('robotMCImprovementContainer');
    if (robotImpContainer) {
        robotImpContainer.style.display = '';
        if (typeof robotMCImprovementChart !== 'undefined' && robotMCImprovementChart) robotMCImprovementChart.destroy();
        robotMCImprovementChart = createRobotMCImprovementChart(costResults, years);
    }

    // Implied AI / Robot investment (model chain spend per flow year, $ or
    // % breakdown per the shared toggleImpliedInvMode toggle in assets/app.js)
    var impliedAiContainer = document.getElementById('impliedAiInvestmentContainer');
    var impliedRobotContainer = document.getElementById('impliedRobotInvestmentContainer');
    var impliedMode = (typeof _impliedInvMode !== 'undefined') ? _impliedInvMode : 'dollar';
    if (impliedAiContainer) {
        impliedAiContainer.style.display = '';
        if (typeof impliedAiInvestmentChart !== 'undefined' && impliedAiInvestmentChart) impliedAiInvestmentChart.destroy();
        impliedAiInvestmentChart = createImpliedAiInvestmentChart(costResults, years, impliedMode);
    }
    if (impliedRobotContainer) {
        impliedRobotContainer.style.display = '';
        if (typeof impliedRobotInvestmentChart !== 'undefined' && impliedRobotInvestmentChart) impliedRobotInvestmentChart.destroy();
        impliedRobotInvestmentChart = createImpliedRobotInvestmentChart(costResults, years, impliedMode);
    }

    // Investment allocation split (endogenous mode only) — cache for mode toggle
    var investSplitContainer = document.getElementById('investmentSplitContainer');
    if (investSplitContainer) {
        var gResults = window._growthResults || null;
        _investSplitCachedResults = gResults;
        _investSplitCachedYears = years;
        if (typeof investmentSplitChart !== 'undefined' && investmentSplitChart) investmentSplitChart.destroy();
        investmentSplitChart = createInvestmentSplitChart(gResults, years, _investSplitMode);
        investSplitContainer.style.display = investmentSplitChart ? '' : 'none';
    }

    // AI: Actual vs Counterfactual (only shows if cap-and-trade produces divergence)
    if (aiCfContainer) {
        aiCounterfactualChart = createAiCounterfactualChart(costResults, years);
        aiCfContainer.style.display = aiCounterfactualChart ? '' : 'none';
    }

    // Robot: Actual vs Counterfactual
    if (robotCfContainer) {
        robotCounterfactualChart = createRobotCounterfactualChart(costResults, years);
        robotCfContainer.style.display = robotCounterfactualChart ? '' : 'none';
    }

    // Energy intensity & total consumption charts. Both share math via
    // EnergyHelpers (Jones-for-K, vintage-weighted stock averages).
    var gResultsForEnergy = window._growthResults || null;
    if (gResultsForEnergy) {
        if (typeof createEnergyIntensityChart === 'function' &&
            document.getElementById('energyIntensityChart')) {
            if (energyIntensityChart) { try { energyIntensityChart.destroy(); } catch (e) {} }
            energyIntensityChart = createEnergyIntensityChart(gResultsForEnergy, costResults, years);
            window._energyIntensityChart = energyIntensityChart;
        }
        if (typeof createEnergyChart === 'function' &&
            document.getElementById('energyChart')) {
            energyChart = createEnergyChart(gResultsForEnergy, costResults, years);
            window._energyChart = energyChart;
        }
    }
    if (typeof createEnergyMixChart === 'function' &&
        document.getElementById('energyMixChart') && gResultsForEnergy) {
        if (energyMixChart) { try { energyMixChart.destroy(); } catch (e) {} }
        var mixYears = gResultsForEnergy.map(function(r) { return r.year; });
        energyMixChart = createEnergyMixChart(gResultsForEnergy, costResults, mixYears);
        window._energyMixChart = energyMixChart;
    }
    if (typeof createEnergyInvestmentChart === 'function' &&
        document.getElementById('energyInvestmentChart') && gResultsForEnergy) {
        if (energyInvestmentChart) { try { energyInvestmentChart.destroy(); } catch (e) {} }
        var invYears = gResultsForEnergy.map(function(r) { return r.year; });
        energyInvestmentChart = createEnergyInvestmentChart(gResultsForEnergy, costResults, invYears);
        window._energyInvestmentChart = energyInvestmentChart;
    }
    if (typeof createCreditPricingChart === 'function' &&
        document.getElementById('creditPricingChart')) {
        if (creditPricingChart) { try { creditPricingChart.destroy(); } catch (e) {} }
        var permitYears = (gResultsForEnergy && gResultsForEnergy.length > 0)
            ? gResultsForEnergy.map(function(r) { return r.year; })
            : years;
        creditPricingChart = createCreditPricingChart(permitYears);
        window._creditPricingChart = creditPricingChart;
    }
    if (gResultsForEnergy) {
        if (typeof createEnergyLCOEChart === 'function' &&
            document.getElementById('energyLCOEChart')) {
            if (energyLCOEChart) { try { energyLCOEChart.destroy(); } catch (e) {} }
            energyLCOEChart = createEnergyLCOEChart(gResultsForEnergy);
            window._energyLCOEChart = energyLCOEChart;
        }
        if (typeof createEnergyOpcostChart === 'function' &&
            document.getElementById('energyOpcostChart')) {
            if (energyOpcostChart) { try { energyOpcostChart.destroy(); } catch (e) {} }
            energyOpcostChart = createEnergyOpcostChart(gResultsForEnergy);
            window._energyOpcostChart = energyOpcostChart;
        }
        if (typeof createEnergyTotalCostChart === 'function' &&
            document.getElementById('energyTotalCostChart')) {
            if (energyTotalCostChart) { try { energyTotalCostChart.destroy(); } catch (e) {} }
            energyTotalCostChart = createEnergyTotalCostChart(gResultsForEnergy);
            window._energyTotalCostChart = energyTotalCostChart;
        }
    }

    // Update titles with region label
    updateChartTitlesWithRegion();
}
