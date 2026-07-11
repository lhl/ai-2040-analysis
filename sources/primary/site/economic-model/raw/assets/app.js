// ============================================================================
// app.js — main application logic for the Economic Growth Model.
// Extracted verbatim from the former inline <script> block at the end of
// index.html for organization. Loaded (non-deferred) at the same DOM position,
// AFTER all model/, charts/, params/ and src/ scripts in <head>, so global
// dependencies and DOMContentLoaded timing are unchanged.
// ============================================================================

    // ========================================
    // Template Data for Editable Table
    // ========================================

    const TEMPLATE_YEARS = [2025,2026,2027,2028,2029,2030,2031,2032,2033,2034,2035,2036,2037,2038,2039,2040];

    // Editable rows shown in the table (6 core + 2 conditional share rows).
    //
    // IMPORTANT: the `values` arrays below are placeholders overwritten at page init by
    // window._applyPresetOverrides('scenario'), which applies SCENARIO_OVERRIDES (Plan A).
    // For rows that appear in SCENARIO_OVERRIDES / DEFAULT_OVERRIDES, the single source of
    // truth for preset defaults is those objects (near line 5746). Do NOT hand-edit the
    // `values` arrays below to change Plan A / Default World defaults — edit the overrides.
    const TEMPLATE_ROWS = [
        {
            label: "Human Equiv. AI Cognitive Workforce",
            values: null,
            derived: true, bold: true,
            compute: function(rows) {
                var a = rows["AI Copies"], b = rows["Human-equivs per AI Copy"];
                if (!a || !b) return null;
                return a.map(function(v, i) { return v * b[i]; });
            }
        },
        {
            label: "Human Equiv. Robotic Physical Workforce",
            values: null,
            derived: true, bold: true,
            compute: function(rows) {
                var a = rows["Robots"], b = rows["Human-equivs per Robot"];
                if (!a || !b) return null;
                return a.map(function(v, i) { return v * b[i]; });
            }
        },
        {
            label: "Total Compute in H100e",
            // World AI stock (raw H100e, Jan-1) from the compute supplement (-mg4 version):
            // §1.1 EUV-chain buildout + China-domestic add-on = WORLD_STOCK in
            // h100eBuildoutModel.ts = 8.6/22.4/57.1/135.2/289M (2025-2029). 2030 = the Deal2030
            // figure's NO-DEAL 2030.0 stock 537M (Default World baseline). (The Plan A preset
            // overrides 2030 with the "deal" value 489M -- see SCENARIO_OVERRIDES.)
            // 2031-2040 = WORLD_M in companyConcentrationModel.ts (§2.3), the Plan A world
            // path the §2.5 copies/speed pipeline runs on: 926M/3.16B/17B/58B then 100B->1T.
            values: ["8.6M","22.4M","57.1M","135.2M","289M","537M","926M","3.16B","17B","58B","100B","158B","251B","398B","631B","1T"]
        },
        {
            label: "Public deployment %",
            values: ["40%","50%","50%","50%","50%","95%","59%","37%","23%","14%","9%","6%","4%","2.5%","1.5%","1%"]
        },
        {
            label: "Public deployment H100e",
            values: null,
            derived: true, bold: true,
            compute: function(rows) {
                var a = rows["Total Compute in H100e"], b = rows["Public deployment %"];
                if (!a || !b) return null;
                return a.map(function(v, i) { return a[i] * (b[i] || 0.5); });
            }
        },
        {
            label: "AI Copies per H100e",
            values: ["20","17.4","15.1","13.2","11.5","10","4.6","2.1","0.96","0.44","0.20","0.17","0.15","0.13","0.12","0.10"]
        },
        {
            label: "AI Copies",
            values: null,
            derived: true, bold: true,
            compute: function(rows) {
                var a = rows["Public deployment H100e"], b = rows["AI Copies per H100e"];
                if (!a || !b) return null;
                return a.map(function(v, i) { return v * b[i]; });
            }
        },
        {
            label: "Human-equivs per AI Copy",
            values: ["0.5","0.575","0.66","0.758","0.871","1.0","2.5","6.3","16","40","100","132","174","230","303","400"]
        },
        {
            label: "Human-equivs per H100e",
            values: null,
            derived: true,
            compute: function(rows) {
                var a = rows["AI Copies per H100e"], b = rows["Human-equivs per AI Copy"];
                if (!a || !b) return null;
                return a.map(function(v, i) { return v * b[i]; });
            }
        },
        {
            label: "Robots",
            values: ["10M","11.5M","13.5M","16M","19M","23M","35M","65M","150M","400M","1B","3B","10B","25B","45B","70B"]
        },
        {
            label: "Human-equivs per Robot",
            values: ["1.0","1.1","1.2","1.3","1.4","1.5","1.7","1.9","2.1","2.3","2.5","2.7","2.9","3.2","3.5","4.0"]
        },
        {
            label: "Cognitive Automation Frontier",
            bold: true,
            values: ["4%","9.25%","14.5%","19.75%","25%","27%","41.4%","55.8%","70.2%","84.6%","99%","99.2%","99.4%","99.5%","99.7%","99.9%"]
        },
        {
            label: "Physical Automation Frontier",
            bold: true,
            values: ["2%","3%","3%","4%","4%","5%","15%","30%","48%","65%","80%","98%","99%","99%","99%","99%"]
        },
    ];

    // Share rows for each country mode
    const US_SHARE_ROWS = [
        {
            label: "US Share of Compute",
            values: ["75%","75%","75%","75%","75%","75%","74%","73%","72%","71%","70%","69%","69%","68%","67%","66%"]
        },
        {
            label: "US Share of Robots",
            values: ["15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%","15%"]
        }
    ];

    const CHINA_SHARE_ROWS = [
        {
            label: "China Share of Compute",
            values: ["12%","11.6%","11.2%","10.8%","10.4%","10%","11%","12%","13%","14%","15%","16%","17%","18%","19%","20%"]
        },
        {
            label: "China Share of Robots",
            values: ["70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%","70%"]
        }
    ];

    // All share rows combined (always in table; visibility toggled by mode)
    const ALL_SHARE_ROWS = US_SHARE_ROWS.concat(CHINA_SHARE_ROWS);

    // Snapshot of hardcoded default values for Reset Defaults
    var DEFAULT_VALUES = {};
    TEMPLATE_ROWS.concat(ALL_SHARE_ROWS).forEach(function(row) {
        if (row.values) DEFAULT_VALUES[row.label] = row.values.slice();
    });

    // Table layout: defines rendering order with section/subsection headers
    const TABLE_LAYOUT = [
        { section: 'AI' },
        { label: 'Human Equiv. AI Cognitive Workforce' },
        { subsection: 'Quantity' },
        { label: 'Total Compute in H100e' },
        { label: 'Public deployment %' },
        { label: 'Public deployment H100e' },
        { label: 'AI Copies per H100e' },
        { label: 'AI Copies' },
        { subsection: 'Efficiency' },
        { label: 'Human-equivs per AI Copy' },
        { label: 'Human-equivs per H100e' },
        { subsection: 'Capability' },
        { label: 'Cognitive Automation Frontier' },
        { subsection: 'Share' },
        { label: 'US Share of Compute' },
        { label: 'China Share of Compute' },
        { section: 'Robotics' },
        { label: 'Human Equiv. Robotic Physical Workforce' },
        { subsection: 'Quantity' },
        { label: 'Robots' },
        { subsection: 'Efficiency' },
        { label: 'Human-equivs per Robot' },
        { subsection: 'Capability' },
        { label: 'Physical Automation Frontier' },
        { subsection: 'Share' },
        { label: 'US Share of Robots' },
        { label: 'China Share of Robots' },
    ];

    // Background defaults — drawn from region param files (mutable for CSV overlay)
    var BACKGROUND_DEFAULTS_US = JSON.parse(JSON.stringify(PARAMS_US.background));
    var BACKGROUND_DEFAULTS_GLOBAL = JSON.parse(JSON.stringify(PARAMS_WORLD.background));
    var BACKGROUND_DEFAULTS_CHINA = JSON.parse(JSON.stringify(PARAMS_CHINA.background));

    // Compute RoW defaults = Global - US - China
    function computeRoWDefaults() {
        var row = {};
        var keys = ["Human Working Age Population", "Human Labor Force", "Output", "Capital"];
        keys.forEach(function(key) {
            var g = BACKGROUND_DEFAULTS_GLOBAL[key].map(function(v) { return parseCell(v); });
            var u = BACKGROUND_DEFAULTS_US[key].map(function(v) { return parseCell(v); });
            var c = BACKGROUND_DEFAULTS_CHINA[key].map(function(v) { return parseCell(v); });
            row[key] = g.map(function(v, i) { return Math.max(0, v - u[i] - c[i]); });
        });
        return row;
    }

    function getRegionMode() {
        var radios = document.querySelectorAll('input[name="regionMode"]');
        for (var i = 0; i < radios.length; i++) {
            if (radios[i].checked) return radios[i].value;
        }
        return 'us';
    }

    function isUSMode() {
        return getRegionMode() === 'us';
    }

    function isChinaMode() {
        return getRegionMode() === 'china';
    }

    function isCountryMode() {
        var m = getRegionMode();
        return m === 'us' || m === 'china' || m === 'row';
    }

    // ========================================
    // World-level cost side & permit-revenue distribution
    // ========================================
    // The AI/robot investment + permit computation happens ONCE at the WORLD
    // level (see getWorldCostRun inside _runModelCoreInner): the chip/robot
    // chain is a single global market, and the Wright's-Law / Jones learning
    // curves plus the markup calibration to the compute supplement's Part 1
    // capex are world quantities. Regions do NOT get their own scaled
    // cost-side runs — a region only receives its treaty share of the world
    // cap-and-trade permit revenue:
    var PERMIT_REVENUE_SPLIT = {
        us: 0.35,
        // Romeo quoted 35/25/45 (sums to 105%); the story footnote says
        // 35/20/45. Using 20% for China so the shares sum to 1.0 —
        // TODO(romeo): confirm the China share.
        china: 0.20,
        row: 0.45,
        world: 1.0
    };

    // Return the active region's parameter object.
    // 'row' and 'world' both use PARAMS_WORLD (RoW is modeled as a residual using world-avg params;
    // World is displayed as a sum aggregation over US+China+RoW).
    function getRegionParams() {
        var mode = getRegionMode();
        if (mode === 'us') return PARAMS_US;
        if (mode === 'china') return PARAMS_CHINA;
        return PARAMS_WORLD;
    }


    // Check if land mode is enabled
    function isLandMode() {
        return document.getElementById('useLand').checked;
    }

    // Check if endogenous labor supply is enabled


    // Check if taxation is enabled
    function isTaxationMode() {
        return document.getElementById('useTaxation').checked;
    }

    // Check if predicted output mode is enabled
    function isPredictedOutputMode() {
        return document.getElementById('usePredictedOutput').checked;
    }

    // Check if income distribution mode is enabled
    function isIncomeDistributionMode() {
        return document.getElementById('useIncomeDistribution').checked;
    }

    // ========================================
    // R&D ALLOCATION CURVE WIDGETS (% of L_eff → Jones design)
    // ========================================
    // Defaults: AI R&D starts ~0.01% of L_eff, up 2× by 2030, down 20× by 2035, down 10× more by 2040
    // Robot R&D starts ~0.005%, similar pattern but different levels
    var rdAllocWidgets = { ai: null, robot: null };

    // We need TEMPLATE_ROWS entries for the CurveWidget to sync with.
    // Add placeholder rows if they don't exist yet.
    (function() {
        function ensureRow(label, defaultAnchors) {
            if (typeof TEMPLATE_ROWS === 'undefined') return;
            var existing = TEMPLATE_ROWS.find(function(r) { return r.label === label; });
            if (!existing) {
                // Exponential interpolation between anchor points to fill all years
                var vals = [];
                var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [];
                for (var i = 0; i < years.length; i++) {
                    var y = years[i];
                    if (y <= defaultAnchors[0][0]) { vals.push(String(defaultAnchors[0][1])); continue; }
                    if (y >= defaultAnchors[defaultAnchors.length-1][0]) { vals.push(String(defaultAnchors[defaultAnchors.length-1][1])); continue; }
                    for (var j = 0; j < defaultAnchors.length - 1; j++) {
                        if (y >= defaultAnchors[j][0] && y <= defaultAnchors[j+1][0]) {
                            var t = (y - defaultAnchors[j][0]) / (defaultAnchors[j+1][0] - defaultAnchors[j][0]);
                            vals.push(String(defaultAnchors[j][1] * Math.pow(defaultAnchors[j+1][1] / defaultAnchors[j][1], t)));
                            break;
                        }
                    }
                }
                TEMPLATE_ROWS.push({ label: label, values: vals });
            }
        }
        // AI HW R&D: peaks ~0.1% around 2032 as AI R&D spending surges, then collapses as AI automates design
        ensureRow('L_eff on HW R&D (%)', [[2025, 0.025], [2030, 0.05], [2032, 0.1], [2035, 0.005], [2040, 0.000025]]);
        // Robot R&D: 4× by 2030, 20× by 2032, then collapses
        ensureRow('L_eff on Robot R&D (%)', [[2025, 0.01], [2030, 0.04], [2032, 0.25], [2035, 0.02], [2040, 0.0002]]);
    })();

    function buildRdAllocWidgets() {
        rdAllocWidgets.ai = CurveWidget.create({
            containerId: 'rdAllocWidget-ai',
            label: 'L_eff on HW R&D (%)',
            defaultAnchorYears: [2025, 2030, 2032, 2035, 2040],
            defaultMethod: 'exponential',
            logScale: true,
            onChange: function() { /* values auto-synced to TEMPLATE_ROWS */ }
        });
        rdAllocWidgets.robot = CurveWidget.create({
            containerId: 'rdAllocWidget-robot',
            label: 'L_eff on Robot R&D (%)',
            defaultAnchorYears: [2025, 2030, 2032, 2035, 2040],
            defaultMethod: 'exponential',
            logScale: true,
            onChange: function() { /* values auto-synced to TEMPLATE_ROWS */ }
        });
    }

    function readRdAllocTable() {
        // Read interpolated values from CurveWidgets (in % units)
        var ai = rdAllocWidgets.ai ? rdAllocWidgets.ai.getValues() : [];
        var robot = rdAllocWidgets.robot ? rdAllocWidgets.robot.getValues() : [];
        // Fallback defaults if widgets not yet initialized
        if (ai.length === 0) {
            for (var i = 0; i < TEMPLATE_YEARS.length; i++) ai.push(0.025);
        }
        if (robot.length === 0) {
            for (var i = 0; i < TEMPLATE_YEARS.length; i++) robot.push(0.01);
        }
        return { ai: ai, robot: robot };
    }

    // Auto-update λ/(1-φ) display in cost-side grid
    window.updateCostSideLambdaPhi = function() {
        var la = parseFloat((document.getElementById('cs_design_lambda_ai') || {}).value) || 0.05;
        var pa = parseFloat((document.getElementById('cs_design_phi_ai') || {}).value) || 0.9;
        var lr = parseFloat((document.getElementById('cs_design_lambda_robot') || {}).value) || 0.2;
        var pr = parseFloat((document.getElementById('cs_design_phi_robot') || {}).value) || 0.933;
        var ra = document.getElementById('cs_ratio_ai');
        var rr = document.getElementById('cs_ratio_robot');
        if (ra) ra.textContent = (1 - pa) > 0.001 ? (la / (1 - pa)).toFixed(1) : '∞';
        if (rr) rr.textContent = (1 - pr) > 0.001 ? (lr / (1 - pr)).toFixed(1) : '∞';
    };

    // Get cost-side parameters from inputs
    function getCostSideParams() {
        var el = function(id) { var e = document.getElementById(id); return e ? parseFloat(e.value) : undefined; };

        // Read keypoint arrays from rate tables (6 values)
        function readRateRow(prefix) {
            var arr = [];
            for (var i = 0; i < 6; i++) {
                var e = document.getElementById(prefix + i);
                arr.push(e ? parseFloat(e.value) || 0 : 0);
            }
            return arr;
        }

        // Read s_dom tables (2 layers × 6 keypoints)
        function readSdomBlock(chainPrefix) {
            var block = [];
            for (var a = 0; a < 2; a++) {
                var row = [];
                for (var k = 0; k < 6; k++) {
                    var v = el(chainPrefix + a + '_' + k);
                    row.push(v != null && !isNaN(v) ? v : 0);
                }
                block.push(row);
            }
            return block;
        }

        // Read markup mode from toggle
        var markupModeEl = document.getElementById('cs_markup_mode');
        var markupMode = markupModeEl ? markupModeEl.value : 'simple';

        return {
            // Markup mode: 'simple' (direct trajectories) or 'advanced' (Atkeson-Burstein)
            markup_mode: markupMode,

            // Direct markup trajectories (used in simple mode)
            mu_direct_ai:    readSdomBlock('cs_mu_ai_'),
            mu_direct_robot: readSdomBlock('cs_mu_robot_'),

            // Market concentration
            ai_s_dom:    readSdomBlock('cs_ai_sdom_'),
            robot_s_dom: readSdomBlock('cs_robot_sdom_'),

            // Layer substitutability (per-layer, time-varying)
            ai_sigma_across:    readSdomBlock('cs_ai_sa_'),
            robot_sigma_across: readSdomBlock('cs_robot_sa_'),

            // Atkeson-Burstein σ_within (per-layer, time-varying)
            ai_sigma_within:    readSdomBlock('cs_ai_sw_'),
            robot_sigma_within: readSdomBlock('cs_robot_sw_'),

            // Cumulative production & depreciation
            cumQ_ai_2025:    el('cs_cumQ_ai_2025') || COST_SIDE_DEFAULTS.cumQ_ai_2025,
            cumQ_robot_2025: el('cs_cumQ_robot_2025') || COST_SIDE_DEFAULTS.cumQ_robot_2025,
            delta_ai:        el('cs_delta_ai') || COST_SIDE_DEFAULTS.delta_ai,
            delta_robot:     el('cs_delta_robot') || COST_SIDE_DEFAULTS.delta_robot,

            // Robot chain markup floor (hardcoded)
            mu_chain_robot_floor: COST_SIDE_DEFAULTS.mu_chain_robot_floor,

            // Tax & cap-and-trade
            tau_labor:        el('cs_tau_labor') != null ? el('cs_tau_labor') : COST_SIDE_DEFAULTS.tau_labor,
            tau_ps:           el('cs_tau_ps') || COST_SIDE_DEFAULTS.tau_ps,
            tau_gst:          el('cs_tau_gst') != null ? el('cs_tau_gst') : COST_SIDE_DEFAULTS.tau_gst,
            cap_trade_active:  !!(document.getElementById('cs_cap_trade') && document.getElementById('cs_cap_trade').checked),
            cap_trade_start:   el('cs_cap_start') || COST_SIDE_DEFAULTS.cap_trade_start,
            tax_phaseout_offset: el('cs_tax_phaseout_offset') != null ? el('cs_tax_phaseout_offset') : COST_SIDE_DEFAULTS.tax_phaseout_offset,
            // η(t) auction-efficiency trajectory: two editable anchors, linear
            // between, clamped outside (see auctionEfficiencyAt in costSide.js).
            auction_eff_keypoints: [2032, 2040],
            auction_eff_values: [
                el('cs_auction_eff_2032') != null ? el('cs_auction_eff_2032') : COST_SIDE_DEFAULTS.auction_eff_values[0],
                el('cs_auction_eff_2040') != null ? el('cs_auction_eff_2040') : COST_SIDE_DEFAULTS.auction_eff_values[1]
            ],

            // Scarcity (convex capacity adjustment)
            scarcity_delta_ai:    readSdomBlock('cs_ai_delta_'),
            scarcity_delta_robot: readSdomBlock('cs_robot_delta_'),
            scarcity_kappa: el('cs_scar_kappa') || 4.0,
            scarcity_psi:   el('cs_scar_psi') || 1.1,

            // Initial 2025 utilization [Mfg, Design]
            util_ai_2025:    [el('cs_util_ai_mfg') || 0.25, el('cs_util_ai_design') || 0.50],
            util_robot_2025: [el('cs_util_robot_mfg') || 0.25, el('cs_util_robot_design') || 0.25],

            // Labor & capital costs (lifetime, per unit) [Mfg, Design]
            mc_ai_2025:    el('cs_mc_ai') || 5000,
            mc_robot_2025: el('cs_mc_robot') || 50000,

            // Wright's Law + Jones design cost decline
            b_ai_mfg:              el('cs_b_ai_mfg') || 0.10,
            b_robot_mfg:           el('cs_b_robot_mfg') || 0.20,
            design_base_rate_ai:   el('cs_design_base_rate_ai') || 0.26,
            design_base_rate_robot: el('cs_design_base_rate_robot') || 0.05,
            design_lambda_ai:      el('cs_design_lambda_ai') != null ? el('cs_design_lambda_ai') : 0.05,
            design_lambda_robot:   el('cs_design_lambda_robot') != null ? el('cs_design_lambda_robot') : 0.20,
            design_phi_ai:         el('cs_design_phi_ai') != null ? el('cs_design_phi_ai') : 0.90,
            design_phi_robot:      el('cs_design_phi_robot') != null ? el('cs_design_phi_robot') : 0.933
        };
    }

    // Toggle between simple (direct markup) and advanced (Atkeson-Burstein + scarcity) modes
    function setMarkupMode(mode) {
        var simpleDiv = document.getElementById('cs-simple-mode');
        var advancedDiv = document.getElementById('cs-advanced-mode');
        var scarcityParams = document.getElementById('cs-scarcity-params');
        var modeInput = document.getElementById('cs_markup_mode');
        var indicator = document.getElementById('cs-mode-indicator');
        if (simpleDiv) simpleDiv.style.display = (mode === 'simple') ? '' : 'none';
        if (advancedDiv) advancedDiv.style.display = (mode === 'advanced') ? '' : 'none';
        if (scarcityParams) scarcityParams.style.display = (mode === 'advanced') ? '' : 'none';
        if (modeInput) modeInput.value = mode;
        if (indicator) {
            indicator.textContent = (mode === 'simple')
                ? '\u2014 direct \u03bc trajectories'
                : '\u2014 Atkeson-Burstein + scarcity';
        }
        // Update tab-view toggle button active states
        var toggleBtns = document.querySelectorAll('#tab-cost-side .r-mode-toggle .r-mode-btn');
        toggleBtns.forEach(function(btn) {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
        });
        // Sync side-panel radio buttons
        var radios = document.querySelectorAll('input[name="cs_markup_mode_radio"]');
        radios.forEach(function(r) { r.checked = (r.value === mode); });
        // Style the radio labels
        var lblSimple = document.getElementById('cs-mode-label-simple');
        var lblAdvanced = document.getElementById('cs-mode-label-advanced');
        if (lblSimple) {
            lblSimple.style.background = (mode === 'simple') ? '#555' : '#fff';
            lblSimple.style.color = (mode === 'simple') ? '#fff' : '#444';
            lblSimple.style.borderColor = (mode === 'simple') ? '#555' : '#ccc';
            var sub = lblSimple.querySelector('span:last-child');
            if (sub) sub.style.color = (mode === 'simple') ? '#ccc' : '#888';
        }
        if (lblAdvanced) {
            lblAdvanced.style.background = (mode === 'advanced') ? '#555' : '#fff';
            lblAdvanced.style.color = (mode === 'advanced') ? '#fff' : '#444';
            lblAdvanced.style.borderColor = (mode === 'advanced') ? '#555' : '#ccc';
            var sub2 = lblAdvanced.querySelector('span:last-child');
            if (sub2) sub2.style.color = (mode === 'advanced') ? '#ccc' : '#888';
        }
    }
    window.setMarkupMode = setMarkupMode;
    // Initialize side-panel radio label styling on load
    document.addEventListener('DOMContentLoaded', function() { setMarkupMode('simple'); });

    // Update derived cells (placeholder for future UI additions)
    function updateLearningRateDerived() {
        // Unified CES cost decline weights — read from HTML inputs.
    }

    // Read a 3-anchor citizen-dividend share series (2032 / 2035 / 2040) from the
    // side panel and interpolate linearly into a 16-element per-year array indexed
    // by (year - 2025). Returns an array of length 16.
    //   y < 2032        → clamped to v_2032
    //   2032 ≤ y ≤ 2035 → linear interp from v_2032 to v_2035
    //   2035 < y ≤ 2040 → linear interp from v_2035 to v_2040
    //   y > 2040        → clamped to v_2040
    function readUbiShareSeries(prefix) {
        var v32 = parseFloat((document.getElementById(prefix + '_2032') || {}).value) || 0;
        var v35 = parseFloat((document.getElementById(prefix + '_2035') || {}).value) || 0;
        var v40 = parseFloat((document.getElementById(prefix + '_2040') || {}).value) || 0;
        var out = new Array(16);
        for (var i = 0; i < 16; i++) {
            var y = 2025 + i;
            if (y <= 2032) out[i] = v32;
            else if (y <= 2035) out[i] = v32 + (v35 - v32) * (y - 2032) / 3;
            else if (y <= 2040) out[i] = v35 + (v40 - v35) * (y - 2035) / 5;
            else out[i] = v40;
        }
        return out;
    }

    // Get parameters from inputs
    function getParams() {
        const params = {
            alpha: parseFloat(document.getElementById('alpha').value),
            eps: parseFloat(document.getElementById('eps').value),
            sig_c: parseFloat(document.getElementById('sig_c').value),
            sig_p: parseFloat(document.getElementById('sig_p').value),
            kappa: parseFloat(document.getElementById('kappa').value),
            omega: parseFloat(document.getElementById('omega').value),
            theta: parseFloat(document.getElementById('theta').value),
            psi: parseFloat(document.getElementById('psi').value),
            // Depreciation rates
            delta_K: parseFloat(document.getElementById('delta_K').value),
            delta_C: parseFloat(document.getElementById('delta_C').value),
            delta_R: parseFloat(document.getElementById('delta_R').value),
            sigma_K: parseFloat(document.getElementById('sigma_K').value),
            // TFP convergence multiplier (AI-driven productivity diffusion).
            // A(t) = A_base × multiplier ^ w(t), w(t) = avg(f_c, f_p) ∈ [0,1].
            tfp_convergence: (function() {
                var el = document.getElementById('tfp_convergence');
                var v = el ? parseFloat(el.value) : 1.0;
                return (isFinite(v) && v >= 1) ? v : 1.0;
            })(),
            // Two-sector decomposition (goods vs services)
            theta_S: parseFloat(document.getElementById('theta_S').value) || 0.80,
            theta_G: parseFloat(document.getElementById('theta_G').value) || 0.40,
            eta_sector: parseFloat(document.getElementById('eta_sector').value) || 0.5,
            a_services: parseFloat(document.getElementById('a_services').value) || 0.77
        };

        if (isLandMode()) {
            params.land_exp_share = parseFloat(document.getElementById('land_exp_share').value);
            params.protect_wilderness = parseFloat(document.getElementById('protect_wilderness').value);
            params.land_dereg_year = parseInt(document.getElementById('land_dereg_year').value);
            params.protect_commercial = parseFloat(document.getElementById('protect_commercial').value);
            params.commercial_exp_year = parseInt(document.getElementById('commercial_exp_year').value);
            params.commercial_exp_multiple = parseFloat(document.getElementById('commercial_exp_multiple').value);
            params.beta = {};
            params.eta_D = {};
            params.eta_S = {};
            for (var c = 0; c < LAND_ENDOGENOUS_CATEGORIES.length; c++) {
                var cat = LAND_ENDOGENOUS_CATEGORIES[c];
                params.beta[cat] = parseFloat(document.getElementById('beta_' + cat).value);
                params.eta_D[cat] = parseFloat(document.getElementById('eta_D_' + cat).value);
                params.eta_S[cat] = parseFloat(document.getElementById('eta_S_' + cat).value);
            }
            params.land_cap_rate = parseFloat(document.getElementById('land_cap_rate').value) / 100 || 0.04;
        }

        if (isTaxationMode()) {
            params.ubi_use_cap_trade = !!(document.getElementById('ubi_use_cap_trade') && document.getElementById('ubi_use_cap_trade').checked);
            params.tau_k = parseFloat(document.getElementById('tau_k').value);
            params.tau_AI = parseFloat(document.getElementById('tau_AI').value);
            params.tau_R = parseFloat(document.getElementById('tau_R').value);
            params.ubi_start_year = parseInt(document.getElementById('ubi_start_year').value);
        } else {
            // Default to zero taxes
            params.ubi_use_cap_trade = false;
            params.tau_k = 0;
            params.tau_AI = 0;
            params.tau_R = 0;
            params.ubi_start_year = 9999;
        }

        if (isPredictedOutputMode()) {
            params.savings_rate = parseFloat(document.getElementById('savings_rate').value);
            params.endogenous_savings = document.getElementById('endogenous_savings').checked;
            params.endogenous_quantities = document.getElementById('useEndogQuantities').checked;
            params.endogenous_quantities = document.getElementById('useEndogQuantities').checked;
            params.savings_eta = parseFloat(document.getElementById('savings_eta').value) || 0.8;
            params.initial_KY_ratio = parseFloat(document.getElementById('initial_KY_ratio').value);
            // Endogenous savings: s(r) = s_base * (r/r_base)^eta, always active in predicted-output mode
        }

        if (isIncomeDistributionMode()) {
            // Read empirical CDF breakpoints for each asset class
            // Each is [L(0.01), L(0.25), L(0.50), L(0.75), L(0.90), L(0.99), L(0.999)]
            params.cdf_wage = [
                parseFloat(document.getElementById('cdf_wage_1').value),
                parseFloat(document.getElementById('cdf_wage_25').value),
                parseFloat(document.getElementById('cdf_wage_50').value),
                parseFloat(document.getElementById('cdf_wage_75').value),
                parseFloat(document.getElementById('cdf_wage_90').value),
                parseFloat(document.getElementById('cdf_wage_99').value),
                parseFloat(document.getElementById('cdf_wage_999').value)
            ];
            params.cdf_capital = [
                parseFloat(document.getElementById('cdf_capital_1').value),
                parseFloat(document.getElementById('cdf_capital_25').value),
                parseFloat(document.getElementById('cdf_capital_50').value),
                parseFloat(document.getElementById('cdf_capital_75').value),
                parseFloat(document.getElementById('cdf_capital_90').value),
                parseFloat(document.getElementById('cdf_capital_99').value),
                parseFloat(document.getElementById('cdf_capital_999').value)
            ];
            params.cdf_ai = [
                parseFloat(document.getElementById('cdf_ai_1').value),
                parseFloat(document.getElementById('cdf_ai_25').value),
                parseFloat(document.getElementById('cdf_ai_50').value),
                parseFloat(document.getElementById('cdf_ai_75').value),
                parseFloat(document.getElementById('cdf_ai_90').value),
                parseFloat(document.getElementById('cdf_ai_99').value),
                parseFloat(document.getElementById('cdf_ai_999').value)
            ];
            params.cdf_robot = [
                parseFloat(document.getElementById('cdf_robot_1').value),
                parseFloat(document.getElementById('cdf_robot_25').value),
                parseFloat(document.getElementById('cdf_robot_50').value),
                parseFloat(document.getElementById('cdf_robot_75').value),
                parseFloat(document.getElementById('cdf_robot_90').value),
                parseFloat(document.getElementById('cdf_robot_99').value),
                parseFloat(document.getElementById('cdf_robot_999').value)
            ];
            params.cdf_land = [
                parseFloat(document.getElementById('cdf_land_1').value),
                parseFloat(document.getElementById('cdf_land_25').value),
                parseFloat(document.getElementById('cdf_land_50').value),
                parseFloat(document.getElementById('cdf_land_75').value),
                parseFloat(document.getElementById('cdf_land_90').value),
                parseFloat(document.getElementById('cdf_land_99').value),
                parseFloat(document.getElementById('cdf_land_999').value)
            ];
            // Income multiplier curves for distribution charts
            var _mp = [5, 10, 25, 50, 75, 90, 95, 99, 99.9];
            function readMults(prefix) {
                var pctIds = ['5','10','25','50','75','90','95','99','999'];
                return { pcts: _mp, vals: pctIds.map(function(s) { return parseFloat(document.getElementById(prefix + s).value) || 0; }) };
            }
            params.mult_wage = readMults('mult_wage_');
            params.mult_capital = readMults('mult_capital_');
            params.mult_ai = readMults('mult_ai_');
            params.mult_robot = readMults('mult_robot_');
            params.mult_land = readMults('mult_land_');

            // Distribution always reads tax/citizen-dividend params (independent of taxation toggle)
            params.dist_non_worker_factor = parseFloat(document.getElementById('dist_non_worker_factor').value);
            params.dist_ubi_use_cap_trade = !!(document.getElementById('ubi_use_cap_trade') && document.getElementById('ubi_use_cap_trade').checked);
            params.dist_tau_k = parseFloat(document.getElementById('tau_k').value);
            params.dist_tau_AI = parseFloat(document.getElementById('tau_AI').value);
            params.dist_tau_R = parseFloat(document.getElementById('tau_R').value);
            params.dist_ubi_start_year = parseInt(document.getElementById('ubi_start_year').value);
            // Citizen-dividend allocation shares: read 3-anchor series (2032/2035/2040)
            // and interpolate linearly to a 16-year array indexed by (year - 2025).
            params.dist_ubi_share_us            = readUbiShareSeries('ubi_share_us');
            params.dist_ubi_share_china         = readUbiShareSeries('ubi_share_china');
            params.dist_ubi_share_row           = readUbiShareSeries('ubi_share_row');
            params.dist_ubi_share_us_foreign    = readUbiShareSeries('ubi_share_us_foreign');
            params.dist_ubi_share_china_foreign = readUbiShareSeries('ubi_share_china_foreign');

            // LFP model parameters
            params.lfp_target = parseFloat(document.getElementById('lfp_target').value);
            params.beta_w = parseFloat(document.getElementById('beta_w').value) || 0.4;
            params.beta_u = parseFloat(document.getElementById('beta_u').value) || 1.5;
            // Convert Frisch elasticity to logistic steepness
            params.frisch_elasticity = 0.1; // legacy default
            params.logistic_s = 3.0; // legacy, kept for backward compat
            params.k_ubi = params.beta_u || 1.5; // legacy alias
            params.labor_damp = parseFloat(document.getElementById('labor_damp').value);
        }

        return params;
    }

    // ========================================
    // CSV Parsing
    // ========================================

    function parseCell(x) {
        if (x === null || x === undefined || x === '') return NaN;

        const s = String(x).trim();
        if (s === '' || s.toLowerCase() === 'nan') return NaN;

        // Percentage
        if (s.endsWith('%')) {
            return parseFloat(s.slice(0, -1)) / 100.0;
        }

        // Remove $ and commas
        let s2 = s.replace(/\$/g, '').replace(/,/g, '').trim();

        // Match number with optional suffix
        const match = s2.match(/^([-+]?\d*\.?\d+)([KMBT])?$/i);
        if (match) {
            let num = parseFloat(match[1]);
            const suf = match[2];
            if (suf) {
                const mult = { 'K': 1e3, 'M': 1e6, 'B': 1e9, 'T': 1e12 };
                num *= mult[suf.toUpperCase()];
            }
            return num;
        }

        return parseFloat(s2);
    }

    function parseCSV(csvText) {
        const result = Papa.parse(csvText, {
            header: false,
            skipEmptyLines: false
        });

        const rows = result.data;
        if (rows.length === 0) {
            throw new Error("Empty CSV file");
        }

        // First row should be headers with years
        const headerRow = rows[0];
        const yearCols = [];
        const years = [];

        for (let i = 0; i < headerRow.length; i++) {
            const val = String(headerRow[i]).trim();
            if (/^\d{4}$/.test(val)) {
                yearCols.push(i);
                years.push(parseInt(val));
            }
        }

        if (years.length === 0) {
            throw new Error("No year columns found in the header row");
        }

        // Build label to series map
        const labelToSeries = {};
        for (let r = 1; r < rows.length; r++) {
            const row = rows[r];
            if (!row || !row[0]) continue;

            const label = String(row[0]).trim();
            if (!label) continue;

            const series = yearCols.map(i => parseCell(row[i]));
            labelToSeries[label] = series;
        }

        // Column name mappings (new template names -> internal names)
        // Support both old format and new simplified format
        const columnMappings = {
            // Human labor
            "Human Labor Force": "H",
            "US Human Labor Force": "H",
            // Working age population (for endogenous labor supply)
            "Human Working Age Population": "WorkingAgePop",
            // AI/Robot component rows
            "Total Compute in H100e": "total_compute_h100e",
            "Public deployment %": "inference_pct",
            "Public deployment H100e": "inference_compute_h100e",
            "AI Copies per H100e": "copies_per_h100e",
            "AI Copies": "ai_copies",
            "Human-equivs per AI Copy": "equivs_per_ai",
            "Robots": "robots",
            "Human-equivs per Robot": "equivs_per_robot",
            // AI/Robot aggregate (backwards compat with old CSVs)
            "AI Cognitive": "AI_cog_direct",
            "US AI cognitive": "AI_cog_direct",
            "Robotic Physical": "R_phys_direct",
            "US RObotic physical": "R_phys_direct",
            // Output
            "Output": "Y",
            "US Economy": "Y",
            // Capital
            "Capital": "K",
            "US 'Normal' Capital": "K",
            // Cognitive automation frontier
            "Cognitive Automation Frontier": "bar_auto_c",
            "% of cognitive jobs that can be automated": "bar_auto_c",
            // Physical automation frontier
            "Physical Automation Frontier": "bar_auto_p",
            "% of physical jobs that can be automated": "bar_auto_p",
            // US share rows
            "US Share of Compute": "us_share_compute",
            "US Share of Robots": "us_share_robots"
        };

        // Map labels to internal names
        const mappedSeries = {};
        for (const [label, series] of Object.entries(labelToSeries)) {
            if (columnMappings[label]) {
                mappedSeries[columnMappings[label]] = series;
            }
        }

        // Compute AI_cog and R_phys from component rows if available, else use direct
        if (mappedSeries["ai_copies"] && mappedSeries["equivs_per_ai"]) {
            mappedSeries["AI_cog"] = mappedSeries["ai_copies"].map(function(v, i) {
                return v * mappedSeries["equivs_per_ai"][i];
            });
        } else if (mappedSeries["AI_cog_direct"]) {
            mappedSeries["AI_cog"] = mappedSeries["AI_cog_direct"];
        }
        if (mappedSeries["robots"] && mappedSeries["equivs_per_robot"]) {
            mappedSeries["R_phys"] = mappedSeries["robots"].map(function(v, i) {
                return v * mappedSeries["equivs_per_robot"][i];
            });
        } else if (mappedSeries["R_phys_direct"]) {
            mappedSeries["R_phys"] = mappedSeries["R_phys_direct"];
        }

        // Check required fields
        const requiredFields = ["H", "AI_cog", "R_phys", "Y", "K", "bar_auto_c", "bar_auto_p"];
        const missingFields = requiredFields.filter(f => !mappedSeries[f]);

        if (missingFields.length > 0) {
            throw new Error(`Missing required rows. Please ensure your CSV has: Human Labor Force, AI Copies, Human-equivs per AI Copy, Robots, Human-equivs per Robot, Output, Capital, Cognitive Automation Frontier, Physical Automation Frontier`);
        }

        // Build data array
        const data = [];
        for (let i = 0; i < years.length; i++) {
            data.push({
                year: years[i],
                Y: mappedSeries["Y"][i],
                K: mappedSeries["K"][i],
                H_cog: mappedSeries["H"][i],
                H_phys: mappedSeries["H"][i],
                H_data: mappedSeries["H"][i],
                WorkingAgePop: mappedSeries["WorkingAgePop"] ? mappedSeries["WorkingAgePop"][i] : null,
                AI_cog: mappedSeries["AI_cog"][i],
                R_phys: mappedSeries["R_phys"][i],
                bar_auto_c: mappedSeries["bar_auto_c"][i],
                bar_auto_p: mappedSeries["bar_auto_p"][i],
                // Pass through component values for table population
                ai_copies: mappedSeries["ai_copies"] ? mappedSeries["ai_copies"][i] : null,
                equivs_per_ai: mappedSeries["equivs_per_ai"] ? mappedSeries["equivs_per_ai"][i] : null,
                robots: mappedSeries["robots"] ? mappedSeries["robots"][i] : null,
                equivs_per_robot: mappedSeries["equivs_per_robot"] ? mappedSeries["equivs_per_robot"][i] : null,
                us_share_compute: mappedSeries["us_share_compute"] ? mappedSeries["us_share_compute"][i] : null,
                us_share_robots: mappedSeries["us_share_robots"] ? mappedSeries["us_share_robots"][i] : null
            });
        }

        return data;
    }

    // ========================================
    // Editable Scenario Table
    // ========================================

    function buildScenarioTable(rowData, years, shareRows) {
        const wrapper = document.getElementById('scenarioTableWrapper');
        var allRows = rowData.slice();
        if (shareRows) {
            allRows = allRows.concat(shareRows);
        }

        // Build lookup map: label → row data
        var rowMap = {};
        allRows.forEach(function(row) { rowMap[row.label] = row; });

        // Pre-compute derived row values (two passes to resolve chained dependencies)
        var editableValues = {};
        allRows.forEach(function(row) {
            if (!row.derived && row.values) {
                editableValues[row.label] = row.values.map(function(v) { return parseCell(v); });
            }
        });
        for (var pass = 0; pass < 2; pass++) {
            allRows.forEach(function(row) {
                if (row.derived && row.compute) {
                    var computed = row.compute(editableValues);
                    if (computed) editableValues[row.label] = computed;
                }
            });
        }

        var colCount = years.length + 1;
        let html = '<table id="scenarioTable"><thead><tr><th>Variable</th>';
        for (const y of years) {
            html += '<th>' + y + '</th>';
        }
        html += '</tr></thead><tbody>';

        for (var li = 0; li < TABLE_LAYOUT.length; li++) {
            var entry = TABLE_LAYOUT[li];

            if (entry.section) {
                html += '<tr class="scenario-section-header"><td colspan="' + colCount + '">' + entry.section + '</td></tr>';
                continue;
            }
            if (entry.subsection) {
                html += '<tr class="scenario-subsection-header"><td colspan="' + colCount + '">' + entry.subsection + '</td></tr>';
                continue;
            }

            var row = rowMap[entry.label];
            if (!row) continue;

            var isDerived = !!row.derived;
            var isBold = !!row.bold;
            var labelStyle = isBold ? ' style="font-weight:700;"' : '';
            var rowStyle = isDerived ? ' style="background:#f0f0f0;"' : '';
            html += '<tr data-row-label="' + row.label + '"' + rowStyle + '>';
            html += '<td' + labelStyle + '>' + row.label + '</td>';

            if (isDerived) {
                var computed = row.compute ? row.compute(editableValues) : null;
                for (let c = 0; c < years.length; c++) {
                    var displayVal = (computed && computed[c] != null) ? formatForDisplay(computed[c], '') : '—';
                    html += '<td' + labelStyle + '><span class="derived-cell" data-row="' + li + '" data-col="' + c + '">' + displayVal + '</span></td>';
                }
            } else {
                for (let c = 0; c < years.length; c++) {
                    html += '<td' + labelStyle + '><input type="text" value="' + row.values[c] + '" data-row="' + li + '" data-col="' + c + '"' + (isBold ? ' style="font-weight:700;"' : '') + '></td>';
                }
            }
            html += '</tr>';
        }

        html += '</tbody></table>';
        wrapper.innerHTML = html;

        // Wire up live recalculation of derived rows on any input change
        var table = document.getElementById('scenarioTable');
        table.addEventListener('input', function() {
            recalcDerivedRows(allRows, years);
        });
    }

    function recalcDerivedRows(allRows, years) {
        var table = document.getElementById('scenarioTable');
        if (!table) return;

        // Read current editable values from the table
        var editableValues = {};
        var trs = table.querySelectorAll('tbody tr');
        trs.forEach(function(tr) {
            var label = tr.getAttribute('data-row-label');
            var matchRow = allRows.find(function(r) { return r.label === label; });
            if (matchRow && !matchRow.derived) {
                var inputs = tr.querySelectorAll('input');
                editableValues[label] = Array.from(inputs).map(function(inp) { return parseCell(inp.value); });
            }
        });

        // Update derived rows (two passes: first compute intermediates like AI Copies,
        // then compute rows that depend on other derived rows like Workforce)
        for (var pass = 0; pass < 2; pass++) {
            trs.forEach(function(tr) {
                var label = tr.getAttribute('data-row-label');
                var matchRow = allRows.find(function(r) { return r.label === label; });
                if (matchRow && matchRow.derived && matchRow.compute) {
                    var computed = matchRow.compute(editableValues);
                    if (computed) editableValues[label] = computed;
                    var spans = tr.querySelectorAll('.derived-cell');
                    spans.forEach(function(span, c) {
                        span.textContent = (computed && computed[c] != null) ? formatForDisplay(computed[c], '') : '—';
                    });
                }
            });
        }
    }

    // Show/hide share rows in the scenario table based on region mode
    // All share rows are always in the DOM so readTableDataForRegion can access them
    function updateShareRowVisibility() {
        var table = document.getElementById('scenarioTable');
        if (!table) return;
        var mode = getRegionMode();
        var usLabels = ["US Share of Compute", "US Share of Robots"];
        var cnLabels = ["China Share of Compute", "China Share of Robots"];
        table.querySelectorAll('tbody tr').forEach(function(tr) {
            var label = tr.getAttribute('data-row-label');
            if (usLabels.indexOf(label) !== -1) {
                tr.style.display = (mode === 'us' || mode === 'world' || mode === 'row') ? '' : 'none';
            } else if (cnLabels.indexOf(label) !== -1) {
                tr.style.display = (mode === 'china' || mode === 'world' || mode === 'row') ? '' : 'none';
            }
        });
    }

    function readTableData() {
        const table = document.getElementById('scenarioTable');
        if (!table) throw new Error("Scenario table not found");

        const rows = table.querySelectorAll('tbody tr');
        const years = TEMPLATE_YEARS;

        // Read all table rows into a label->series map
        const allLabels = [
            "Total Compute in H100e", "Public deployment %",
            "AI Copies per H100e",
            "Human-equivs per AI Copy",
            "Robots", "Human-equivs per Robot",
            "Cognitive Automation Frontier", "Physical Automation Frontier",
            "US Share of Compute", "US Share of Robots",
            "China Share of Compute", "China Share of Robots"
        ];
        const tableSeries = {};
        rows.forEach(function(tr) {
            const label = tr.getAttribute('data-row-label');
            if (allLabels.indexOf(label) === -1) return;
            const inputs = tr.querySelectorAll('input');
            if (inputs.length > 0) {
                tableSeries[label] = Array.from(inputs).map(function(inp) { return parseCell(inp.value); });
            }
        });

        // Fallback: read from TEMPLATE_ROWS for widget-managed rows not in DOM inputs
        allLabels.forEach(function(label) {
            if (!tableSeries[label] || tableSeries[label].every(isNaN)) {
                var tRow = TEMPLATE_ROWS.find(function(r) { return r.label === label; });
                if (tRow && tRow.values) {
                    tableSeries[label] = tRow.values.map(function(v) { return parseCell(v); });
                }
            }
        });

        // Mark invalid cells
        var hasInvalid = false;
        rows.forEach(function(tr) {
            const label = tr.getAttribute('data-row-label');
            if (allLabels.indexOf(label) === -1) return;
            const inputs = tr.querySelectorAll('input');
            inputs.forEach(function(inp) {
                var val = parseCell(inp.value);
                if (isNaN(val)) {
                    inp.classList.add('invalid');
                    hasInvalid = true;
                } else {
                    inp.classList.remove('invalid');
                }
            });
        });
        if (hasInvalid) {
            throw new Error("Invalid value(s) in input rows. Check highlighted cells.");
        }

        // Derive Public deployment compute = Total Compute × Public deployment %
        var totalCompute = tableSeries["Total Compute in H100e"];
        var publicDeployPct = tableSeries["Public deployment %"];
        var publicDeployH100e = (totalCompute && publicDeployPct)
            ? totalCompute.map(function(v, i) { return v * (publicDeployPct[i] || 0.5); })
            : totalCompute;
        tableSeries["Public deployment H100e"] = publicDeployH100e;

        // Compute AI Copies = Public deployment H100e × Copies per H100e (derived row)
        var copiesPerH100e = tableSeries["AI Copies per H100e"];
        var aiCopies = (publicDeployH100e && copiesPerH100e)
            ? publicDeployH100e.map(function(v, i) { return v * copiesPerH100e[i]; })
            : null;
        tableSeries["AI Copies"] = aiCopies;

        // Compute AI_cog = AI Copies × Human-equivs per AI Copy
        // Compute R_phys = Robots × Human-equivs per Robot
        var equivsPerAI = tableSeries["Human-equivs per AI Copy"];
        var robots = tableSeries["Robots"];
        var equivsPerRobot = tableSeries["Human-equivs per Robot"];

        // --- §2.5 copies-speed labor: AI labor = copies × speed(×human) × efficiency ---
        // Replace the copies/H100e × HE/copy construction with the copies-speed model schedule
        // (window._copiesSpeedLabor from copies-speed-labor.js). aiCopies -> human-speed-equivalent
        // copies (copies × speed); equivsPerAI -> efficiency. Applied WORLD-level here, BEFORE region
        // shares (below) and AI_cog (= aiCopies × equivsPerAI). Years outside the schedule keep table
        // values. In Default World the endogenous loop still overrides compute/copies post-2030,
        // using equivsPerAI (= efficiency) for the stock→copies conversion.
        if (typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.byYear
            && aiCopies && equivsPerAI && typeof TEMPLATE_YEARS !== 'undefined') {
            var _csl = window._copiesSpeedLabor.byYear;
            // copies × speed × efficiency from §2.5. efficiency is the EXACT back-out
            // (old HE / (copies×speed)), so AI_cog = copies×speed×efficiency reproduces the old
            // HE calibration EXACTLY for every year — then region-shared below. This keeps the
            // whole model (GDP / energy / robots) identical to pre-restructure for all regions.
            aiCopies = aiCopies.slice();
            equivsPerAI = equivsPerAI.slice();
            TEMPLATE_YEARS.forEach(function(yr, i) {
                var s = _csl[yr];
                if (s) { aiCopies[i] = s.copies * s.speedXhuman; equivsPerAI[i] = s.efficiency; }
            });
            tableSeries["AI Copies"] = aiCopies;
            tableSeries["Human-equivs per AI Copy"] = equivsPerAI;
        }

        if (!aiCopies || !equivsPerAI || !robots || !equivsPerRobot) {
            throw new Error("Missing component rows in the scenario table");
        }

        // In country mode, apply shares to quantities. total_compute_h100e is
        // ALSO region-share-adjusted so that summing US+China+RoW in the
        // World aggregator (sumKeys at runModelCore) recovers the global total.
        // Without this, each per-region run carried the full global stock and
        // the World aggregate triple-counted, inflating AI compute energy ~3×.
        var regionMode = getRegionMode();
        var totalComputeH100e = tableSeries["Total Compute in H100e"]
            ? tableSeries["Total Compute in H100e"].slice()
            : [];
        if (regionMode === 'us' && tableSeries["US Share of Compute"] && tableSeries["US Share of Robots"]) {
            var computeShare = tableSeries["US Share of Compute"];
            var robotShare = tableSeries["US Share of Robots"];
            aiCopies = aiCopies.map(function(v, i) { return v * computeShare[i]; });
            robots = robots.map(function(v, i) { return v * robotShare[i]; });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * computeShare[i]; });
        } else if (regionMode === 'china' && tableSeries["China Share of Compute"] && tableSeries["China Share of Robots"]) {
            var computeShare = tableSeries["China Share of Compute"];
            var robotShare = tableSeries["China Share of Robots"];
            aiCopies = aiCopies.map(function(v, i) { return v * computeShare[i]; });
            robots = robots.map(function(v, i) { return v * robotShare[i]; });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * computeShare[i]; });
        } else if (regionMode === 'row' && tableSeries["US Share of Compute"] && tableSeries["China Share of Compute"]
                   && tableSeries["US Share of Robots"] && tableSeries["China Share of Robots"]) {
            // RoW = residual: (1 - US_share - China_share)
            var usCS = tableSeries["US Share of Compute"];
            var cnCS = tableSeries["China Share of Compute"];
            var usRS = tableSeries["US Share of Robots"];
            var cnRS = tableSeries["China Share of Robots"];
            aiCopies = aiCopies.map(function(v, i) { return v * Math.max(0, 1 - usCS[i] - cnCS[i]); });
            robots = robots.map(function(v, i) { return v * Math.max(0, 1 - usRS[i] - cnRS[i]); });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * Math.max(0, 1 - usCS[i] - cnCS[i]); });
        }
        // regionMode === 'world' → no share adjustment (full global quantities; for charts this
        // path is replaced with an aggregated US+CH+RoW sum anyway, but other tabs use this.)

        var AI_cog = aiCopies.map(function(v, i) { return v * equivsPerAI[i]; });
        var R_phys = robots.map(function(v, i) { return v * equivsPerRobot[i]; });

        // AI Copies per H100e from table (compute inverse for h100e_per_ai_copy)
        var copiesPerH100e = tableSeries["AI Copies per H100e"];
        var h100ePerAICopy = copiesPerH100e
            ? copiesPerH100e.map(function(v) { return v > 0 ? 1.0 / v : H100E_PER_AI_COPY[0]; })
            : H100E_PER_AI_COPY.slice();

        // Select background defaults based on mode
        var bgDefaults;
        if (regionMode === 'us') bgDefaults = BACKGROUND_DEFAULTS_US;
        else if (regionMode === 'china') bgDefaults = BACKGROUND_DEFAULTS_CHINA;
        else if (regionMode === 'row') bgDefaults = computeRoWDefaults();
        else bgDefaults = BACKGROUND_DEFAULTS_GLOBAL;
        var bgMappings = {
            "Human Labor Force": "H",
            "Human Working Age Population": "WorkingAgePop",
            "Output": "Y",
            "Capital": "K"
        };
        var mappedSeries = {};
        for (var label in bgMappings) {
            if (bgDefaults[label]) {
                mappedSeries[bgMappings[label]] = bgDefaults[label].map(function(v) { return parseCell(v); });
            }
        }

        // Override base-year values from the editable inputs
        var baseY = parseCell(document.getElementById('base_Y').value);
        var baseL = parseCell(document.getElementById('base_L').value);
        var baseWAP = parseCell(document.getElementById('base_WAP').value);
        if (!isNaN(baseY)) mappedSeries["Y"][0] = baseY;
        if (!isNaN(baseL)) mappedSeries["H"][0] = baseL;
        if (!isNaN(baseWAP) && mappedSeries["WorkingAgePop"]) mappedSeries["WorkingAgePop"][0] = baseWAP;

        // Build data array (identical to parseCSV output)
        var data = [];
        for (var i = 0; i < years.length; i++) {
            data.push({
                year: years[i],
                Y: mappedSeries["Y"][i],
                K: mappedSeries["K"][i],
                H_cog: mappedSeries["H"][i],
                H_phys: mappedSeries["H"][i],
                H_data: mappedSeries["H"][i],
                WorkingAgePop: mappedSeries["WorkingAgePop"] ? mappedSeries["WorkingAgePop"][i] : null,
                AI_cog: AI_cog[i],
                R_phys: R_phys[i],
                bar_auto_c: tableSeries["Cognitive Automation Frontier"][i],
                bar_auto_p: tableSeries["Physical Automation Frontier"][i],
                equivs_per_ai: equivsPerAI[i],
                equivs_per_robot: equivsPerRobot[i],
                h100e_per_ai_copy: h100ePerAICopy[i],
                inference_pct: tableSeries["Public deployment %"] ? tableSeries["Public deployment %"][i] * 100 : 50,
                total_compute_h100e: totalComputeH100e[i] || 0
            });
        }

        return data;
    }

    // Read table data for a specific region (used by triple model run for GWP breakdown)
    // region: 'us', 'china', 'row', or 'global'
    function readTableDataForRegion(region) {
        var table = document.getElementById('scenarioTable');
        if (!table) throw new Error("Scenario table not found");
        var rows = table.querySelectorAll('tbody tr');
        var years = TEMPLATE_YEARS;

        var allLabels = [
            "Total Compute in H100e", "Public deployment %",
            "Public deployment H100e", "AI Copies per H100e",
            "Human-equivs per AI Copy",
            "Robots", "Human-equivs per Robot",
            "Cognitive Automation Frontier", "Physical Automation Frontier",
            "US Share of Compute", "US Share of Robots",
            "China Share of Compute", "China Share of Robots"
        ];
        var tableSeries = {};
        rows.forEach(function(tr) {
            var label = tr.getAttribute('data-row-label');
            if (allLabels.indexOf(label) === -1) return;
            var inputs = tr.querySelectorAll('input');
            if (inputs.length > 0) {
                tableSeries[label] = Array.from(inputs).map(function(inp) { return parseCell(inp.value); });
            }
        });

        // Compute Public deployment H100e from Total Compute × Public deployment % if not directly available
        var publicDeployH100e = tableSeries["Public deployment H100e"];
        if (!publicDeployH100e || publicDeployH100e.length === 0) {
            var totalCompute = tableSeries["Total Compute in H100e"];
            var publicDeployPct = tableSeries["Public deployment %"];
            if (totalCompute && publicDeployPct) {
                publicDeployH100e = totalCompute.map(function(v, i) { return v * (publicDeployPct[i] || 0.5); });
            }
        }
        // Compute AI Copies = Public deployment H100e × Copies per H100e
        var copiesPerH100e = tableSeries["AI Copies per H100e"];
        var aiCopies = (publicDeployH100e && copiesPerH100e)
            ? publicDeployH100e.map(function(v, i) { return v * copiesPerH100e[i]; }).slice()
            : [];
        var equivsPerAI = tableSeries["Human-equivs per AI Copy"];
        var robots = tableSeries["Robots"].slice();
        var equivsPerRobot = tableSeries["Human-equivs per Robot"];

        // --- §2.5 copies-speed labor (MUST match readTableData): AI labor = copies × speed ×
        // efficiency (exact back-out). This reader feeds the World aggregate (gwpBreakdown);
        // without this override it used old econ-copies × the new efficiency anchors → wrong HE →
        // World growth collapsed. Applied WORLD-level here, BEFORE region shares (below).
        if (typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.byYear
            && aiCopies && aiCopies.length && equivsPerAI && equivsPerAI.length && typeof TEMPLATE_YEARS !== 'undefined') {
            var _cslR = window._copiesSpeedLabor.byYear;
            aiCopies = aiCopies.slice();
            equivsPerAI = equivsPerAI.slice();
            TEMPLATE_YEARS.forEach(function(yr, i) {
                var s = _cslR[yr];
                if (s) { aiCopies[i] = s.copies * s.speedXhuman; equivsPerAI[i] = s.efficiency; }
            });
        }

        // Apply region-specific shares. total_compute_h100e is also region-share-
        // adjusted so that the World aggregator's sum across US+China+RoW recovers
        // the global stock instead of triple-counting it.
        var totalComputeH100e = tableSeries["Total Compute in H100e"]
            ? tableSeries["Total Compute in H100e"].slice()
            : [];
        if (region === 'us') {
            var cs = tableSeries["US Share of Compute"] || aiCopies.map(function() { return 0.8; });
            var rs = tableSeries["US Share of Robots"] || robots.map(function() { return 0.2; });
            aiCopies = aiCopies.map(function(v, i) { return v * cs[i]; });
            robots = robots.map(function(v, i) { return v * rs[i]; });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * cs[i]; });
        } else if (region === 'china') {
            var cs = tableSeries["China Share of Compute"] || aiCopies.map(function() { return 0.1; });
            var rs = tableSeries["China Share of Robots"] || robots.map(function() { return 0.6; });
            aiCopies = aiCopies.map(function(v, i) { return v * cs[i]; });
            robots = robots.map(function(v, i) { return v * rs[i]; });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * cs[i]; });
        } else if (region === 'row') {
            var usCS = tableSeries["US Share of Compute"] || aiCopies.map(function() { return 0.8; });
            var usRS = tableSeries["US Share of Robots"] || robots.map(function() { return 0.2; });
            var cnCS = tableSeries["China Share of Compute"] || aiCopies.map(function() { return 0.1; });
            var cnRS = tableSeries["China Share of Robots"] || robots.map(function() { return 0.6; });
            aiCopies = aiCopies.map(function(v, i) { return v * Math.max(0, 1 - usCS[i] - cnCS[i]); });
            robots = robots.map(function(v, i) { return v * Math.max(0, 1 - usRS[i] - cnRS[i]); });
            totalComputeH100e = totalComputeH100e.map(function(v, i) { return v * Math.max(0, 1 - usCS[i] - cnCS[i]); });
        }
        // region === 'global' → no share adjustment

        var AI_cog = aiCopies.map(function(v, i) { return v * equivsPerAI[i]; });
        var R_phys = robots.map(function(v, i) { return v * equivsPerRobot[i]; });

        var copiesPerH100e = tableSeries["AI Copies per H100e"];
        var h100ePerAICopy = copiesPerH100e
            ? copiesPerH100e.map(function(v) { return v > 0 ? 1.0 / v : H100E_PER_AI_COPY[0]; })
            : H100E_PER_AI_COPY.slice();

        // Background defaults for this region
        var bgDefaults;
        if (region === 'us') bgDefaults = BACKGROUND_DEFAULTS_US;
        else if (region === 'china') bgDefaults = BACKGROUND_DEFAULTS_CHINA;
        else if (region === 'row') bgDefaults = computeRoWDefaults();
        else bgDefaults = BACKGROUND_DEFAULTS_GLOBAL;

        var bgMappings = { "Human Labor Force": "H", "Human Working Age Population": "WorkingAgePop", "Output": "Y", "Capital": "K" };
        var mappedSeries = {};
        for (var label in bgMappings) {
            if (bgDefaults[label]) {
                var vals = bgDefaults[label];
                mappedSeries[bgMappings[label]] = vals.map(function(v) { return typeof v === 'string' ? parseCell(v) : v; });
            }
        }

        var data = [];
        for (var i = 0; i < years.length; i++) {
            data.push({
                year: years[i],
                Y: mappedSeries["Y"][i],
                K: mappedSeries["K"][i],
                H_cog: mappedSeries["H"][i],
                H_phys: mappedSeries["H"][i],
                H_data: mappedSeries["H"][i],
                WorkingAgePop: mappedSeries["WorkingAgePop"] ? mappedSeries["WorkingAgePop"][i] : null,
                AI_cog: AI_cog[i],
                R_phys: R_phys[i],
                bar_auto_c: tableSeries["Cognitive Automation Frontier"][i],
                bar_auto_p: tableSeries["Physical Automation Frontier"][i],
                equivs_per_ai: equivsPerAI[i],
                equivs_per_robot: equivsPerRobot[i],
                h100e_per_ai_copy: h100ePerAICopy[i],
                inference_pct: tableSeries["Public deployment %"] ? tableSeries["Public deployment %"][i] * 100 : 50,
                total_compute_h100e: totalComputeH100e[i] || 0
            });
        }
        return data;
    }

    function formatForDisplay(value, type) {
        if (value === null || isNaN(value)) return '';

        // Percentage fields
        if (type === 'bar_auto_c' || type === 'bar_auto_p') {
            var pct = value * 100;
            // Show 2dp for values near 100% so 99.90% is distinguishable from 100%
            if (pct > 99 && pct < 100) return pct.toFixed(2) + '%';
            return Math.round(pct) + '%';
        }

        // Numeric fields with suffix — use helper to avoid 1000M-style bugs
        var abs = Math.abs(value);
        var sign = value < 0 ? '-' : '';
        function fmt(n, div, suf) {
            var v = n / div;
            if (v >= 100) return sign + Math.round(v) + suf;
            if (v >= 10) return sign + v.toFixed(0) + suf;
            return sign + v.toFixed(1).replace(/\.0$/, '') + suf;
        }
        if (abs >= 9.95e11) return fmt(abs, 1e12, 'T');
        if (abs >= 9.95e8)  return fmt(abs, 1e9,  'B');
        if (abs >= 9.95e5)  return fmt(abs, 1e6,  'M');
        if (abs >= 9.95e2)  return fmt(abs, 1e3,  'K');
        if (abs >= 1)    return sign + abs.toFixed(1).replace(/\.0$/, '');
        if (abs >= 0.01) return sign + abs.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
        if (abs > 0)     return sign + abs.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
        return '0';
    }

    function populateTableFromLoadedData(data) {
        // Populate all editable rows from uploaded CSV data
        const labelToDataKey = {
            "Total Compute in H100e": { key: "total_compute_h100e" },
            "AI Copies per H100e": { key: "copies_per_h100e" },
            "Human-equivs per AI Copy": { key: "equivs_per_ai" },
            "Robots": { key: "robots" },
            "Human-equivs per Robot": { key: "equivs_per_robot" },
            "Cognitive Automation Frontier": { key: "bar_auto_c", type: "bar_auto_c" },
            "Physical Automation Frontier": { key: "bar_auto_p", type: "bar_auto_p" },
            "US Share of Compute": { key: "us_share_compute", type: "bar_auto_c" },
            "US Share of Robots": { key: "us_share_robots", type: "bar_auto_c" }
        };

        const table = document.getElementById('scenarioTable');
        const rows = table.querySelectorAll('tbody tr');

        rows.forEach(function(tr) {
            const label = tr.getAttribute('data-row-label');
            const mapping = labelToDataKey[label];
            if (!mapping) return;

            const inputs = tr.querySelectorAll('input');
            for (let i = 0; i < inputs.length && i < data.length; i++) {
                const val = data[i][mapping.key];
                if (val === null || val === undefined) continue;
                inputs[i].value = formatForDisplay(val, mapping.type);
                inputs[i].classList.remove('invalid');
            }
        });

        // Trigger derived row recalculation
        var evt = new Event('input', { bubbles: true });
        var firstInput = table.querySelector('tbody input');
        if (firstInput) firstInput.dispatchEvent(evt);
    }

    // ========================================
    // Charting
    // ========================================

    var wagesChart = null;
    var rentalCostChart = null;
    var muChart = null;
    var ellChart = null;
    var capitalChart = null;
    var interestChart = null;
    var factorIncomeChart = null;
    var _fiCachedResults = null, _fiCachedYears = null, _fiMode = 'detailed';
    var _ellCachedResults = null, _ellCachedYears = null, _ellMode = 'abs';
    function toggleFactorIncomeMode(mode) {
        _fiMode = mode;
        var btns = document.querySelectorAll('.fi-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (_fiCachedResults && _fiCachedYears) {
            if (factorIncomeChart) factorIncomeChart.destroy();
            factorIncomeChart = createFactorIncomeChart(_fiCachedResults, _fiCachedYears, false, mode, false);
        }
    }

    function toggleEllMode(mode) {
        _ellMode = mode;
        var btns = document.querySelectorAll('.ell-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (_ellCachedResults && _ellCachedYears) {
            if (ellChart) ellChart.destroy();
            ellChart = createEllChart(_ellCachedResults, _ellCachedYears, mode);
        }
    }

    var _ubiMode = 'perPerson';
    function setUbiTransferMode(mode) {
        _ubiMode = mode;
        var btns = document.querySelectorAll('.ubi-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (_cachedUbiResults && _cachedUbiYears && _cachedUbiParams) {
            if (typeof ubiTransferChart !== 'undefined' && ubiTransferChart) ubiTransferChart.destroy();
            ubiTransferChart = createUbiTransferChart(_cachedUbiResults, _cachedUbiYears, _cachedUbiParams, mode, _cachedUbiGwpBreakdown);
            if (typeof updateChartTitlesWithRegion === 'function') updateChartTitlesWithRegion();
        }
    }
    // Shared $ / % breakdown toggle for the Implied AI + Implied Robot
    // investment pair. Both chart blocks carry the same button pair
    // (.implied-inv-mode-btn), so toggling either re-renders both charts from
    // the cached cost results (window._costResults, set in createCostSideCharts)
    // without re-running the model.
    var _impliedInvMode = 'dollar';
    function toggleImpliedInvMode(mode) {
        _impliedInvMode = mode;
        var btns = document.querySelectorAll('.implied-inv-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (window._costResults && window._costYears) {
            if (impliedAiInvestmentChart) impliedAiInvestmentChart.destroy();
            impliedAiInvestmentChart = createImpliedAiInvestmentChart(window._costResults, window._costYears, mode);
            if (impliedRobotInvestmentChart) impliedRobotInvestmentChart.destroy();
            impliedRobotInvestmentChart = createImpliedRobotInvestmentChart(window._costResults, window._costYears, mode);
            if (typeof updateChartTitlesWithRegion === 'function') updateChartTitlesWithRegion();
        }
    }
    var _rentalCachedResults = null, _rentalCachedYears = null, _rentalMode = 'simple';
    function toggleRentalMode(mode) {
        _rentalMode = mode;
        var btns = document.querySelectorAll('.rental-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (_rentalCachedResults && _rentalCachedYears) {
            if (rentalCostChart) rentalCostChart.destroy();
            rentalCostChart = createRentalCostChart(_rentalCachedResults, _rentalCachedYears, mode);
        }
    }
    // Energy chart — rebuild on intensity-input change without re-running the
    // model. Cheap because the chart just multiplies stocks by the (changed)
    // 2025 anchor times the (already-computed) design indices.
    function rebuildEnergyChart() {
        var gResults = window._growthResults;
        var cResults = window._costResults;
        var yrs = window._costYears || (gResults ? gResults.map(function(r) { return r.year; }) : null);
        if (!gResults || !yrs) return;
        if (typeof createEnergyIntensityChart === 'function' &&
            document.getElementById('energyIntensityChart')) {
            if (energyIntensityChart) { try { energyIntensityChart.destroy(); } catch (e) {} }
            energyIntensityChart = createEnergyIntensityChart(gResults, cResults, yrs);
            window._energyIntensityChart = energyIntensityChart;
        }
        if (typeof createEnergyChart === 'function' &&
            document.getElementById('energyChart')) {
            if (energyChart) { try { energyChart.destroy(); } catch (e) {} }
            energyChart = createEnergyChart(gResults, cResults, yrs);
            window._energyChart = energyChart;
        }
    }
    function rebuildCreditPricingChart() {
        if (typeof createCreditPricingChart !== 'function') return;
        if (!document.getElementById('creditPricingChart')) return;
        var gResults = window._growthResults;
        var yrs = (gResults && gResults.length > 0)
            ? gResults.map(function(r) { return r.year; })
            : null;
        if (!yrs) return;
        if (creditPricingChart) { try { creditPricingChart.destroy(); } catch (e) {} }
        creditPricingChart = createCreditPricingChart(yrs);
        window._creditPricingChart = creditPricingChart;
        // Externality cost chart depends on permit prices — rebuild it too.
        rebuildEnergyCostCharts();
    }
    function rebuildEnergyCostCharts() {
        var gResults = window._growthResults;
        if (!gResults || gResults.length === 0) return;
        if (typeof createEnergyLCOEChart === 'function' &&
            document.getElementById('energyLCOEChart')) {
            if (energyLCOEChart) { try { energyLCOEChart.destroy(); } catch (e) {} }
            energyLCOEChart = createEnergyLCOEChart(gResults);
            window._energyLCOEChart = energyLCOEChart;
        }
        if (typeof createEnergyOpcostChart === 'function' &&
            document.getElementById('energyOpcostChart')) {
            if (energyOpcostChart) { try { energyOpcostChart.destroy(); } catch (e) {} }
            energyOpcostChart = createEnergyOpcostChart(gResults);
            window._energyOpcostChart = energyOpcostChart;
        }
        if (typeof createEnergyTotalCostChart === 'function' &&
            document.getElementById('energyTotalCostChart')) {
            if (energyTotalCostChart) { try { energyTotalCostChart.destroy(); } catch (e) {} }
            energyTotalCostChart = createEnergyTotalCostChart(gResults);
            window._energyTotalCostChart = energyTotalCostChart;
        }
        // Mix chart depends on costs + permits — rebuild it too.
        rebuildEnergyMixChart();
    }
    function rebuildEnergyMixChart() {
        var gResults = window._growthResults;
        var cResults = window._costResults;
        if (!gResults || gResults.length === 0) return;
        var mixYears = gResults.map(function(r) { return r.year; });
        if (typeof createEnergyMixChart === 'function' &&
            document.getElementById('energyMixChart')) {
            if (energyMixChart) { try { energyMixChart.destroy(); } catch (e) {} }
            energyMixChart = createEnergyMixChart(gResults, cResults, mixYears);
            window._energyMixChart = energyMixChart;
        }
        // Investment chart consumes the same mix output — rebuild together.
        if (typeof createEnergyInvestmentChart === 'function' &&
            document.getElementById('energyInvestmentChart')) {
            if (energyInvestmentChart) { try { energyInvestmentChart.destroy(); } catch (e) {} }
            energyInvestmentChart = createEnergyInvestmentChart(gResults, cResults, mixYears);
            window._energyInvestmentChart = energyInvestmentChart;
        }
    }
    document.addEventListener('DOMContentLoaded', function() {
        ['energy_total_2025_TW', 'energy_gdp_elasticity',
         'energy_w_h100e_2025', 'energy_w_robot_2025',
         'energy_h100e_base', 'energy_h100e_lambda', 'energy_h100e_phi',
         'energy_robot_base', 'energy_robot_lambda', 'energy_robot_phi'].forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('input', rebuildEnergyChart);
        });
        ['credit_co2_2025', 'credit_co2_2030', 'credit_co2_2035', 'credit_co2_2040'].forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('input', rebuildCreditPricingChart);
        });
        // CapEx + OpCost Jones inputs — rebuild cost charts (CapEx-by-source,
        // LCOE / market-price chart) AND mix/investment (which depend on LCOE).
        // Both anchor + Jones params (base, lambda, phi).
        ['fossil','nuclear','hydro','solar','wind','other'].forEach(function(src) {
            ['2025', 'base', 'lambda', 'phi'].forEach(function(suffix) {
                ['capex_', 'opcost_'].forEach(function(prefix) {
                    var el = document.getElementById(prefix + src + '_' + suffix);
                    if (el) el.addEventListener('input', rebuildEnergyCostCharts);
                });
            });
        });
        // Annual investment decision params (σ + retirement patience) —
        // rebuild mix + investment + total-cost charts on edit (the avg
        // market price line in the total-cost chart depends on σ).
        ['mix_sigma', 'mix_retirement_patience'].forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('input', rebuildEnergyCostCharts);
        });
    });

    var _investSplitCachedResults = null, _investSplitCachedYears = null, _investSplitMode = 'simple';
    function toggleInvestSplitMode(mode) {
        _investSplitMode = mode;
        var btns = document.querySelectorAll('.invest-split-mode-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);
        }
        if (_investSplitCachedResults && _investSplitCachedYears) {
            if (investmentSplitChart) investmentSplitChart.destroy();
            investmentSplitChart = createInvestmentSplitChart(_investSplitCachedResults, _investSplitCachedYears, mode);
        }
    }
    var techChart = null;
    var laborChart = null;
    var wageIncomeChart = null;
    var ubiTransferChart = null;
    var outputChart = null;
    var doublingTimeChart = null;
    var gwpBreakdownChart = null;
    var laborProductivityChart = null;
    var landRentChart = null;
    var landUseShareChart = null;
    var landIncomeShareChart = null;
    var energyChart = null;
    var energyIntensityChart = null;
    var energyMixChart = null;
    var energyInvestmentChart = null;
    var creditPricingChart = null;
    var energyLCOEChart = null;
    var energyOpcostChart = null;
    var energyTotalCostChart = null;
    var realConsumptionChart = null;
    var consumerBudgetChart = null;
    var incomeDistChart = null;
    var incomeCompChart = null;
    var netWorthChart = null;
    var giniChart = null;
    var sectorPriceChart = null;
    var inputFactorsChart = null;
    var surplusDecompChart = null;
    var surplusSplitChart = null;
    var aiSurplusDecompChart = null;
    var robotSurplusDecompChart = null;
    var markupEvolutionChart = null;
    var impliedAiInvestmentChart = null;
    var impliedRobotInvestmentChart = null;
    var investmentSplitChart = null;
    var aiMCImprovementChart = null;
    var robotMCImprovementChart = null;
    var aiMCEvolutionChart = null;
    var robotMCEvolutionChart = null;
    var aiPriceVsCostChart = null;
    var robotPriceVsCostChart = null;
    var permitPriceChart = null;
    var taxRevenueChart = null;
    var debtToGdpChart = null;
    var permitRevenueChart = null;
    var permitCostChart = null;
    var totalSurplusChart = null;
    var aiScarcityChart = null;
    var robotScarcityChart = null;
    var aiCounterfactualChart = null;
    var robotCounterfactualChart = null;
    var leffRdChart = null;

    // Chart functions loaded from charts/*.js
    // Distribution cache variables (used by external chart modules)
    var _cachedDistribution = null;
    var _cachedDistLabels = null;
    var _cachedResults = null;
    var _cachedParams = null;
    var _cachedUbiResults = null;
    var _cachedUbiYears = null;
    var _cachedUbiParams = null;
    var _cachedUbiGwpBreakdown = null;

    // Consumer budget chart cache (used by percentile dropdown)
    var _cachedCBResults = null;
    var _cachedCBYears = null;

    // ========================================
    // Multi-Region Results Cache
    // ========================================
    var modelResultsCache = {
        us: null,       // { results: [], distribution: [], params: {} }
        china: null,
        world: null,
        gwpBreakdown: null,
        timestamp: null,
        isRunning: false
    };

    function invalidateCache() {
        modelResultsCache.us = null;
        modelResultsCache.china = null;
        modelResultsCache.world = null;
        modelResultsCache.gwpBreakdown = null;
        modelResultsCache.timestamp = null;
    }

    function isCacheValid() {
        return modelResultsCache.timestamp !== null &&
               modelResultsCache.us !== null &&
               modelResultsCache.china !== null &&
               modelResultsCache.world !== null;
    }

    // ========================================
    // Chart Download / Side Panel
    // ========================================

    // Download PNG (high-res with title baked into image)
    document.addEventListener('click', function(e) {
        var btn = e.target.closest('.chart-download-btn');
        if (!btn) return;
        var chartId = btn.getAttribute('data-chart');
        var chartInstance = Chart.getChart(chartId);
        if (!chartInstance) return;

        var title = chartInstance._downloadTitle || '';
        var subtitle = chartInstance._downloadSubtitle || '';
        // Charts recreated by toggles (Show All Regions, Simple/Detailed,
        // Workers/% Share, …) lose the stamped _downloadTitle — fall back to
        // the container's on-screen h3 title + subtitle.
        if (!title) {
            var titleContainer = chartInstance.canvas.closest('.chart-container, .r-chart-container');
            var titleH3 = titleContainer ? titleContainer.querySelector('h3') : null;
            if (titleH3) {
                title = ((titleH3.firstChild && titleH3.firstChild.textContent) || titleH3.textContent || '').trim();
                if (!subtitle) {
                    var subEl = titleH3.querySelector('span');
                    subtitle = (subEl ? subEl.textContent : (titleH3.getAttribute('data-subtitle') || '')).trim();
                    if (subtitle) subtitle = subtitle.charAt(0).toUpperCase() + subtitle.slice(1);
                }
            }
        }

        // Render the export at a fixed landscape size, independent of the
        // on-screen canvas — a phone's squarish canvas used to cut the right
        // side off. Widen further if the header text needs it.
        var exportDpr = 3;
        var origDpr = chartInstance.options.devicePixelRatio;
        var origW = chartInstance.canvas.clientWidth;
        var origH = chartInstance.canvas.clientHeight;
        var probe = document.createElement('canvas').getContext('2d');
        probe.font = '17px "Courier New", Courier, monospace';
        var textW = title ? probe.measureText(title).width : 0;
        probe.font = '12px "Courier New", Courier, monospace';
        if (subtitle) textW = Math.max(textW, probe.measureText(subtitle).width);
        var exportW = Math.ceil(Math.max(900, textW + 40));
        var exportH = 480;
        // If the chart is mid-animation (fresh tab switch / mode toggle),
        // Chart.js DEFERS resize() to the next animation frame — the snapshot
        // below would then capture the old, small canvas. Disable animation
        // and force a synchronous re-render so the deferred resize is flushed
        // before we read the bitmap.
        var origAnimation = chartInstance.options.animation;
        chartInstance.options.animation = false;
        chartInstance.options.devicePixelRatio = exportDpr;
        chartInstance.resize(exportW, exportH);
        chartInstance.update('none');
        // update() alone still defers to the animator when the chart was just
        // created (a toggle rebuild) — draw() flushes the deferred resize and
        // paints synchronously.
        chartInstance.draw();

        var chartCanvas = chartInstance.canvas;
        var w = chartCanvas.width;
        var h = chartCanvas.height;

        // Title + subtitle header height (compact)
        var titleFontSize = Math.round(17 * exportDpr);
        var subtitleFontSize = Math.round(12 * exportDpr);
        var titleH = 0;
        if (title) {
            titleH = Math.round(20 * exportDpr);
            if (subtitle) titleH += Math.round(16 * exportDpr);
            titleH += Math.round(4 * exportDpr);
        }

        // Create composite canvas
        var comp = document.createElement('canvas');
        comp.width = w;
        comp.height = h + titleH;
        var ctx = comp.getContext('2d');

        // Cream background to match chart
        ctx.fillStyle = CHART_THEME.background;
        ctx.fillRect(0, 0, comp.width, comp.height);

        // Draw title — centered, large monospace
        if (title) {
            var yPos = Math.round(12 * exportDpr);
            ctx.fillStyle = '#333333';
            ctx.font = titleFontSize + 'px "Courier New", Courier, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(title, comp.width / 2, yPos);

            // Draw subtitle tight below title
            if (subtitle) {
                yPos += Math.round(16 * exportDpr);
                ctx.fillStyle = '#999999';
                ctx.font = subtitleFontSize + 'px "Courier New", Courier, monospace';
                ctx.fillText(subtitle, comp.width / 2, yPos);
            }
        }

        // Draw chart below title
        ctx.drawImage(chartCanvas, 0, titleH);

        // Restore animation, DPR, and on-screen size (an argless resize()
        // does not undo an explicit one; the ResizeObserver keeps the chart
        // responsive afterwards).
        chartInstance.options.animation = origAnimation;
        chartInstance.options.devicePixelRatio = origDpr;
        chartInstance.resize(origW, origH);
        chartInstance.update('none');

        var a = document.createElement('a');
        a.href = comp.toDataURL('image/png', 1);
        a.download = chartId + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    // Jones ratio display
    function updateJonesRatio() {
        var la = parseFloat(document.getElementById('csp_lambda_ai').value) || 0.05;
        var pa = parseFloat(document.getElementById('csp_phi_ai').value) || 0.90;
        var lr = parseFloat(document.getElementById('csp_lambda_robot').value) || 0.20;
        var pr = parseFloat(document.getElementById('csp_phi_robot').value) || 0.933;
        // 10^λ = how much faster progress gets with 10× researchers
        var boostAI = Math.pow(10, la).toFixed(1);
        var boostRobot = Math.pow(10, lr).toFixed(1);
        var elA = document.getElementById('jonesLambdaAiExample');
        var elR = document.getElementById('jonesLambdaRobotExample');
        if (elA) elA.textContent = boostAI;
        if (elR) elR.textContent = boostRobot;
        // λ/(1-φ) = OOMs of progress per OOM of researcher growth in steady state
        var ratioAI = (1 - pa) > 1e-6 ? (la / (1 - pa)) : Infinity;
        var ratioRobot = (1 - pr) > 1e-6 ? (lr / (1 - pr)) : Infinity;
        var invAI = isFinite(ratioAI) && ratioAI > 0 ? (1 / ratioAI).toFixed(2) : '0';
        var invRobot = isFinite(ratioRobot) && ratioRobot > 0 ? (1 / ratioRobot).toFixed(2) : '0';
        var el = document.getElementById('jonesRatioDisplay');
        if (el) el.innerHTML =
            'OOMs researcher growth per OOM efficiency: ' +
            'AI <b>' + invAI + '</b>, Robot <b>' + invRobot + '</b>';
    }
    updateJonesRatio();

    // Side panel toggle
    // Endogenous savings toggle: show/hide eta parameter
    (function() {
        var cb = document.getElementById('endogenous_savings');
        var etaGroup = document.getElementById('savings_eta_group');
        if (cb && etaGroup) {
            cb.addEventListener('change', function() {
                etaGroup.style.display = cb.checked ? '' : 'none';
            });
        }
    })();

    // OUTPUTS row: Main Model / Cost Model / Scenario Exploration / Energy Model
    (function() {
        var scenarioSection = document.getElementById('scenarioExplorationSection');
        var energySection   = document.getElementById('energyModelSection');
        var btns = document.querySelectorAll('.output-tab-btn');
        var _activeOutput = 'main';

        function updateOutputStyles() {
            // Appearance is driven entirely by the .sg-on class (see .output-tab-btn CSS).
            btns.forEach(function(b) {
                var id = b.id.replace('outputBtn-', '');
                b.classList.toggle('sg-on', id === _activeOutput);
            });
        }

        var mainSection = document.getElementById('mainChartsSection');

        function hideAllOutputSections() {
            if (mainSection)     mainSection.style.display     = 'none';
            if (scenarioSection) scenarioSection.style.display = 'none';
            if (energySection)   energySection.style.display   = 'none';
        }

        // Side-panel section visibility based on output mode.
        // Energy Model: show ONLY energy-side-section <details> (all open).
        // Other modes:  hide energy-side-section, show everything else.
        function applySidePanelMode(mode) {
            var isEnergy = (mode === 'energy');
            var details = document.querySelectorAll('#sidePanel > details');
            details.forEach(function(d) {
                var isEnergySection = d.classList.contains('energy-side-section');
                d.style.display = (isEnergy === isEnergySection) ? '' : 'none';
            });
        }

        function showOutput(mode) {
            _activeOutput = mode;
            if (mode === 'main') {
                switchTab('growth-model');
                _activeNavTab = null;
                hideAllOutputSections();
                if (mainSection) mainSection.style.display = 'contents';
            } else if (mode === 'cost') {
                switchTab('surplus-cost');
                _activeNavTab = 'surplus-cost';
                // (no scrollTo — keep the reader's scroll position when switching views)
            } else if (mode === 'scenario') {
                switchTab('growth-model');
                _activeNavTab = null;
                hideAllOutputSections();
                if (scenarioSection) scenarioSection.style.display = 'contents';
                // If the user is in Default World (endogenous) mode, swap the chart grid
                // for the "no scenario add-ons under loss-of-control" placeholder message.
                var endogEl = document.getElementById('useEndogQuantities');
                var isEndog = endogEl && endogEl.checked;
                var wrap = document.getElementById('scenarioChartsWrapper');
                var msg  = document.getElementById('scenarioEndogMessage');
                if (wrap) wrap.style.display = isEndog ? 'none' : 'contents';
                if (msg)  msg.style.display  = isEndog ? ''     : 'none';
            } else if (mode === 'energy') {
                switchTab('growth-model');
                _activeNavTab = null;
                hideAllOutputSections();
                if (energySection) energySection.style.display = 'contents';
            }
            // Energy Model is global-only — atmospheric CO2 and waste heat are
            // planetary phenomena, so we force the region to World and hide the
            // region selector entirely while the user is on this tab.
            var regionRow = document.getElementById('regionSelectorRow');
            if (mode === 'energy') {
                if (regionRow) regionRow.style.display = 'none';
                var worldRadioE = document.getElementById('regionWorld');
                if (worldRadioE && !worldRadioE.checked) {
                    worldRadioE.checked = true;
                    worldRadioE.dispatchEvent(new Event('change'));
                }
            } else {
                if (regionRow) regionRow.style.display = '';
            }
            // World region button and divider appear in Main Model + Energy +
            // Cost Model (cost-side now has proper World aggregation = sum of
            // US+China+RoW per-region cost-side runs).
            var worldBtn = document.getElementById('worldRegionBtn');
            var worldDivider = document.getElementById('worldRegionDivider');
            var showWorld = (mode === 'main' || mode === 'energy' || mode === 'cost');
            if (worldBtn) worldBtn.style.display = showWorld ? '' : 'none';
            if (worldDivider) worldDivider.style.display = showWorld ? '' : 'none';
            if (!showWorld) {
                // Scenario Exploration can't show World; if the user was on World, fall
                // back to US (the default) rather than RoW.
                var worldRadio = document.getElementById('regionWorld');
                if (worldRadio && worldRadio.checked) {
                    var usRadio = document.getElementById('regionUS');
                    if (usRadio) { usRadio.checked = true; usRadio.dispatchEvent(new Event('change')); }
                }
            }
            updateOutputStyles();
            updateNavButtonStyles();
            applySidePanelMode(mode);
        }

        document.getElementById('outputBtn-main').addEventListener('click', function() { showOutput('main'); });
        document.getElementById('outputBtn-cost').addEventListener('click', function() { showOutput('cost'); });
        document.getElementById('outputBtn-scenario').addEventListener('click', function() { showOutput('scenario'); });
        document.getElementById('outputBtn-energy').addEventListener('click', function() { showOutput('energy'); });

        // Default: show main, hide others
        if (scenarioSection) scenarioSection.style.display = 'none';
        if (energySection)   energySection.style.display   = 'none';
        applySidePanelMode('main');

        // Expose for runModelCore to respect current view
        window._activeOutputMode = function() { return _activeOutput; };
        // Expose so the URL router can switch the output view programmatically.
        window._setOutputMode = showOutput;
    })();

    // Detect input changes → show "Custom Scenario" and deselect presets
    (function() {
        var customLabel = document.getElementById('customPresetLabel');
        var btnScenario = document.getElementById('presetScenario');
        var btnDefault = document.getElementById('presetDefault');

        window.markCustomScenario = function() {
            customLabel.style.display = '';
            btnScenario.style.background = 'white'; btnScenario.style.color = '#333';
            btnDefault.style.background = 'white'; btnDefault.style.color = '#333';
        };

        // Listen for input changes on AI tab, Robot tab, and cost-side tab
        ['tab-ai', 'tab-robotics', 'tab-cost-side'].forEach(function(tabId) {
            var tab = document.getElementById(tabId);
            if (tab) {
                tab.addEventListener('input', function() { markCustomScenario(); });
            }
        });

        // Also listen on scenario table
        var tableWrapper = document.getElementById('scenarioTableWrapper');
        if (tableWrapper) {
            tableWrapper.addEventListener('input', function() { markCustomScenario(); });
        }
    })();

    // Region buttons — sync with hidden radio inputs
    var _regionIdMap = { us: 'regionUS', china: 'regionChina', row: 'regionRoW', world: 'regionWorld' };
    document.querySelectorAll('.region-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var region = this.getAttribute('data-region');
            var radio = document.getElementById(_regionIdMap[region] || 'regionUS');
            if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change')); }
            // Update button styles
            document.querySelectorAll('.region-btn').forEach(function(b) {
                b.style.background = '#f5f5f5'; b.style.color = '#555'; b.style.fontWeight = '500';
                b.classList.remove('sg-on');
            });
            this.style.background = '#555'; this.style.color = 'white'; this.style.fontWeight = '600';
            this.classList.add('sg-on');
        });
    });

    // Navigation buttons — click to open tab, re-click to return to growth model
    var _activeNavTab = null;
    var _navButtons = document.querySelectorAll('[data-tab]:not(.main-tab-bar [data-tab])');

    function updateNavButtonStyles() {
        _navButtons.forEach(function(b) {
            var tabId = b.getAttribute('data-tab');
            // Model Explanation is emphasized: stays bold + darker border/text even when inactive.
            var emphasized = (tabId === 'model-explanation');
            if (tabId === _activeNavTab) {
                b.style.background = '#555';
                b.style.color = 'white';
                b.style.fontWeight = '600';
                b.classList.add('sg-on');
            } else if (emphasized) {
                b.style.background = '#fafafa';
                b.style.color = '#333';
                b.style.fontWeight = '600';
                b.style.borderColor = '#aaa';
                b.classList.remove('sg-on');
            } else {
                b.style.background = '#f5f5f5';
                b.style.color = '#555';
                b.style.fontWeight = '500';
                b.classList.remove('sg-on');
            }
        });
    }

    _navButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var tab = this.getAttribute('data-tab');
            if (tab === _activeNavTab) {
                switchTab('growth-model');
                _activeNavTab = null;
            } else {
                switchTab(tab);
                _activeNavTab = tab;
            }
            updateNavButtonStyles();
        });
    });

    // Preset buttons: Default World (endogenous) vs Plan A Scenario (exogenous managed)
    (function() {
        var btnDefault = document.getElementById('presetDefault');
        var btnScenario = document.getElementById('presetScenario');
        var endogCheckbox = document.getElementById('useEndogQuantities');

        // Anchor-year maps — CurveWidget.setAnchors() reads these and interpolates
        var SCENARIO_OVERRIDES = {
            // World AI stock (raw H100e, Jan-1) from the compute supplement (-mg4 version):
            // §1.1 EUV-chain buildout + China-domestic add-on = WORLD_STOCK in
            // h100eBuildoutModel.ts = 8.6/22.4/57.1/135.2/289M (2025-2029), then the Deal2030
            // figure's PLAN-A ("deal") 2030.0 stock 489M (not the no-deal 537M), then the
            // §2.3 WORLD_M mid-years 926M/3.16B/17B/58B (2031-2034) into 100B@2035, 1T@2040.
            // Year-by-year anchors through 2035 pin the ramp to the ground truth, so the
            // old sigmoid segment override is gone (exponential = §2.3's logInterp).
            "Total Compute in H100e": {2025: 8.6e6, 2026: 22.4e6, 2027: 57.1e6, 2028: 135.2e6, 2029: 289e6, 2030: 489e6, 2031: 926e6, 2032: 3.16e9, 2033: 17e9, 2034: 58e9, 2035: 100e9, 2040: 1e12},
            "Public deployment %": {2025: 40, 2026: 50, 2029: 50, 2030: 75, 2031: 60, 2040: 10},
            "AI Copies per H100e": {2025: 20, 2029: 3.5, 2030: 2, 2035: 0.02, 2040: 0.01},
            "Human-equivs per AI Copy": {2025: 0.45, 2029: 3.6, 2030: 2.85, 2035: 3.65, 2040: 4.3},
            "Human-equivs per AI Copy@segmentMethod": {2030: 'exponential'},
            // Frontier rows use the widgets' global 'smooth' (monotone PCHIP)
            // interpolation for the 2035→2040 approach to 99%. There USED to be
            // a {2035: 'sigmoid'} segment override on both frontiers, but it
            // never made it into the page-load run (applySegmentMethods set it
            // on the widget without rewriting the row, so it only bit on the
            // NEXT preset click) — which meant clicking "Plan A Scenario" (and
            // the Outputs-Excel export flow, which clicks it per combo) solved a
            // slightly different frontier path than the page-load defaults every
            // published number comes from (~0.8% lower 2034 permit revenue, ~4%
            // higher late-year LFP). The page-load smooth path is the canonical
            // one, so the sigmoid overrides are gone: preset clicks and the
            // export now reproduce the page-load solve exactly.
            "Cognitive Automation Frontier": {2025: 4, 2029: 20, 2030: 22, 2035: 95, 2040: 99},
            "Robots": {2025: 10e6, 2030: 23e6, 2035: 1e9, 2040: 70e9},
            "Human-equivs per Robot": {2025: 1.0, 2030: 1.5, 2035: 2.5, 2040: 4.0},
            "Physical Automation Frontier": {2025: 2, 2030: 5, 2035: 95, 2040: 99},
            // Plan A: R&D allocations peak at AC date then taper as international
            // regime kicks in. Must be explicit here so they get restored when
            // switching back from Default World (which sets these higher).
            "L_eff on HW R&D (%)":    {2025: 0.025, 2030: 0.05, 2032: 0.1,  2035: 0.005, 2040: 0.000025},
            "L_eff on Robot R&D (%)": {2025: 0.01,  2030: 0.04, 2032: 0.25, 2035: 0.02,  2040: 0.0002},
            // Ownership-share convergence under the Plan A international regime:
            // US/China/RoW converge from 2025 starting shares to 35/20/45 (≈ proxies
            // for current GDP weighting) by 2035, holding through 2040. Same for
            // both AI chips and robots.
            "US Share of Compute":    {2025: 75, 2032: 75, 2035: 35, 2040: 35},
            "China Share of Compute": {2025: 12, 2032: 12, 2035: 20, 2040: 20},
            "US Share of Robots":     {2025: 15, 2032: 15, 2035: 35, 2040: 35},
            "China Share of Robots":  {2025: 70, 2032: 70, 2035: 20, 2040: 20}
        };
        var DEFAULT_OVERRIDES = {
            // AI/robot QUANTITY params match Plan A through 2030 (the world is the
            // same in both scenarios until the deal bites; Default World only splits
            // once its endogenous investment loop takes over from 2031). Anchors ≤2030
            // are copied from SCENARIO_OVERRIDES — EXCEPT the 2030 AI-compute stock,
            // which uses the NO-DEAL counterfactual (537M installed H100e at 2030.0 vs
            // Plan A's 489M "deal" value — compute supplement §2.1 Plan A counterfactual).
            // Robots match Plan A at 2030. >2030 anchors are Default World's own.
            "Total Compute in H100e": {2025: 8.6e6, 2026: 22.4e6, 2027: 57.1e6, 2028: 135.2e6, 2029: 289e6, 2030: 537e6},
            "Public deployment %": {2025: 40, 2026: 50, 2029: 50, 2030: 75, 2040: 50},
            "AI Copies per H100e": {2025: 20, 2029: 3.5, 2030: 2.0, 2035: 2.0, 2040: 2.0},
            "Human-equivs per AI Copy": {2025: 0.45, 2029: 3.6, 2030: 2.85, 2035: 3.65, 2040: 4.3},
            "Human-equivs per AI Copy@segmentMethod": {2030: 'exponential'},
            "Robots": {2025: 10e6, 2030: 23e6},
            "Human-equivs per Robot": {2025: 1.0, 2030: 1.5, 2031: 4, 2033: 1000, 2040: 10000},
            "Cognitive Automation Frontier": {2025: 4, 2029: 20, 2030: 33, 2031: 100, 2040: 100},
            "Physical Automation Frontier": {2025: 2, 2029: 5, 2030: 20, 2031: 100, 2040: 100},
            "L_eff on HW R&D (%)": {2025: 0.025, 2030: 0.05, 2032: 0.2, 2035: 0.2, 2040: 0.2},
            "L_eff on Robot R&D (%)": {2025: 0.01, 2030: 0.04, 2032: 0.3, 2035: 0.3, 2040: 0.3},
            // Ownership shares: flat at 2025 values across the whole horizon
            // (no convergence regime in Default World — the regional split is
            // assumed to persist in absence of the Plan A multilateral arrangement).
            "US Share of Compute":    {2025: 75, 2040: 75},
            "China Share of Compute": {2025: 12, 2040: 12},
            "US Share of Robots":     {2025: 15, 2040: 15},
            "China Share of Robots":  {2025: 70, 2040: 70}
        };

        function applyOverrides(overrides) {
            // Set anchor values directly on existing CurveWidgets
            // overrides: { "label": {2025: val, 2030: val, ...}, "label@segmentMethod": {2035: 'sigmoid'} }
            // setAnchors updates widget state + writes interpolated values to TEMPLATE_ROWS
            // Segment overrides (per anchor year) are applied AFTER setAnchors and the widget refreshed.
            function applySegmentMethods(widget, label) {
                var segOver = overrides[label + '@segmentMethod'];
                if (!segOver) return;
                if (!widget.state.segmentOverrides) widget.state.segmentOverrides = {};
                Object.keys(segOver).forEach(function(yr) {
                    widget.state.segmentOverrides[yr] = segOver[yr];
                });
                // Write the re-interpolated values back to TEMPLATE_ROWS (not just a
                // re-render): setAnchors above already wrote the rows using the PREVIOUS
                // segment overrides, so without this write the new override sits latent
                // on the widget and only takes effect on the NEXT setAnchors — which is
                // exactly how the old frontier sigmoid override ended up applied on
                // preset re-clicks (and in the Outputs-Excel export) but never at page
                // load, silently forking the two solves.
                CurveWidget._onUpdate(widget.state);
            }
            if (typeof AITab !== 'undefined' && AITab.widgets) {
                Object.keys(AITab.widgets).forEach(function(key) {
                    var w = AITab.widgets[key];
                    if (w && w.setAnchors && w._label && overrides[w._label]) {
                        w.setAnchors(overrides[w._label]);
                        applySegmentMethods(w, w._label);
                    }
                });
                // Update derived rows (Public deployment H100e, AI Copies, etc.)
                if (AITab._updateDerived) AITab._updateDerived();
            }
            if (typeof Robotics !== 'undefined' && Robotics.simpleWidgets) {
                Object.keys(Robotics.simpleWidgets).forEach(function(key) {
                    var w = Robotics.simpleWidgets[key];
                    if (w && w.setAnchors && w._label && overrides[w._label]) {
                        w.setAnchors(overrides[w._label]);
                        applySegmentMethods(w, w._label);
                    }
                });
                if (Robotics._updateSimpleDerived) Robotics._updateSimpleDerived();
            }
            // R&D allocation widgets
            if (typeof rdAllocWidgets !== 'undefined') {
                if (rdAllocWidgets.ai && rdAllocWidgets.ai.setAnchors && overrides['L_eff on HW R&D (%)']) {
                    rdAllocWidgets.ai.setAnchors(overrides['L_eff on HW R&D (%)']);
                }
                if (rdAllocWidgets.robot && rdAllocWidgets.robot.setAnchors && overrides['L_eff on Robot R&D (%)']) {
                    rdAllocWidgets.robot.setAnchors(overrides['L_eff on Robot R&D (%)']);
                }
            }
            // Rebuild scenario table from updated TEMPLATE_ROWS
            if (typeof buildScenarioTable === 'function') buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
        }

        // Hide/show quantity widgets based on endogenous mode
        function setQuantityVisibility(hidden) {
            // ONLY Total Compute and Robots are endogenously decided by the
            // model in Default World — those get hidden in default mode and
            // replaced by a derived "model-computed" display below.
            // Public deployment % and AI Copies per H100e are user-set
            // conversion factors that the endog code path STILL reads
            // (see _renderEndogDerived), so they stay visible in both modes.
            var qLabels = ['Total Compute in H100e', 'Robots'];
            qLabels.forEach(function(label) {
                var containers = document.querySelectorAll('.curve-widget-container h4');
                containers.forEach(function(h4) {
                    if (h4.textContent === label) {
                        h4.closest('.curve-widget-container').style.display = hidden ? 'none' : '';
                    }
                });
            });
            // Toggle the visibility of the matching derived "model-computed"
            // displays — these stand in for the hidden input widgets in
            // default mode so the user always sees a Quantity chart.
            var endogDerived = [
                ['ai-derived-total-compute-endog', hidden],     // shows endog Total Compute
                ['r-derived-robots-quantity-endog', hidden]     // shows endog Robots count
            ];
            endogDerived.forEach(function(pair) {
                var el = document.getElementById(pair[0]);
                if (el) el.style.display = pair[1] ? '' : 'none';
            });
        }

        function setPreset(mode) {
            document.getElementById('customPresetLabel').style.display = 'none';
            var capTradeValue;
            if (mode === 'default') {
                btnDefault.style.background = '#333'; btnDefault.style.color = 'white';
                btnScenario.style.background = 'white'; btnScenario.style.color = '#333';
                btnDefault.classList.add('active'); btnScenario.classList.remove('active');
                endogCheckbox.checked = true;
                document.getElementById('usePredictedOutput').checked = true;
                // Default World: no cap-and-trade policy intervention
                var csCapTradeEl = document.getElementById('cs_cap_trade');
                if (csCapTradeEl) csCapTradeEl.checked = false;
                capTradeValue = false;
                // β_w (wage sensitivity of LFP): higher in Default World — fewer
                // institutional buffers, so labor supply tracks wages more strongly.
                var betaWEl_d = document.getElementById('beta_w');
                if (betaWEl_d) betaWEl_d.value = '1.5';
                // σ_Y (K-L elasticity): 1.1 — AI-era capital substitutes for
                // labor more directly than historical capital did.
                var sigmaKEl_d = document.getElementById('sigma_K');
                if (sigmaKEl_d) sigmaKEl_d.value = '1.1';
                // β_u (citizen-dividend sensitivity of LFP): 1.5 in Default World.
                var betaUEl_d = document.getElementById('beta_u');
                if (betaUEl_d) betaUEl_d.value = '1.5';
                applyOverrides(DEFAULT_OVERRIDES);
                setQuantityVisibility(true); // hide quantities — they're endogenous
            } else {
                btnScenario.style.background = '#333'; btnScenario.style.color = 'white';
                btnDefault.style.background = 'white'; btnDefault.style.color = '#333';
                btnScenario.classList.add('active'); btnDefault.classList.remove('active');
                endogCheckbox.checked = false;
                document.getElementById('usePredictedOutput').checked = true;
                document.getElementById('useTaxation').checked = true;
                document.getElementById('useIncomeDistribution').checked = true;
                document.getElementById('useLand').checked = true;
                document.getElementById('useCostSide').checked = true;
                // Plan A Scenario: cap-and-trade is the central policy
                var csCapTradeEl2 = document.getElementById('cs_cap_trade');
                if (csCapTradeEl2) csCapTradeEl2.checked = true;
                capTradeValue = true;
                // β_w (wage sensitivity of LFP): lower in Plan A — citizen dividends
                // and the international regime cushion the wage→participation link.
                var betaWEl_p = document.getElementById('beta_w');
                if (betaWEl_p) betaWEl_p.value = '0.4';
                // σ_Y (K-L elasticity): 1.1 — same structural value as Default
                // World (production technology does not depend on the policy).
                var sigmaKEl_p = document.getElementById('sigma_K');
                if (sigmaKEl_p) sigmaKEl_p.value = '1.1';
                // β_u (citizen-dividend sensitivity of LFP): 1.0 in Plan A
                // (July 2026: lowered from 1.25 — softer dividend pull out of
                // the labor force; late-year employment bottoms ~11.5% not ~5.6%).
                var betaUEl_p = document.getElementById('beta_u');
                if (betaUEl_p) betaUEl_p.value = '1.0';
                applyOverrides(SCENARIO_OVERRIDES);
                setQuantityVisibility(false); // show quantities — they're exogenous
            }
            // (Cost-side state is global now — the cs_cap_trade checkbox set above
            // IS the single world-level setting; nothing to propagate per region.)
        }

        btnDefault.addEventListener('click', function() {
            setPreset('default');
            switchTab('growth-model');
            _activeNavTab = null;
            updateNavButtonStyles();
            setTimeout(runModelCore, 100);
        });
        btnScenario.addEventListener('click', function() {
            setPreset('scenario');
            switchTab('growth-model');
            _activeNavTab = null;
            updateNavButtonStyles();
            setTimeout(runModelCore, 100);
        });

        // Expose for init-time auto-apply (single source of truth = SCENARIO_OVERRIDES / DEFAULT_OVERRIDES)
        window._applyPresetOverrides = function(mode) {
            // Efficiency ("Human-equivs per AI Copy") is the §2.5 capability factor for BOTH presets.
            // Point both overrides at the live §2.5 anchors so editing scripts/exportCopiesSpeedLabor.ts
            // flows through, instead of the stale hard-coded values. (The curve widget can still edit it.)
            if (typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.efficiencyAnchors) {
                SCENARIO_OVERRIDES['Human-equivs per AI Copy'] = window._copiesSpeedLabor.efficiencyAnchors;
                DEFAULT_OVERRIDES['Human-equivs per AI Copy'] = window._copiesSpeedLabor.efficiencyAnchors;
            }
            if (mode === 'default') applyOverrides(DEFAULT_OVERRIDES);
            else applyOverrides(SCENARIO_OVERRIDES);
        };
        // Expose full preset switch (overrides + endog mode + cap-trade) for the
        // Output Overview comparison feature, which needs to flip presets twice.
        window._setPreset = setPreset;
    })();

    // ========================================
    // OUTPUT OVERVIEW BUTTON
    // Runs both presets, captures Y trajectories, renders a comparison chart pair,
    // then restores the user's original preset so the Growth Model tab stays consistent.
    // ========================================
    document.getElementById('presetOverview').addEventListener('click', function() {
        var btnOverview = this;
        var btnScenario = document.getElementById('presetScenario');
        var btnDefault  = document.getElementById('presetDefault');

        // Save user's currently-selected preset so we can restore at the end
        var origPreset = btnScenario.classList.contains('active') ? 'scenario'
                       : btnDefault.classList.contains('active')  ? 'default'
                       : 'scenario';

        var origLabel = btnOverview.textContent;
        btnOverview.textContent = 'Running…';
        btnOverview.disabled = true;

        // setTimeout(0) so the UI repaints with "Running..." before the heavy work
        setTimeout(function() {
            try {
                // Run Plan A
                window._setPreset('scenario');
                _runModelCoreInner();
                var planAResults = (window._lastOutputResults || []).slice();

                // Run Default World
                window._setPreset('default');
                _runModelCoreInner();
                var defaultResults = (window._lastOutputResults || []).slice();

                // Restore user's original preset and re-run so the Growth Model tab
                // reflects what they had before clicking Output Overview.
                window._setPreset(origPreset);
                _runModelCoreInner();

                // Render comparison
                if (window._overviewCharts) {
                    if (window._overviewCharts.yChart)  window._overviewCharts.yChart.destroy();
                    if (window._overviewCharts.dtChart) window._overviewCharts.dtChart.destroy();
                }
                var fullYears = TEMPLATE_YEARS.slice();
                window._overviewCharts = createOutputOverviewCharts(planAResults, defaultResults, fullYears);

                // Switch to overview tab
                window.switchTab('output-overview');
            } catch (e) {
                console.error('Output Overview failed:', e);
                alert('Output Overview failed: ' + e.message);
            } finally {
                btnOverview.textContent = origLabel;
                btnOverview.disabled = false;
            }
        }, 10);
    });

    document.getElementById('sidePanelToggle').addEventListener('click', function() {
        var panel = document.getElementById('sidePanel');
        var tab = document.getElementById('sidePanelToggle');
        var isCollapsed = panel.classList.toggle('collapsed');
        if (isCollapsed) {
            tab.classList.remove('open');
            tab.innerHTML = 'Parameters &#x25C0;';
        } else {
            tab.classList.add('open');
            tab.innerHTML = 'Close &#x25B6;';
        }
    });

    // Side panel Run Model button — delegates to main button (which has runModelCore listener)
    document.getElementById('runModelSidePanel').addEventListener('click', function() {
        document.getElementById('runModel').click();
    });

    // Surplus tab Run Model button — delegates to main button
    document.getElementById('runModelSurplus').addEventListener('click', function() {
        document.getElementById('runModel').click();
    });

    // Cost-side side panel Run Model button — delegates to main button
    document.getElementById('runModelCsSidePanel').addEventListener('click', function() {
        document.getElementById('runModel').click();
    });

    // Cost-side side panel toggle
    document.getElementById('csSidePanelToggle').addEventListener('click', function() {
        var panel = document.getElementById('csSidePanel');
        var tab = document.getElementById('csSidePanelToggle');
        var isCollapsed = panel.classList.toggle('collapsed');
        if (isCollapsed) {
            tab.classList.remove('open');
            tab.innerHTML = 'Parameters &#x25C0;';
        } else {
            tab.classList.add('open');
            tab.innerHTML = 'Close &#x25B6;';
        }
    });

    // ========================================
    // Main App Logic
    // ========================================

    let loadedData = null;

    function showStatus(message, type) {
        const statusEl = document.getElementById('status');
        statusEl.textContent = message;
        statusEl.className = 'status ' + type;
        statusEl.classList.remove('hidden');
    }

    function hideStatus() {
        const statusEl = document.getElementById('status');
        statusEl.classList.add('hidden');
    }

    document.getElementById('fileInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const csvText = event.target.result;
                const parsed = parseCSV(csvText);
                populateTableFromLoadedData(parsed);
                hideStatus();
            } catch (err) {
                showStatus('Error parsing file: ' + err.message, 'error');
            }
        };
        reader.readAsText(file);
    });

    // Compute the fraction of total savings that should go to traditional capital K.
    // Uses previous year's factor income shares: K gets its share of total capital-type income
    // (capital + AI + robot). AI/robot investment is accounting-only (quantities are exogenous).
    function traditionalKShareOfSavings(prevSol) {
        if (!prevSol) return 1.0;
        var capShare = prevSol.capital_share || 0;
        var aiShare = prevSol.ai_share || 0;
        var robotShare = prevSol.robot_share || 0;
        var totalCapType = capShare + aiShare + robotShare;
        if (totalCapType < 1e-12) return 1.0;
        return Math.max(0, Math.min(1, capShare / totalCapType));
    }

    // Compute the "frontier TFP" — the highest base-year TFP across regions.
    // Used as the convergence target so that all regions approach the same
    // productivity level as automation completes (rather than each region
    // multiplying its own base independently).
    //
    // Calibrates each of US, China, RoW with the active params (alpha, sigma_K,
    // etc.) so the comparison is consistent. World is excluded from the max
    // calculation since it's a sum-aggregate, not a real region.
    function computeRegionalFrontierTFP(params) {
        // Include 'global' (World) so when the active region IS World, the
        // frontier is at least A_World — meaning the multiplier interpretation
        // ("k× the frontier at full automation") matches what the user expects.
        var regions = ['us', 'china', 'row', 'global'];
        var maxA = 0;
        for (var i = 0; i < regions.length; i++) {
            try {
                var data = readTableDataForRegion(regions[i]);
                if (!data || data.length === 0) continue;
                var baseRow = data[0];
                if (!baseRow || !isFinite(baseRow.Y) || baseRow.Y <= 0) continue;
                var K_0 = params.initial_KY_ratio * baseRow.Y;
                var baseRowWithK = Object.assign({}, baseRow, { K: K_0 });
                var baseResult = solveMuOneYear(baseRowWithK, params);
                if (!baseResult || !isFinite(baseResult.L_eff) || baseResult.L_eff <= 0) continue;
                var A_region = calibrateTFP(
                    baseRow.Y, K_0, baseResult.L_eff,
                    params.alpha, params.sigma_K, params.K0_base, params.Leff0_base
                );
                if (isFinite(A_region) && A_region > maxA) maxA = A_region;
            } catch (e) {
                // skip — fall back to no frontier if any region fails to calibrate
            }
        }
        return maxA;
    }

    // TFP convergence: A(t) = A_base × (target/A_base)^w(t),
    // where target = A_frontier × multiplier and w(t) = avg(f_c, f_p) ∈ [0,1].
    //
    // Captures AI-driven productivity diffusion: as automation rises toward 100%,
    // every region's TFP approaches the same global frontier (= max of US, China,
    // RoW base TFPs) optionally amplified by a multiplier.
    //   - multiplier = 1.0 (default): all regions converge to the highest 2025 TFP
    //   - multiplier > 1: AI also lifts the frontier itself
    //
    // Frontier is pre-computed via computeRegionalFrontierTFP and stashed on
    // params._A_frontier. If unavailable, falls back to A_base × multiplier^w
    // (per-region uniform boost — the previous behaviour).
    //
    // Reads automation frontiers from the row's bar_auto_c / bar_auto_p, which
    // are stored as FRACTIONS in [0,1] internally (the table-cell display
    // multiplies by 100 to render as a percentage). So the convergence weight
    // is simply (f_c + f_p) / 2 — no extra /100 needed.
    function computeTFPAtYear(A_base, year, params, row) {
        var mult = (params && isFinite(params.tfp_convergence) && params.tfp_convergence > 0)
            ? params.tfp_convergence : 1.0;
        var frontier = (params && isFinite(params._A_frontier) && params._A_frontier > 0)
            ? params._A_frontier : A_base; // fallback: no cross-region target
        var target = frontier * mult;
        if (Math.abs(target / A_base - 1.0) < 1e-9) return A_base;
        var f_c = (row && isFinite(row.bar_auto_c)) ? row.bar_auto_c : 0;
        var f_p = (row && isFinite(row.bar_auto_p)) ? row.bar_auto_p : 0;
        var w = Math.max(0, Math.min(1, (f_c + f_p) / 2));
        return A_base * Math.pow(target / A_base, w);
    }

    // Lightweight model run: returns array of {year, Y_predicted} for GWP breakdown
    // Runs the same solver logic but skips land, distribution, and endogenous labor
    // Aggregate US + China + RoW results into a single "World = sum" results array.
    // Used for the main-model charts in World region view so the identity US+CH+RoW=World holds.
    // Flow/stock variables are summed; prices/rates are GDP-weighted averages.
    // Factor income shares are recomputed from the summed incomes.
    // Fields not listed are not aggregated (scenario-exploration/cost charts should use the
    // standalone World-params sim instead).
    function aggregateRegionalResults(usResults, chinaResults, rowResults) {
        // Year-key each region so World aggregates matching calendar years regardless of
        // array offset or length — robust to a region truncating early at its singularity
        // cutoff. The intersection of years present in ALL three preserves the exact
        // US+CH+RoW=World identity (a year is summed only when every region has it).
        function _byYear(arr) { var m = {}; (arr || []).forEach(function(x) { if (x && x.year != null && m[x.year] === undefined) m[x.year] = x; }); return m; }
        var _uMap = _byYear(usResults), _cMap = _byYear(chinaResults), _rMap = _byYear(rowResults);
        var _years = Object.keys(_uMap).map(Number)
            .filter(function(y) { return _cMap[y] !== undefined && _rMap[y] !== undefined; })
            .sort(function(a, b) { return a - b; });
        var out = [];
        var sumKeys = ['Y','Y_predicted','K','K_predicted','K_Y','K_C','K_R','K_labor',
            'H','H_cog','H_phys','H_data','Hc','Hp','H_cog_allocated','H_phys_allocated','H_trust',
            'L_eff','L_cog','L_phys','AI_cog','R_phys','WorkingAgePop',
            'H100e','Q_robot',
            // Compute / robot stocks downstream cost-model and energy charts read directly:
            'total_compute_h100e',
            'cog_h_auto','cog_h_non','phys_h_auto','phys_h_non',
            'cog_L_auto','cog_L_non','phys_L_auto','phys_L_non',
            'human_cog_income','human_phys_income','profit','L_endogenous',
            'trust_income'];
        // Y-weighted intensive quantities (prices, ratios, fractions). Y-weighting is
        // exact for things where X·Y_region = X_total income flow (wages, rentals,
        // factor shares) and a reasonable proxy elsewhere.
        // NOTE: participation_rate is intentionally NOT in this list — it's recomputed
        // post-sum as L_endogenous / WorkingAgePop (the correct world LFP definition).
        var wavgKeys = ['r','wc','wp','qc','qr','wc_auto','wc_non','wp_auto','wp_non',
            'mu_h_c','mu_h_p','mu_h_c_min','mu_h_p_min','ell_c',
            'savings_rate_eff','effective_wage','wbar',
            'copies_per_h100e','equivs_per_ai','equivs_per_robot','h100e_per_ai_copy',
            // Public-deployment fraction (passed-through input, not stock — Y-weighted avg).
            'inference_pct',
            'bar_auto_c','bar_auto_p'];
        for (var i = 0; i < _years.length; i++) {
            var _yr = _years[i];
            var u = _uMap[_yr] || {};
            var c = _cMap[_yr] || {};
            var r = _rMap[_yr] || {};
            var uY = u.Y_predicted || u.Y || 0;
            var cY = c.Y_predicted || c.Y || 0;
            var rY = r.Y_predicted || r.Y || 0;
            var totY = uY + cY + rY;
            var agg = { year: _yr };
            sumKeys.forEach(function(k) {
                agg[k] = (u[k] || 0) + (c[k] || 0) + (r[k] || 0);
            });
            wavgKeys.forEach(function(k) {
                if (totY <= 0) { agg[k] = u[k] || 0; return; }
                agg[k] = ((u[k] || 0) * uY + (c[k] || 0) * cY + (r[k] || 0) * rY) / totY;
            });
            // participation_rate: correct World LFP is total L / total WAP, not a
            // Y-weighted average of regional LFPs. Sum keys above already gave us
            // agg.L_endogenous and agg.WorkingAgePop.
            agg.participation_rate = (agg.WorkingAgePop > 0)
                ? (agg.L_endogenous / agg.WorkingAgePop)
                : 0;
            // TFP — keep US's as representative (main charts plot it only in multi-region mode anyway)
            agg.A_tfp = u.A_tfp;
            agg.A = u.A;
            // Factor income shares: Y-weighted average of per-region shares.
            // This is equivalent to (Σ share_i × Y_i) / (Σ Y_i), i.e. summing actual
            // factor incomes in each region and dividing by total Y. Crucially it does
            // NOT use aggregated quantities (r×K, qc×AI_cog, …) because the aggregated
            // r is itself a weighted average, so that product would be wrong:
            //     Σ (r_i × K_i)  ≠  avg(r) × Σ K_i.
            // With Cobb-Douglas capital (same α across regions), this gives a flat capital
            // share in World exactly equal to α, matching each region's share.
            var shareKeys = ['capital_share','ai_share','robot_share',
                             'human_cog_share','human_phys_share','trust_share'];
            shareKeys.forEach(function(k) {
                if (totY <= 0) { agg[k] = u[k] || 0; return; }
                agg[k] = ((u[k] || 0) * uY + (c[k] || 0) * cY + (r[k] || 0) * rY) / totY;
            });
            out.push(agg);
        }
        return out;
    }

    // (aggregateCostSideResults — the US+China+RoW cost-side aggregator — was
    // removed 2026-07: the cost side now runs ONCE on world stocks, see
    // getWorldCostRun in _runModelCoreInner and PERMIT_REVENUE_SPLIT.)

    function runModelForOutput(data, params) {

        var results = [];
        var doPredicted = isPredictedOutputMode() && !params._force_spreadsheet_mode;

        // Clone params to avoid mutating shared state
        var p = Object.assign({}, params);

        if (doPredicted) {
            var K_0 = p.initial_KY_ratio * data[0].Y;
            var baseRowWithK = Object.assign({}, data[0], { K: K_0 });

            // Calibration: handle CES normalization (σ_K≠1)
            var sigma_K_calib = p.sigma_K || 1.0;
            var useCES = Math.abs(sigma_K_calib - 1.0) >= 1e-10;

            var baseResult = solveMuOneYear(baseRowWithK, p);

            // CES normalization bases (needed when σ_K ≠ 1)
            if (useCES) {
                p.K0_base = K_0;
                p.Leff0_base = baseResult.L_eff;
                // Re-solve with CES normalization active
                baseResult = solveMuOneYear(baseRowWithK, p);
                p.Leff0_base = baseResult.L_eff;
            }

            var A_base = calibrateTFP(data[0].Y, K_0,
                baseResult.L_eff, p.alpha, p.sigma_K, p.K0_base, p.Leff0_base);

            // Pre-compute the global TFP frontier (max base-year TFP across US,
            // China, RoW). Stashed on params so computeTFPAtYear can blend the
            // active region's A_base toward this frontier as automation rises.
            p._A_frontier = computeRegionalFrontierTFP(p);

            var prev_Y = data[0].Y;
            var prev_K = K_0;
            var prev_sol = null;

            for (var i = 0; i < data.length; i++) {
                var row = data[i];
                var A = computeTFPAtYear(A_base, row.year || (2025 + i), p, row);
                var Y_t;

                var solution;
                if (i === 0) {
                    Y_t = data[0].Y;
                    var rowWithK0 = Object.assign({}, row, { K: K_0 });
                    solution = solveMuOneYear(rowWithK0, p);
                    solution.Y_predicted = Y_t;
                    solution.K = K_0;
                    // Store base-year r for savings rate calibration
                    p._r_base_savings = solution.r || 0.14;

                    solution.savings_rate_eff = p.savings_rate;
                } else {
                    // Endogenous savings rate: responds to interest rate
                    var s_eff = computeSavingsRate(p, prev_sol);
                    // R&D labor cost — deducted from the investable savings pool.
                    // R&D labor still contributes to Y (part of L_eff) but the wages paid to
                    // R&D workers are imputed here as a drain on savings available for K.
                    var rdAllocSchedule = (typeof readRdAllocTable === 'function') ? readRdAllocTable() : null;
                    var rd_alloc_total = 0;
                    if (rdAllocSchedule) {
                        rd_alloc_total = ((rdAllocSchedule.ai[i] != null ? rdAllocSchedule.ai[i] : 0.025) +
                                          (rdAllocSchedule.robot[i] != null ? rdAllocSchedule.robot[i] : 0.01)) / 100;
                    }
                    var labor_share_pa = 1 - (p.alpha || 0.43);
                    var rd_cost_pa = rd_alloc_total * labor_share_pa * prev_Y;
                    var gross_savings_pa = s_eff * prev_Y;
                    var K_investment = Math.max(0, gross_savings_pa - rd_cost_pa);
                    var K_t = K_investment + prev_K * (1 - p.delta_K);
                    var rowWithK = Object.assign({}, row, { K: K_t });
                    solution = solveYearWithPredictedOutput(rowWithK, p, A, prev_Y * 1.05);
                    solution.savings_rate_eff = s_eff;
                    solution._rd_cost = rd_cost_pa;
                    solution._gross_savings = gross_savings_pa;
                    Y_t = solution.Y_predicted;
                    prev_K = K_t;
                }

                // Populate LFP / labor-display fields that downstream charts &
                // the aggregator read. runModelForOutput uses solveYearWithPredictedOutput
                // (not the endogenous-labor variant) so these aren't set automatically.
                var WAP_po = row.WorkingAgePop || data[0].WorkingAgePop || 270e6;
                var L_used_po = solution.H_cog || row.H_data || row.H_cog || 0;
                var wbar_po = computeAverageWage(solution.wc || 0, solution.wp || 0, solution.ell_c || 0);
                solution.L_endogenous = L_used_po;
                solution.wbar = wbar_po;
                solution.effective_wage = wbar_po;
                solution.participation_rate = (WAP_po > 0) ? (L_used_po / WAP_po) : 0;

                results.push({ year: row.year, ...row, ...solution, Y_predicted: Y_t, A_tfp: A, A_tfp_base: A_base });
                prev_Y = Y_t;
                prev_sol = solution;
            }
        } else {
            // Spreadsheet mode: Y is taken directly from the data
            for (var i = 0; i < data.length; i++) {
                var row_sp = data[i];
                var sol_sp = solveMuOneYear(row_sp, p);
                var WAP_sp = row_sp.WorkingAgePop || data[0].WorkingAgePop || 270e6;
                var L_used_sp = sol_sp.H_cog || row_sp.H_data || row_sp.H_cog || 0;
                var wbar_sp = computeAverageWage(sol_sp.wc || 0, sol_sp.wp || 0, sol_sp.ell_c || 0);
                sol_sp.L_endogenous = L_used_sp;
                sol_sp.wbar = wbar_sp;
                sol_sp.effective_wage = wbar_sp;
                sol_sp.participation_rate = (WAP_sp > 0) ? (L_used_sp / WAP_sp) : 0;
                results.push({ year: row_sp.year, ...row_sp, ...sol_sp, Y_predicted: row_sp.Y, A_tfp: 1, A_tfp_base: 1 });
            }
        }
        return results;
    }

    // ========================================
    // Run Model Core Function
    // ========================================
    // Endogenous savings rate: power-law response to interest rate
    // s(r) = s_base × (r / r_base)^η, capped at 1.0
    // s_base = current savings rate (e.g. 0.19 US)
    // r_base = base-year interest rate (MPK at t=0)
    // η = savings elasticity w.r.t. (1+r) / (1+r_base) (default 0.8)
    function computeSavingsRate(params, prev_sol) {
        if (!prev_sol) return params.savings_rate;
        if (!params.endogenous_savings) return params.savings_rate;
        var s_base = params.savings_rate;
        var eta = params.savings_eta || 0.8;
        var r = prev_sol.r || 0;
        var r_base = params._r_base_savings || 0.14;

        // Boskin (1978)-style constant-elasticity response on the gross return (1+r):
        //   s(r) = s_base × ((1+r) / (1+r_base))^η
        // This is numerically stable when r is near 0 and matches the log-linear
        // specification Boskin used in his empirical work on savings elasticity.
        var ratio = (1 + r) / (1 + r_base);
        if (!isFinite(ratio) || ratio <= 0) return s_base;
        var s = s_base * Math.pow(ratio, eta);
        return Math.min(1.0, Math.max(0.01, s));
    }

    function runModelCore() {
        // Show loading state on ALL region toggles (Growth Model + Surplus tabs)
        var regionToggles = document.querySelectorAll('.region-toggle');
        regionToggles.forEach(function(toggle) {
            toggle.classList.add('loading');
            // Mark the checked label as selected for the spinner
            var checkedRadio = toggle.querySelector('input:checked');
            if (checkedRadio) {
                var label = toggle.querySelector('label[for="' + checkedRadio.id + '"]');
                if (label) label.classList.add('selected');
            }
        });

        // Use setTimeout to allow the loading UI to render before heavy computation
        setTimeout(function() {
            _runModelCoreInner(regionToggles);
        }, 10);
    }

    function _runModelCoreInner(regionToggles) {

        try {
            loadedData = readTableData();
        } catch (err) {
            showStatus('Error reading scenario data: ' + err.message, 'error');
            if (regionToggles) {
                regionToggles.forEach(function(toggle) {
                    toggle.classList.remove('loading');
                    toggle.querySelectorAll('label').forEach(function(l) { l.classList.remove('selected'); });
                });
            }
            return;
        }

        try {
            const useLand = isLandMode();
            const modeDescs = [];
            if (useLand) modeDescs.push('land');
            showStatus(`Running ${modeDescs.length ? modeDescs.join(' + ') + ' bottleneck' : 'baseline'} model...`, 'info');

            const params = getParams();

            // Prepare consumption-side land parameters if in land mode
            let landParams = null;
            if (useLand) {
                var rp = getRegionParams();
                var M_physical = Object.assign({}, rp.land_areas);
                var total_land = rp.total_land_ha;
                var cat_exp_share = rp.cat_exp_shares;

                landParams = {
                    beta: params.beta,
                    eta_D: params.eta_D,
                    eta_S: params.eta_S,
                    land_exp_share: params.land_exp_share,
                    cat_exp_share: cat_exp_share,
                    protect_wilderness: params.protect_wilderness,
                    protect_commercial: params.protect_commercial,
                    land_dereg_year: params.land_dereg_year,
                    commercial_exp_year: params.commercial_exp_year,
                    commercial_exp_multiple: params.commercial_exp_multiple,
                    M_wilderness_init: M_physical['wilderness'],
                    M_commercial_init: M_physical['commercial'],
                    total_land: total_land,
                    M_physical_init: Object.assign({}, M_physical)
                };
                // Calibration deferred until after base-year solve (needs E_0)
            }

            const useDistribution = isIncomeDistributionMode();
            const hasWorkingAgePop = loadedData[0].WorkingAgePop !== null;
            const doEndogenousLabor = useDistribution && hasWorkingAgePop;
            const doDistributionLabor = doEndogenousLabor; // alias for charts
            const doPredictedOutput = isPredictedOutputMode();

            // Pre-initialize households if distribution mode
            var distHouseholds = null;
            var distPopWeights = null;
            if (useDistribution) {
                distHouseholds = initializeHouseholds(params);
                // Population weight per bucket
                distPopWeights = [];
                for (var pw = 0; pw < 99; pw++) distPopWeights.push(0.01);
                for (var pw = 0; pw < 10; pw++) distPopWeights.push(0.001);
            }

            // --------------------------------------------------------------
            // Reusable endogenous-quantities simulation helper.
            // Given a region's data + params, runs the same endog forward loop that we
            // used to have inline, and returns the result array. Lets us call it for
            // the currently-selected region AND for each region (US/CH/RoW/World) when
            // assembling the show-all-regions breakdown in endog mode. Each region may
            // stop early due to the singularity cutoff; callers get the actual length.
            // We *mutate* a cloned copy of params for calibration constants we want to
            // keep (K0_base, Leff0_base, _r_base_savings, wbar0) — the caller's params
            // are untouched.
            // --------------------------------------------------------------
            var runEndogForRegion = function(regionLoadedData, regionParams) {
                var localResults = [];
                // Clone so we can mutate calibration fields without affecting caller
                var params = Object.assign({}, regionParams);

                const baseRow = regionLoadedData[0];
                const K_0 = params.initial_KY_ratio * baseRow.Y;
                const baseRowWithK = { ...baseRow, K: K_0 };
                var baseResult_eq = solveMuOneYear(baseRowWithK, params);

                // CES normalization
                var sigma_K_eq = params.sigma_K || 1.0;
                if (Math.abs(sigma_K_eq - 1.0) >= 1e-10) {
                    params.K0_base = K_0;
                    params.Leff0_base = baseResult_eq.L_eff;
                    baseResult_eq = solveMuOneYear(baseRowWithK, params);
                }

                const A_eq = calibrateTFP(baseRow.Y, K_0, baseResult_eq.L_eff, params.alpha, params.sigma_K, params.K0_base, params.Leff0_base);

                // Pre-compute global TFP frontier for this run.
                params._A_frontier = computeRegionalFrontierTFP(params);

                // Initialize stocks from base year (exogenous)
                var eq_K = K_0;
                var eq_AI_stock = baseRow.AI_cog || 6e6;      // HEs
                var eq_Robot_stock = baseRow.R_phys || 1.5e6;  // HEs
                var eq_prev_Y = baseRow.Y;
                var eq_prev_sol = null;
                // AI/robot quantities follow the exogenous scenario through this year,
                // then the endogenous investment ROI loop takes over from the year after.
                var ENDOG_SWITCH_YEAR = 2030;
                params._r_base_savings = baseResult_eq.r || 0.14;
                var eq_wbar0 = Math.max(baseResult_eq.wc || 0, baseResult_eq.wp || 0);
                params.wbar0 = eq_wbar0;

                // Cost model state
                var eq_csParams = getCostSideParams();
                var _eqMerged = {};
                var _eqKeys = Object.keys(COST_SIDE_DEFAULTS);
                for (var _ek = 0; _ek < _eqKeys.length; _ek++) _eqMerged[_eqKeys[_ek]] = COST_SIDE_DEFAULTS[_eqKeys[_ek]];
                if (eq_csParams) { Object.keys(eq_csParams).forEach(function(k) { if (eq_csParams[k] !== undefined) _eqMerged[k] = eq_csParams[k]; }); }
                eq_csParams = _eqMerged;
                var eq_csState = initCostSideState(eq_csParams);

                // Cap-trade citizen-dividend state
                var eq_useCapTradeUBI = params.ubi_use_cap_trade;
                var eq_rdAllocVals = readRdAllocTable();

                for (let i = 0; i < regionLoadedData.length; i++) {
                    var row_eq = { ...regionLoadedData[i] };

                    // Exogenous phase (≤ ENDOG_SWITCH_YEAR): keep the scenario's exogenous
                    // AI/robot quantities and sync the endog stocks to them, so the
                    // investment loop is seeded at the right level when it takes over.
                    if (row_eq.year <= ENDOG_SWITCH_YEAR) {
                        eq_AI_stock = row_eq.AI_cog;
                        eq_Robot_stock = row_eq.R_phys;
                    }

                    // Endogenous phase (> ENDOG_SWITCH_YEAR): override AI/Robot quantities
                    // with the stocks accumulated by the investment ROI loop.
                    if (row_eq.year > ENDOG_SWITCH_YEAR) {
                        row_eq.AI_cog = eq_AI_stock;
                        row_eq.R_phys = eq_Robot_stock;
                        // Also override total_compute_h100e so the cost model derives H100e
                        // from the endog AI stock via the exogenous efficiency schedule,
                        // instead of reading the exogenous H100e row directly.
                        if (row_eq.equivs_per_ai > 0 && row_eq.h100e_per_ai_copy > 0) {
                            var _copies_endog = eq_AI_stock / row_eq.equivs_per_ai;
                            var _h100e_inf    = _copies_endog * row_eq.h100e_per_ai_copy;
                            var _inf_pct      = row_eq.inference_pct || 50;
                            row_eq.total_compute_h100e = _inf_pct > 0
                                ? _h100e_inf / (_inf_pct / 100)
                                : _h100e_inf;
                        } else {
                            // Force cost-side to fall back to deriving H100e from AI_cog
                            row_eq.total_compute_h100e = 0;
                        }
                    }

                    // Set K from accumulation
                    row_eq.K = eq_K;

                    // Iterative labor-wage equilibrium (like main model's endogenous labor solver)
                    // Start with previous year's LFP as initial guess, iterate until convergent
                    var sol_eq;
                    var Y_eq;
                    if (i === 0) {
                        sol_eq = solveMuOneYear(row_eq, params);
                        Y_eq = baseRow.Y;
                        row_eq.Y = Y_eq;
                        sol_eq = solveMuOneYear(row_eq, params);
                    } else {
                        // Iterative labor-wage equilibrium:
                        // Start with previous year's H as guess, solve, get wages, update H, repeat
                        var WAP = row_eq.WorkingAgePop || baseRow.WorkingAgePop || 270e6;
                        var H_guess = eq_prev_sol ? WAP * computeLFP(
                            Math.max(eq_prev_sol.wc || 0, eq_prev_sol.wp || 0), eq_wbar0, 0, params
                        ) : row_eq.H_cog;

                        for (var lfp_iter = 0; lfp_iter < 8; lfp_iter++) {
                            row_eq.H_cog = H_guess;
                            row_eq.H_data = H_guess;
                            sol_eq = solveMuOneYear(row_eq, params);
                            // Apply TFP convergence so the endog (Default World) loop
                            // also benefits from AI-driven productivity diffusion.
                            var A_eq_t = computeTFPAtYear(A_eq, row_eq.year || (2025 + i), params, row_eq);
                            Y_eq = productionFunction(A_eq_t, eq_K, sol_eq.L_eff, params.alpha, params.sigma_K, params.K0_base, params.Leff0_base);
                            row_eq.Y = Y_eq;
                            sol_eq = solveMuOneYear(row_eq, params);

                            // Update H based on current-year wages
                            var best_wage_now = Math.max(sol_eq.wc || 0, sol_eq.wp || 0);
                            var ubi_now = sol_eq.ubi_per_person || 0;
                            var lfp_now = computeLFP(best_wage_now, eq_wbar0, ubi_now, params);
                            var H_new = WAP * lfp_now;

                            // Check convergence
                            if (Math.abs(H_new - H_guess) / Math.max(H_guess, 1) < 0.01) break;
                            // Damped update to prevent oscillation
                            H_guess = 0.5 * H_guess + 0.5 * H_new;
                        }
                        row_eq.H_cog = H_guess;
                        row_eq.H_data = H_guess;
                    }

                    var s_eq = computeSavingsRate(params, eq_prev_sol);

                    // Populate LFP / labor-display fields that downstream charts &
                    // spreadsheet exports read. runEndogForRegion historically didn't
                    // set these, which made participation_rate / wbar / L_endogenous
                    // show as 0 for Default World runs in the labor chart and Excel.
                    var WAP_eq = row_eq.WorkingAgePop || baseRow.WorkingAgePop || 270e6;
                    var L_endog_eq = row_eq.H_cog || row_eq.H_data || 0;
                    var wbar_eq = computeAverageWage(sol_eq.wc || 0, sol_eq.wp || 0, sol_eq.ell_c || 0);

                    var resultRow_eq = {
                        year: row_eq.year,
                        ...row_eq,
                        ...sol_eq,
                        Y_predicted: Y_eq,
                        Y_forecast: regionLoadedData[i].Y,
                        K: eq_K,
                        K_predicted: eq_K,
                        savings_rate_eff: s_eq,
                        L_endogenous: L_endog_eq,
                        wbar: wbar_eq,
                        effective_wage: wbar_eq,
                        participation_rate: WAP_eq > 0 ? L_endog_eq / WAP_eq : 0
                    };

                    // Inject R&D allocation from CurveWidgets into the result row
                    resultRow_eq.rd_alloc_ai = (eq_rdAllocVals.ai[i] != null ? eq_rdAllocVals.ai[i] : 0.025) / 100;
                    resultRow_eq.rd_alloc_robot = (eq_rdAllocVals.robot[i] != null ? eq_rdAllocVals.robot[i] : 0.01) / 100;

                    // Run cost model (wrapped in try/catch — non-fatal if it fails)
                    var cs_eq = null;
                    try { cs_eq = solveCostSideOneYear(i, resultRow_eq, eq_csParams, eq_csState); } catch(e) {}

                    localResults.push(resultRow_eq);

                    // Singularity cutoff: detect Y growing 1000× in a single year (~1-month doubling).
                    // Mark this row so downstream code can distinguish "ran to completion at 2040"
                    // from "broke early due to singularity". We DO NOT break here — we let the
                    // investment-allocation block below run so the chart has markers for this year
                    // — and break at the end of the iteration instead.
                    var hitSingularity = (i > 0 && eq_prev_Y > 0 && Y_eq / eq_prev_Y > 1000);
                    if (hitSingularity) {
                        console.log('ENDOG: singularity at year ' + row_eq.year + ', Y grew ' + (Y_eq/eq_prev_Y).toFixed(0) + '× in one year (Y=' + Y_eq.toExponential(2) + ')');
                        resultRow_eq._singularity_cutoff = true;
                    }

                    // ---- INVESTMENT ALLOCATION (always — even on the last year /
                    //      singularity year, so the chart has markers for that row) ----
                    {
                        // Production cost per unit (lifetime) from cost model — Wright × Jones
                        var mc_ai_life = cs_eq.mc_ai ? cs_eq.mc_ai.mc_total_life : 5000;
                        var mc_robot_life = cs_eq.mc_robot ? cs_eq.mc_robot.mc_total_life : 50000;

                        // Add permit cost per new unit when cap-and-trade is active.
                        // surplusTax.permit_price_* is the lifetime permit charge per new unit (0 when cap-trade off).
                        var permit_ai = (cs_eq && cs_eq.surplusTax && cs_eq.surplusTax.permit_price_ai) || 0;
                        var permit_robot = (cs_eq && cs_eq.surplusTax && cs_eq.surplusTax.permit_price_robot) || 0;
                        var investor_cost_ai_per_unit = mc_ai_life + permit_ai;
                        var investor_cost_robot_per_unit = mc_robot_life + permit_robot;

                        // Efficiency (HE per chip/robot) from next year's exogenous schedule.
                        // Derived from the scenario-table fields: one chip provides
                        //   public-deploy% × (HE/copy) / (H100e per copy)  human-equivalents,
                        // one robot provides equivs_per_robot HEs. (Earlier versions
                        // referenced `nextRow.H100e` / `nextRow.Q_robot` which don't exist
                        // as fields on the data row — that silently defaulted to 1, so
                        // mc_per_ai_HE ended up as lifetime cost *per chip* rather than
                        // per HE, which blinds the investment decision to how many HEs
                        // of AI labor one chip actually provides.)
                        // On the last year (no nextRow), fall back to current-year row so
                        // we still emit valid investment-share diagnostics for the chart.
                        var nextRow = (i + 1 < regionLoadedData.length) ? regionLoadedData[i + 1] : row_eq;
                        var inf_pct_next = (nextRow.inference_pct != null ? nextRow.inference_pct : 50) / 100;
                        var he_per_chip_next;
                        if (nextRow.AI_cog > 0 && nextRow.total_compute_h100e > 0) {
                            he_per_chip_next = nextRow.AI_cog / nextRow.total_compute_h100e;
                        } else if (nextRow.equivs_per_ai > 0 && nextRow.h100e_per_ai_copy > 0) {
                            he_per_chip_next = inf_pct_next * nextRow.equivs_per_ai / nextRow.h100e_per_ai_copy;
                        } else {
                            he_per_chip_next = 1;
                        }
                        var he_per_robot_next = nextRow.equivs_per_robot > 0 ? nextRow.equivs_per_robot : 1;
                        // Investor cost per HE (LIFETIME, production cost + permit if cap-and-trade on).
                        var mc_per_ai_HE = he_per_chip_next > 0 ? investor_cost_ai_per_unit / he_per_chip_next : investor_cost_ai_per_unit;
                        var mc_per_robot_HE = he_per_robot_next > 0 ? investor_cost_robot_per_unit / he_per_robot_next : investor_cost_robot_per_unit;

                        // ---- ROI-based investment allocation ----
                        // ROI = marginal product per $ invested (∂Y/∂$).
                        //   K: r (rental rate = ∂Y/∂K, and 1 unit K = $1)
                        //   AI: qc / MC_per_AI_HE (qc = ∂Y/∂AI_HE, MC = $/HE)
                        //   Robots: qr / MC_per_robot_HE
                        // Cap on tech (AI+robots) = average automation frontier.
                        // In early years cap ≈ 0 → all investment → K.
                        // At full automation cap = 1 → ROI alone decides split across all three.
                        var frontier_avg = ((1 - (sol_eq.mu_h_c_min || 0.95)) + (1 - (sol_eq.mu_h_p_min || 0.98))) / 2;
                        frontier_avg = Math.max(0, Math.min(1, frontier_avg));
                        var reinvest_cap = frontier_avg; // max fraction of investment that can go to AI+robots

                        // R&D labor cost: opportunity cost of labor on R&D, imputed as labor's
                        // share × Y × R&D allocation. R&D workers still contribute to Y (they are
                        // part of L_eff), but the wage bill paid to them comes out of the savings
                        // pool, reducing what's available for K/AI/robot investment next period.
                        var rd_alloc_total_eq = resultRow_eq.rd_alloc_ai + resultRow_eq.rd_alloc_robot;
                        var labor_share_eq = 1 - (params.alpha || 0.43);
                        var rd_cost_eq = rd_alloc_total_eq * labor_share_eq * Y_eq;

                        var gross_savings = s_eq * Y_eq;
                        var total_invest = Math.max(0, gross_savings - rd_cost_eq);

                        var qc_eq = sol_eq.qc || 0;
                        var qr_eq = sol_eq.qr || 0;
                        var r_eq = sol_eq.r || 0;

                        // ---- Within-year equilibration (Option D) ----
                        // Instead of just allocating proportional to START-of-year ROIs (which
                        // is winner-take-all and oscillates year-to-year because qc, qr fall
                        // when their stocks balloon), iterate: try a candidate allocation,
                        // compute what qc, qr, r would be AFTER the resulting investment is
                        // absorbed into stocks, recompute ROIs, and adjust shares to equate
                        // them at the margin. At the fixed point, no arbitrage — shifting $1
                        // from one asset to another wouldn't raise the marginal MP per $.
                        var roi_K     = Math.max(0, r_eq);
                        var roi_ai    = mc_per_ai_HE    > 0 ? Math.max(0, qc_eq / mc_per_ai_HE)    : 0;
                        var roi_robot = mc_per_robot_HE > 0 ? Math.max(0, qr_eq / mc_per_robot_HE) : 0;
                        function allocShares(rK, rA, rR) {
                            var tot = Math.max(1e-12, rK + rA + rR);
                            var kS = rK / tot, aS = rA / tot, rrS = rR / tot;
                            var tS = aS + rrS;
                            if (tS > reinvest_cap && tS > 1e-12) {
                                var sc = reinvest_cap / tS;
                                aS *= sc; rrS *= sc; kS = 1 - aS - rrS;
                            }
                            return [kS, aS, rrS];
                        }
                        var shares0 = allocShares(roi_K, roi_ai, roi_robot);
                        var K_share     = shares0[0];
                        var ai_share    = shares0[1];
                        var robot_share = shares0[2];

                        var invest_K, invest_ai, invest_robot, new_ai_HEs, new_robot_HEs;
                        var EQ_ITERS = 5;
                        var EQ_DAMP  = 0.5;   // damping factor on the update
                        for (var eqI = 0; eqI < EQ_ITERS; eqI++) {
                            invest_K     = total_invest * K_share;
                            invest_ai    = total_invest * ai_share;
                            invest_robot = total_invest * robot_share;
                            new_ai_HEs    = mc_per_ai_HE    > 0 ? invest_ai    / mc_per_ai_HE    : 0;
                            new_robot_HEs = mc_per_robot_HE > 0 ? invest_robot / mc_per_robot_HE : 0;

                            // Hypothetical end-of-year stocks if we apply this allocation
                            var K_hyp     = eq_K          * (1 - params.delta_K) + invest_K;
                            var AI_hyp    = eq_AI_stock   * (1 - 0.333)           + new_ai_HEs;
                            var Robot_hyp = eq_Robot_stock * (1 - 0.20)           + new_robot_HEs;

                            // Re-solve the production function at the hypothetical stocks to get
                            // post-investment marginal products qc', qr', r' (approximating the
                            // market-clearing state that $1 more/less in each asset would face).
                            var hypRow = Object.assign({}, row_eq, {
                                K: K_hyp, AI_cog: AI_hyp, R_phys: Robot_hyp,
                                H_cog: row_eq.H_cog, H_data: row_eq.H_data, H_phys: row_eq.H_phys
                            });
                            var sol_hyp;
                            try { sol_hyp = solveMuOneYear(hypRow, params); }
                            catch (_eqE) { break; }

                            var roi_K_hyp     = Math.max(0, sol_hyp.r || 0);
                            var roi_ai_hyp    = mc_per_ai_HE    > 0 ? Math.max(0, (sol_hyp.qc || 0) / mc_per_ai_HE)    : 0;
                            var roi_robot_hyp = mc_per_robot_HE > 0 ? Math.max(0, (sol_hyp.qr || 0) / mc_per_robot_HE) : 0;

                            // Convergence: all ROIs within 5% of each other (or cap is binding)
                            var mx = Math.max(roi_K_hyp, roi_ai_hyp, roi_robot_hyp);
                            var mn = Math.min(roi_K_hyp, roi_ai_hyp, roi_robot_hyp);
                            if (mx > 0 && (mx - mn) / mx < 0.05) break;

                            // Update: blend current shares with proportional target from the
                            // post-investment ROIs. Damp to ensure smooth convergence.
                            var tgt = allocShares(roi_K_hyp, roi_ai_hyp, roi_robot_hyp);
                            K_share     = (1 - EQ_DAMP) * K_share     + EQ_DAMP * tgt[0];
                            ai_share    = (1 - EQ_DAMP) * ai_share    + EQ_DAMP * tgt[1];
                            robot_share = (1 - EQ_DAMP) * robot_share + EQ_DAMP * tgt[2];
                            // Re-normalise + re-apply cap
                            var _sum = K_share + ai_share + robot_share;
                            if (_sum > 0) { K_share /= _sum; ai_share /= _sum; robot_share /= _sum; }
                            var _techS = ai_share + robot_share;
                            if (_techS > reinvest_cap && _techS > 1e-12) {
                                var _sc = reinvest_cap / _techS;
                                ai_share *= _sc; robot_share *= _sc; K_share = 1 - ai_share - robot_share;
                            }
                        }
                        // Final investment values from the equilibrated shares
                        invest_K     = total_invest * K_share;
                        invest_ai    = total_invest * ai_share;
                        invest_robot = total_invest * robot_share;
                        new_ai_HEs    = mc_per_ai_HE    > 0 ? invest_ai    / mc_per_ai_HE    : 0;
                        new_robot_HEs = mc_per_robot_HE > 0 ? invest_robot / mc_per_robot_HE : 0;

                        // Accumulate stocks for next year — only if there's a next year.
                        // (On the last year / singularity year we still want the diagnostic
                        // markers below, but no stock update is needed.)
                        if (i < regionLoadedData.length - 1) {
                            eq_AI_stock = eq_AI_stock * (1 - 0.333) + new_ai_HEs;
                            eq_Robot_stock = eq_Robot_stock * (1 - 0.20) + new_robot_HEs;
                            eq_K = eq_K * (1 - params.delta_K) + invest_K;
                        }

                        // Store diagnostics (always — chart needs these on the last/singularity year)
                        resultRow_eq._endog_AI_stock = eq_AI_stock;
                        resultRow_eq._endog_Robot_stock = eq_Robot_stock;
                        resultRow_eq._endog_invest_ai = invest_ai;
                        resultRow_eq._endog_invest_robot = invest_robot;
                        resultRow_eq._endog_invest_K = invest_K;
                        resultRow_eq._endog_total_invest = total_invest;
                        resultRow_eq._endog_K_share = K_share;
                        resultRow_eq._endog_ai_share = ai_share;
                        resultRow_eq._endog_robot_share = robot_share;
                        resultRow_eq._endog_reinvest_cap = reinvest_cap;
                        resultRow_eq._endog_roi_K = roi_K;
                        resultRow_eq._endog_roi_ai = roi_ai;
                        resultRow_eq._endog_roi_robot = roi_robot;
                        resultRow_eq._endog_rd_cost = rd_cost_eq;
                        resultRow_eq._endog_gross_savings = gross_savings;
                    }

                    eq_prev_Y = Y_eq;
                    eq_prev_sol = sol_eq;

                    // Break out AFTER markers/diagnostics are recorded for the singularity year,
                    // so the chart still has a final data point.
                    if (hitSingularity) break;
                }

                return localResults;
            }; // end runEndogForRegion

            // Region-scalar merge shared by the world cost-side run and the GWP
            // breakdown's per-region runs: take the active params but override
            // the region-specific scalars from the region's param file, without
            // clobbering nested objects (background, costSide, cdf, etc.).
            var REGION_SCALAR_KEYS = ['alpha','theta','kappa','delta_K','savings_rate','initial_KY_ratio',
                'a_services','lfp_target','frisch_elasticity','logistic_s','land_exp_share',
                'beta_w','beta_u'];
            function mergeScalars(base, regionParams) {
                var p = Object.assign({}, base);
                for (var k = 0; k < REGION_SCALAR_KEYS.length; k++) {
                    var key = REGION_SCALAR_KEYS[k];
                    if (regionParams[key] !== undefined) p[key] = regionParams[key];
                }
                return p;
            }

            // ---- WORLD cost-side run (single global AI/robot market) ----
            // Computed lazily, at most once per model run. Used for:
            //   * the cost-side charts (implied investment, permit revenue/price,
            //     surplus decompositions): they show WORLD totals in every
            //     region view;
            //   * the citizen-dividend feed: each region receives
            //     PERMIT_REVENUE_SPLIT × the world permit revenue (the region-
            //     share scaling of stocks in readTableData is bypassed here —
            //     the cost side runs once on world stocks).
            // The growth run behind it is the standalone World simulation
            // (world stocks + world params via readTableDataForRegion('global')),
            // NOT a region-share-scaled run, so the AI-chain market spend stays
            // on the compute supplement's Part 1 capex calibration.
            var _worldCostRun = null;
            function getWorldCostRun() {
                if (_worldCostRun) return _worldCostRun;
                var dataWorld = readTableDataForRegion('global');
                var pWorld = mergeScalars(params, PARAMS_WORLD);
                var growth = (params.endogenous_quantities && doPredictedOutput)
                    ? runEndogForRegion(dataWorld, pWorld)
                    : runModelForOutput(dataWorld, pWorld);
                // Inject R&D allocation % for the Jones design input
                var rdAllocW = readRdAllocTable();
                growth.forEach(function(r, i) {
                    r.rd_alloc_ai    = (rdAllocW.ai[i]    != null ? rdAllocW.ai[i]    : 0.025) / 100;
                    r.rd_alloc_robot = (rdAllocW.robot[i] != null ? rdAllocW.robot[i] : 0.01) / 100;
                });
                var cost = runCostSide(growth, getCostSideParams());
                var costByYear = {};
                cost.forEach(function(cr) { if (cr && cr.year != null) costByYear[cr.year] = cr; });
                _worldCostRun = { growth: growth, cost: cost, costByYear: costByYear };
                return _worldCostRun;
            }

            // US + China foreign-aid contributions for one year, paid INTO the
            // RoW citizen-dividend pool: each donor's treaty share of the world
            // permit revenue × the donor's foreign-aid fraction (the editable
            // 3-anchor "Foreign aid" series; story: US 10% → 15% → 25% at
            // 2032/2035/2040. China is assumed to follow the SAME schedule —
            // TODO(romeo): confirm China's foreign-aid numbers, Romeo only said
            // "some"). RoW pays no foreign aid (it is the recipient).
            function foreignAidComponentsForYear(year, worldRev) {
                var idx = Math.max(0, Math.min(15, (year || 2025) - 2025));
                var usF = (params.dist_ubi_share_us_foreign    && params.dist_ubi_share_us_foreign[idx])    || 0;
                var cnF = (params.dist_ubi_share_china_foreign && params.dist_ubi_share_china_foreign[idx]) || 0;
                return {
                    us:    worldRev * PERMIT_REVENUE_SPLIT.us    * usF,
                    china: worldRev * PERMIT_REVENUE_SPLIT.china * cnF
                };
            }

            // The region's per-year permit-revenue feed from the world run:
            // treaty share × world permit revenue (AI / robot components kept
            // as diagnostics), plus — for RoW only — the incoming US + China
            // foreign aid (aid_in), which computeUBIPerPerson in model/labor.js
            // adds on top of the domestic dividend pool. Donor regions' pools
            // are not reduced here: their domestic and foreign-aid fractions
            // are separate slices of the same treaty share (no double-count as
            // long as domestic + foreign-aid ≤ 1).
            function regionPermitFeedForYear(year) {
                var mode = getRegionMode();
                var share = PERMIT_REVENUE_SPLIT[mode];
                if (share == null) share = 1.0;
                var wcs = getWorldCostRun().costByYear[year];
                if (!wcs) return { total: 0, ai: 0, robot: 0, aid_in: 0, aid_in_us: 0, aid_in_china: 0 };
                var worldRev = (wcs.surplusTax && wcs.surplusTax.cap_trade_revenue) || 0;
                var aid = (mode === 'row') ? foreignAidComponentsForYear(year, worldRev) : { us: 0, china: 0 };
                return {
                    total: share * worldRev,
                    ai:    share * (wcs.invest_ai_permits || 0),
                    robot: share * (wcs.invest_robot_permits || 0),
                    aid_in: aid.us + aid.china,
                    aid_in_us: aid.us,
                    aid_in_china: aid.china
                };
            }

            let results = [];

            if (params.endogenous_quantities && doPredictedOutput) {
                // Endogenous mode: run the forward loop for the currently-selected region.
                // Each result row carries the _endog_* diagnostics we need for charts.
                results = runEndogForRegion(loadedData, params);

            } else if (doPredictedOutput) {
                // ========================================
                // PREDICTED OUTPUT MODE
                // ========================================
                const baseRow = loadedData[0];

                // Base year: K_0 = Y_0 / (Y/K ratio)
                const K_0 = params.initial_KY_ratio * baseRow.Y;
                const baseRowWithK = { ...baseRow, K: K_0 };

                // Calibration: handle CES normalization (σ_K≠1)
                var sigma_K_calib = params.sigma_K || 1.0;
                var useCES = Math.abs(sigma_K_calib - 1.0) >= 1e-10;

                var baseResult0 = solveMuOneYear(baseRowWithK, params);

                // CES normalization bases (needed when σ_K ≠ 1)
                if (useCES) {
                    params.K0_base = K_0;
                    params.Leff0_base = baseResult0.L_eff;
                    baseResult0 = solveMuOneYear(baseRowWithK, params);
                    params.Leff0_base = baseResult0.L_eff;
                }

                let baseResult = baseResult0;

                // Endogenous labor: calibrate from base year (using nesting-consistent wages)
                var B_po = null;
                if (doEndogenousLabor) {
                    var wbar_0_po = computeAverageWage(baseResult.wc, baseResult.wp, baseResult.ell_c);
                    var L_0_po = baseRow.H_data;
                    // Set wbar0 for new LFP model (distribution mode)
                    params.wbar0 = wbar_0_po;
                    // Keep legacy B calibration as fallback
                    B_po = calibrateLaborSupplyB(L_0_po, wbar_0_po, params.psi);
                }

                // Calibrate TFP (Cobb-Douglas or CES depending on σ_K)
                const A = calibrateTFP(baseRow.Y, K_0, baseResult.L_eff, params.alpha, params.sigma_K, params.K0_base, params.Leff0_base);

                // Pre-compute global TFP frontier for the active params.
                params._A_frontier = computeRegionalFrontierTFP(params);

                // Trust share calibrated on first year of activation (needs actual Y at that point)

                // Process each year
                let prev_Y = baseRow.Y;
                let prev_K = K_0;
                var prev_sol_po = null;

                // Cap-trade citizen-dividend: dividends are fed from the WORLD
                // cost-side run (getWorldCostRun) — the region's treaty share of
                // world permit revenue — not from a region-scaled cost-side run.
                var useCapTradeUBI = params.ubi_use_cap_trade;
                if (useCapTradeUBI) {
                    params._lagged_cap_trade_tax = 0;
                    params._lagged_foreign_aid_in = 0;
                }

                // Calibrate land base year after first solve (needs savings rate to get E_0)
                if (landParams) {
                    var s_rate_base = params.savings_rate || 0.2;
                    var E_0_land = (1 - s_rate_base) * baseRow.Y;
                    var calibResult = calibrateLandBaseYear(E_0_land, landParams.M_physical_init, landParams);
                    landParams.A = calibResult.A;
                    landParams.B = calibResult.B;
                }


                for (let i = 0; i < loadedData.length; i++) {
                    const row = loadedData[i];

                    let solution;
                    let K_t, Y_t;

                    if (i === 0) {
                        // Base year: use spreadsheet Y and computed K_0
                        K_t = K_0;
                        Y_t = baseRow.Y;
                        solution = {
                            ...baseResult,
                            Y_predicted: Y_t,
                            Y_forecast: row.Y,
                            K_predicted: K_t,
                            K_forecast: row.K,
                            L_endogenous: baseRow.H_data,
                            participation_rate: baseRow.H_data / (row.WorkingAgePop || baseRow.H_data),
                            savings_rate_eff: params.savings_rate
                        };
                        params._r_base_savings = baseResult.r || 0.14;
                    } else {
                        // Endogenous savings rate: responds to interest rate
                        var s_eff2 = computeSavingsRate(params, prev_sol_po);
                        // Capital accumulation: all savings flow to total K
                        var K_investment2 = s_eff2 * prev_Y;
                        K_t = K_investment2 + prev_K * (1 - params.delta_K);

                        // Create row with predicted K
                        const rowWithK = { ...row, K: K_t };

                        // Use previous year's predicted Y as initial guess
                        const Y_guess = prev_Y * 1.05;

                        // Apply TFP convergence per year (default = no-op when
                        // tfp_convergence multiplier is 1.0).
                        var A_t = computeTFPAtYear(A, row.year || (2025 + i), params, row);
                        if (doEndogenousLabor) {
                            solution = solveYearWithPredictedOutputAndEndogenousLabor(
                                rowWithK, params, A_t, B_po, row.WorkingAgePop, Y_guess
                            );
                        } else {
                            solution = solveYearWithPredictedOutput(rowWithK, params, A_t, Y_guess);
                        }

                        Y_t = solution.Y_predicted;
                        solution.savings_rate_eff = s_eff2;
                        solution.K_predicted = K_t;
                        solution.K_forecast = row.K;
                    }

                    // Consumption-side land equilibrium (post-solver)
                    if (landParams) {
                        var s_t = solution.savings_rate_eff || params.savings_rate || 0.2;
                        var E_t = (1 - s_t) * Y_t;
                        var landResult = solveLandEquilibrium(E_t, landParams, row.year);
                        solution.E_t = landResult.E_t;
                        solution.R_total = landResult.R_total;
                        solution.C_nonland = landResult.C_nonland;
                        solution.land_exp_share = landResult.land_exp_share;
                        solution.rent_per_ha = landResult.rent_per_ha;
                        solution.physical_land = landResult.physical_land;
                        solution.land_R = landResult.R;
                        solution.revenue_per_category = landResult.R;
                    }

                    var resultRow = {
                        year: row.year,
                        ...row,
                        K: K_t,  // Override with predicted K
                        ...solution
                    };

                    // Cap-trade citizen-dividend: the region's treaty share of the
                    // WORLD permit revenue for this year (regionPermitFeedForYear —
                    // the cost side runs once on world stocks).
                    if (useCapTradeUBI) {
                        var permitFeed = regionPermitFeedForYear(row.year);
                        resultRow._cap_trade_tax = permitFeed.total;
                        resultRow._permit_ai    = permitFeed.ai;
                        resultRow._permit_robot = permitFeed.robot;
                        resultRow._foreign_aid_in       = permitFeed.aid_in;
                        resultRow._foreign_aid_in_us    = permitFeed.aid_in_us;
                        resultRow._foreign_aid_in_china = permitFeed.aid_in_china;
                        // Update lagged values for NEXT year's growth-model citizen dividends
                        params._lagged_cap_trade_tax = permitFeed.total;
                        params._lagged_foreign_aid_in = permitFeed.aid_in;
                        // Compute ubi_per_person using CURRENT year's revenue (for chart
                        // display). The labor solver used lagged (t-1) values — correct
                        // for labor decisions, but the chart should show what people
                        // actually receive this year.
                        params._current_cap_trade_tax = permitFeed.total;
                        params._current_foreign_aid_in = permitFeed.aid_in;
                        resultRow.ubi_per_person = computeUBIPerPerson(
                            resultRow.year, resultRow, params,
                            resultRow.WorkingAgePop || 1
                        );
                    }

                    // Endogenous investment: use cost model to determine next year's AI/robot quantities
                    results.push(resultRow);

                    prev_Y = Y_t;
                    prev_K = K_t;
                    prev_sol_po = solution;
                }
            } else {
                // ========================================
                // SPREADSHEET MODE (original behavior)
                // ========================================

                // Calibrate land base year (spreadsheet mode)
                if (landParams) {
                    var s_rate_sp = params.savings_rate || 0.2;
                    var E_0_sp = (1 - s_rate_sp) * loadedData[0].Y;
                    var calibResult_sp = calibrateLandBaseYear(E_0_sp, landParams.M_physical_init, landParams);
                    landParams.A = calibResult_sp.A;
                    landParams.B = calibResult_sp.B;
                }

                // Cap-trade citizen-dividend (spreadsheet mode): same WORLD
                // permit-revenue feed as the predicted-output loop above.
                var useCapTradeUBI_sp = params.ubi_use_cap_trade;
                if (useCapTradeUBI_sp) {
                    params._lagged_cap_trade_tax = 0;
                    params._lagged_foreign_aid_in = 0;
                }

                // Set normalization bases for spreadsheet mode
                // Handle CES normalization (σ_K≠1)
                var sigma_K_sp = params.sigma_K || 1.0;
                var useCES_sp = Math.abs(sigma_K_sp - 1.0) >= 1e-10;
                if (useCES_sp) {
                    var baseRow_sp = loadedData[0];
                    var baseResult_sp0 = solveMuOneYear(baseRow_sp, params);
                    params.K0_base = baseRow_sp.K;
                    params.Leff0_base = baseResult_sp0.L_eff;
                    baseResult_sp0 = solveMuOneYear(baseRow_sp, params);
                    params.Leff0_base = baseResult_sp0.L_eff;
                }

                if (doEndogenousLabor) {
                    // Endogenous labor supply
                    const baseRow = loadedData[0];
                    const baseResult = solveMuOneYear(baseRow, params);
                    var wbar_0_sp = computeAverageWage(baseResult.wc, baseResult.wp, baseResult.ell_c);
                    var L_0_sp = baseRow.H_data;
                    // Set wbar0 for new LFP model (distribution mode)
                    params.wbar0 = wbar_0_sp;
                    // Keep legacy B calibration as fallback
                    var B_sp = calibrateLaborSupplyB(L_0_sp, wbar_0_sp, params.psi);

                    for (let i = 0; i < loadedData.length; i++) {
                        const row = loadedData[i];
                        const workingAgePop = row.WorkingAgePop;
                        const solution = solveWithEndogenousLabor(row, params, B_sp, workingAgePop);

                        // Consumption-side land equilibrium (post-solver)
                        if (landParams) {
                            var s_t_sp = params.savings_rate || 0.2;
                            var E_t_sp = (1 - s_t_sp) * row.Y;
                            var landResult_sp = solveLandEquilibrium(E_t_sp, landParams, row.year);
                            solution.E_t = landResult_sp.E_t;
                            solution.R_total = landResult_sp.R_total;
                            solution.C_nonland = landResult_sp.C_nonland;
                            solution.land_exp_share = landResult_sp.land_exp_share;
                            solution.rent_per_ha = landResult_sp.rent_per_ha;
                            solution.physical_land = landResult_sp.physical_land;
                            solution.land_R = landResult_sp.R;
                            solution.revenue_per_category = landResult_sp.R;
                        }

                        var resultRow_sp_el = {
                            year: row.year,
                            ...row,
                            ...solution,
                            Y_predicted: row.Y,
                            Y_forecast: row.Y
                        };

                        // Cap-trade citizen-dividend: treaty share of the WORLD permit
                        // revenue (see the predicted-output loop).
                        if (useCapTradeUBI_sp) {
                            var permitFeed_sp_el = regionPermitFeedForYear(row.year);
                            resultRow_sp_el._cap_trade_tax = permitFeed_sp_el.total;
                            resultRow_sp_el._permit_ai    = permitFeed_sp_el.ai;
                            resultRow_sp_el._permit_robot = permitFeed_sp_el.robot;
                            resultRow_sp_el._foreign_aid_in       = permitFeed_sp_el.aid_in;
                            resultRow_sp_el._foreign_aid_in_us    = permitFeed_sp_el.aid_in_us;
                            resultRow_sp_el._foreign_aid_in_china = permitFeed_sp_el.aid_in_china;
                            params._lagged_cap_trade_tax = permitFeed_sp_el.total;
                            params._lagged_foreign_aid_in = permitFeed_sp_el.aid_in;
                            params._current_cap_trade_tax = permitFeed_sp_el.total;
                            params._current_foreign_aid_in = permitFeed_sp_el.aid_in;
                            resultRow_sp_el.ubi_per_person = computeUBIPerPerson(
                                resultRow_sp_el.year, resultRow_sp_el, params,
                                resultRow_sp_el.WorkingAgePop || 1
                            );
                        }

                        results.push(resultRow_sp_el);
                    }
                } else {
                    // Simple mode: use spreadsheet values directly
                    for (let i = 0; i < loadedData.length; i++) {
                        const row = loadedData[i];
                        const solution = solveMuOneYear(row, params);

                        // Consumption-side land equilibrium (post-solver)
                        if (landParams) {
                            var s_t_simple = params.savings_rate || 0.2;
                            var E_t_simple = (1 - s_t_simple) * row.Y;
                            var landResult_simple = solveLandEquilibrium(E_t_simple, landParams, row.year);
                            solution.E_t = landResult_simple.E_t;
                            solution.R_total = landResult_simple.R_total;
                            solution.C_nonland = landResult_simple.C_nonland;
                            solution.land_exp_share = landResult_simple.land_exp_share;
                            solution.rent_per_ha = landResult_simple.rent_per_ha;
                            solution.physical_land = landResult_simple.physical_land;
                            solution.land_R = landResult_simple.R;
                            solution.revenue_per_category = landResult_simple.R;
                        }

                        var resultRow_sp_sm = {
                            year: row.year,
                            ...row,
                            ...solution,
                            Y_predicted: row.Y,
                            Y_forecast: row.Y
                        };

                        // Cap-trade citizen-dividend: treaty share of the WORLD permit
                        // revenue (see the predicted-output loop).
                        if (useCapTradeUBI_sp) {
                            var permitFeed_sp_sm = regionPermitFeedForYear(row.year);
                            resultRow_sp_sm._cap_trade_tax = permitFeed_sp_sm.total;
                            resultRow_sp_sm._permit_ai    = permitFeed_sp_sm.ai;
                            resultRow_sp_sm._permit_robot = permitFeed_sp_sm.robot;
                            resultRow_sp_sm._foreign_aid_in       = permitFeed_sp_sm.aid_in;
                            resultRow_sp_sm._foreign_aid_in_us    = permitFeed_sp_sm.aid_in_us;
                            resultRow_sp_sm._foreign_aid_in_china = permitFeed_sp_sm.aid_in_china;
                            params._lagged_cap_trade_tax = permitFeed_sp_sm.total;
                            params._lagged_foreign_aid_in = permitFeed_sp_sm.aid_in;
                            params._current_cap_trade_tax = permitFeed_sp_sm.total;
                            params._current_foreign_aid_in = permitFeed_sp_sm.aid_in;
                            resultRow_sp_sm.ubi_per_person = computeUBIPerPerson(
                                resultRow_sp_sm.year, resultRow_sp_sm, params,
                                resultRow_sp_sm.WorkingAgePop || 1
                            );
                        }

                        results.push(resultRow_sp_sm);
                    }
                }
            }

            const useTaxation = isTaxationMode();

            // GWP breakdown: run per-region simulations so the Main Model view can show a
            // US/China/RoW stack plus a summed World line. Works in both exogenous mode
            // (via runModelForOutput) and endogenous mode (via runEndogForRegion — each
            // region may stop at its own singularity, so lengths can differ and the
            // aggregation / charts handle that by using min-length).
            var gwpBreakdown = null;
            try {
                var dataUS = readTableDataForRegion('us');
                var dataCN = readTableDataForRegion('china');
                var dataRoW = readTableDataForRegion('row');
                // RoW-specific β_w override: in lower-income economies people
                // can't afford to drop out of the labor force when wages fall,
                // so wage→LFP elasticity is much weaker. Hardcoded since
                // params_world.js is shared between RoW and World.
                var ROW_OVERRIDES = { beta_w: 0.3 };
                var pUS = mergeScalars(params, PARAMS_US);
                var pCN = mergeScalars(params, PARAMS_CHINA);
                var pRoW = mergeScalars(params, Object.assign({}, PARAMS_WORLD, ROW_OVERRIDES));
                // World: reuse the standalone world simulation from the world
                // cost-side run (getWorldCostRun) so the GWP breakdown, the
                // cost-side charts and the permit-revenue feed all sit on the
                // exact same world growth run.
                var worldGrowthRun = getWorldCostRun().growth;

                if (params.endogenous_quantities) {
                    gwpBreakdown = {
                        us:    runEndogForRegion(dataUS,    pUS),
                        china: runEndogForRegion(dataCN,    pCN),
                        row:   runEndogForRegion(dataRoW,   pRoW),
                        world: worldGrowthRun
                    };
                } else {
                    gwpBreakdown = {
                        us:    runModelForOutput(dataUS,    pUS),
                        china: runModelForOutput(dataCN,    pCN),
                        row:   runModelForOutput(dataRoW,   pRoW),
                        world: worldGrowthRun
                    };
                }
            } catch (e) {
                console.warn('GWP breakdown failed:', e.message);
            }

            // Two-sector decomposition (goods vs services)
            // Calibrate ν from base-year factor prices, then decompose each year
            var sectorParams = null;
            if (results.length > 0 && results[0].wc != null) {
                var baseR = results[0];
                // Compute base-year sector prices for ν calibration
                var bp_cog_0 = cesDualPrice(baseR.wc, baseR.qc, baseR.mu_h_c, params.sig_c);
                var bp_phys_0 = cesDualPrice(baseR.wp, baseR.qr, baseR.mu_h_p, params.sig_p);
                var bp_eff_S_0 = cesDualPrice(bp_cog_0, bp_phys_0, params.theta_S, params.eps);
                var bp_eff_G_0 = cesDualPrice(bp_cog_0, bp_phys_0, params.theta_G, params.eps);
                var bp_eff_agg_0 = cesDualPrice(bp_cog_0, bp_phys_0, params.theta, params.eps);
                var bP_S_0 = Math.pow(bp_eff_S_0 / Math.max(bp_eff_agg_0, TINY), 1.0 - params.alpha);
                var bP_G_0 = Math.pow(bp_eff_G_0 / Math.max(bp_eff_agg_0, TINY), 1.0 - params.alpha);
                var nu_cal = calibrateSectorNu(bP_S_0, bP_G_0, params.a_services, params.eta_sector);

                // Theta consistency warning
                var theta_check = params.a_services * params.theta_S + (1.0 - params.a_services) * params.theta_G;
                if (Math.abs(params.theta - theta_check) > 0.05) {
                    console.warn('[Sectors] Aggregate θ=' + params.theta.toFixed(3) + ' differs from spending-weighted avg=' + theta_check.toFixed(3) + '. Consider adjusting θ_S/θ_G.');
                }

                sectorParams = {
                    theta_S: params.theta_S,
                    theta_G: params.theta_G,
                    theta_agg: params.theta,
                    eta: params.eta_sector,
                    nu: nu_cal,
                    eps: params.eps,
                    sig_c: params.sig_c,
                    sig_p: params.sig_p,
                    alpha: params.alpha
                };

                function applySectorDecomp(arr, sp) {
                    for (var j = 0; j < arr.length; j++) {
                        if (!arr[j].wc) continue;
                        var sd = computeSectorDecomposition(arr[j], sp);
                        arr[j].P_S = sd.P_S;
                        arr[j].P_G = sd.P_G;
                        arr[j].S_output = sd.S;
                        arr[j].G_output = sd.G;
                        arr[j].service_share = sd.service_share;
                        arr[j].price_ratio = sd.price_ratio;
                        arr[j].nominal_S = sd.nominal_S;
                        arr[j].nominal_G = sd.nominal_G;
                    }
                }
                applySectorDecomp(results, sectorParams);
                // Also apply to gwpBreakdown regions
                if (gwpBreakdown) {
                    ['us', 'china', 'row', 'world'].forEach(function(k) {
                        if (gwpBreakdown[k]) applySectorDecomp(gwpBreakdown[k], sectorParams);
                    });
                }
            }

            // In endogenous quantities mode, skip surplus/cost/distribution charts
            // (they only make sense in the managed cap-and-trade scenario)
            var isEndogMode = params.endogenous_quantities || false;

            // Income distribution post-processing (charts only — labor already integrated)
            // Output-section visibility re-sync after a model run:
            //  - Not on this section's view → hide.
            //  - On Scenario Exploration + endogenous mode → show section but swap
            //    chart wrapper for a placeholder message.
            //  - On the active section → show charts as usual.
            var scenarioSection     = document.getElementById('scenarioExplorationSection');
            var scenarioChartsWrap  = document.getElementById('scenarioChartsWrapper');
            var scenarioEndogMsg    = document.getElementById('scenarioEndogMessage');
            var energySection       = document.getElementById('energyModelSection');
            var activeOutput = (typeof window._activeOutputMode === 'function') ? window._activeOutputMode() : 'main';
            if (scenarioSection) {
                if (activeOutput !== 'scenario') {
                    scenarioSection.style.display = 'none';
                } else {
                    scenarioSection.style.display = 'contents';
                    if (scenarioChartsWrap) scenarioChartsWrap.style.display = isEndogMode ? 'none' : 'contents';
                    if (scenarioEndogMsg)   scenarioEndogMsg.style.display   = isEndogMode ? ''     : 'none';
                }
            }
            if (energySection) {
                energySection.style.display = (activeOutput === 'energy') ? 'contents' : 'none';
            }

            // In World view, replace `results` for main-model charts with the aggregated
            // US + China + RoW sum, so the identity US+CH+RoW = World holds for Y, wages,
            // factor income shares, capital, etc. Cost model and scenario-exploration charts
            // (income distribution, land, etc.) continue to use the standalone-World-sim
            // `results` passed separately below.
            var mainResults = results;
            if (getRegionMode() === 'world' && gwpBreakdown &&
                gwpBreakdown.us && gwpBreakdown.china && gwpBreakdown.row) {
                // aggregateRegionalResults aggregates the year-intersection of the three
                // regions, so in endog mode the World line only extends as far as the
                // earliest-to-singularity region — guaranteeing all three have data for
                // every aggregated year (matched by calendar year, not array position).
                var agg = aggregateRegionalResults(gwpBreakdown.us, gwpBreakdown.china, gwpBreakdown.row);
                if (agg.length > 0) {
                    mainResults = agg;
                    // Also overwrite the canonical `results` so downstream consumers
                    // (cost model, energy chart, workbook export, _growthResults) see
                    // the sum-aggregate for World instead of the standalone World sim.
                    results = agg;
                    // Re-attach the citizen-dividend feed: the agg rows are rebuilt
                    // from the regional gwpBreakdown runs, which don't carry it. In
                    // World view the "region" gets the FULL world permit revenue
                    // (PERMIT_REVENUE_SPLIT.world = 1.0), so the World dividend is
                    // the whole world pool over the world working-age population.
                    if (params.ubi_use_cap_trade) {
                        results.forEach(function(r) {
                            var feedW = regionPermitFeedForYear(r.year);
                            r._cap_trade_tax = feedW.total;
                            r._permit_ai    = feedW.ai;
                            r._permit_robot = feedW.robot;
                            // World view: foreign aid is an intra-world transfer
                            // (feedW.aid_in = 0 for mode 'world'), so the World
                            // dividend is just pool × domestic fraction.
                            r._foreign_aid_in = feedW.aid_in;
                            params._current_cap_trade_tax = feedW.total;
                            params._current_foreign_aid_in = feedW.aid_in;
                            r.ubi_per_person = computeUBIPerPerson(r.year, r, params, r.WorkingAgePop || 1);
                        });
                    }
                }
            }

            if (isEndogMode) {
                // Endogenous mode: show the core growth charts + the regional breakdown
                // (gwpBreakdown is now populated per-region via runEndogForRegion).
                createCharts(mainResults, false, false, false, gwpBreakdown);
                createDistributionCharts(null, null, null);
            } else if (useDistribution) {
                var distribution = computeIncomeDistribution(results, distHouseholds, params);
                createCharts(mainResults, useLand, doDistributionLabor, useTaxation, gwpBreakdown);
                createDistributionCharts(distribution, results, params);
            } else {
                createCharts(mainResults, useLand, doDistributionLabor, useTaxation, gwpBreakdown);
                createDistributionCharts(null, null, null);
            }

            // Cost-side extension (runs after main model, pure decomposition)
            // In endogenous mode, cost-side always runs (needed for investment allocation chart).
            var useCostSide = (document.getElementById('useCostSide') && document.getElementById('useCostSide').checked) || isEndogMode;
            if (useCostSide && results.length > 0) {
                // Inject R&D allocation % into the region result rows too (the
                // workbook export and diagnostics read them off `results`).
                var rdAlloc = readRdAllocTable();
                results.forEach(function(r, i) {
                    r.rd_alloc_ai    = (rdAlloc.ai[i]    != null ? rdAlloc.ai[i]    : 0.025) / 100;
                    r.rd_alloc_robot = (rdAlloc.robot[i]  != null ? rdAlloc.robot[i] : 0.01) / 100;
                });

                // Cost side runs ONCE on WORLD stocks (getWorldCostRun above):
                // the chip/robot chain is a single global market, so there are
                // no per-region scaled cost-side runs and no US+CH+RoW cost
                // aggregation anymore. The cost-side charts show WORLD totals
                // in every region view; regions differ only in how the permit
                // revenue is distributed (PERMIT_REVENUE_SPLIT).
                var worldRun = getWorldCostRun();
                var costResults = worldRun.cost;
                var csYears = worldRun.growth.map(function(r) { return r.year; });
                window._growthResults = results;

                // In endog mode, overwrite the cost model's invest_ai_production /
                // invest_robot_production with the WORLD growth loop's ACTUAL
                // allocated dollars (_endog_invest_ai, _endog_invest_robot). The
                // cost-model otherwise infers "new production" from year-over-year
                // stock deltas, which can diverge from the growth loop's direct
                // allocation when he_per_chip shifts. Market ($) lines are rescaled
                // by the original price/MC ratio to stay coherent with the
                // production line. Permit lines are unchanged.
                if (isEndogMode) {
                    costResults.forEach(function(cr, i) {
                        var r = worldRun.growth[i];
                        if (!r) return;
                        if (r._endog_invest_ai != null) {
                            var prodPrev = cr.invest_ai_production || 0;
                            var marketPrev = cr.invest_ai_market || 0;
                            var priceToMc_ai = prodPrev > 0 ? marketPrev / prodPrev : 1;
                            cr.invest_ai_production = r._endog_invest_ai;
                            cr.invest_ai_market     = r._endog_invest_ai * priceToMc_ai;
                        }
                        if (r._endog_invest_robot != null) {
                            var prodPrevR  = cr.invest_robot_production || 0;
                            var marketPrevR = cr.invest_robot_market || 0;
                            var priceToMc_r = prodPrevR > 0 ? marketPrevR / prodPrevR : 1;
                            cr.invest_robot_production = r._endog_invest_robot;
                            cr.invest_robot_market     = r._endog_invest_robot * priceToMc_r;
                        }
                    });

                    // (Trim of singularity-year row removed — let cost-model charts run through
                    // the same final year as the growth-model charts; revisit if visual artefacts
                    // in the singularity year drown out the rest of the trajectory.)
                }

                // Region context for the ONE regional cost-side chart (Government
                // Revenue by Source): its permit row = the region's treaty share
                // of the world permit revenue, its conventional-tax rows = the
                // world rows scaled by the region's share of world output.
                var _taxRegionKey = getRegionMode();
                var _taxRegionY = {};
                results.forEach(function(r) {
                    if (r && r.year != null) _taxRegionY[r.year] = r.Y_predicted || r.Y || 0;
                });
                createCostSideCharts(costResults, csYears, {
                    permitShare: PERMIT_REVENUE_SPLIT[_taxRegionKey] != null ? PERMIT_REVENUE_SPLIT[_taxRegionKey] : 1.0,
                    // In World view the world rows ARE the region — no scaling.
                    regionYByYear: (_taxRegionKey === 'world') ? null : _taxRegionY
                });
            } else {
                createCostSideCharts(null, []);
            }

            // Refresh AI/Robot input tabs so derived charts pick up endog values if in endog mode
            if (typeof AITab !== 'undefined' && AITab._updateDerived) AITab._updateDerived();
            if (typeof Robotics !== 'undefined' && Robotics._updateSimpleDerived) Robotics._updateSimpleDerived();

            // Expose the completed run state for the Export All Outputs feature (multi-sheet xlsx).
            // Capture EVERYTHING the export needs: inputs, growth params, cost-side params,
            // R&D allocation, main-model results, regional breakdown, cost results, distribution.
            try {
                var _csParamsSnap = null, _rdAllocSnap = null;
                if (typeof getCostSideParams === 'function') {
                    try { _csParamsSnap = getCostSideParams(); } catch(e){}
                }
                if (typeof readRdAllocTable === 'function') {
                    try { _rdAllocSnap = readRdAllocTable(); } catch(e){}
                }
                // Compute energy series and stash on each result row so the
                // workbook export and external consumers can read it.
                try {
                    if (typeof EnergyHelpers !== 'undefined' && results && results.length > 0) {
                        var _energyYears = results.map(function(r) { return r.year; });
                        var _energy = EnergyHelpers.computeAll(
                            results,
                            (typeof costResults !== 'undefined') ? costResults : null,
                            _energyYears
                        );
                        if (_energy && _energy.total_TW) {
                            for (var _ei = 0; _ei < results.length; _ei++) {
                                var _r = results[_ei];
                                _r.energy_total_TW = _energy.total_TW[_ei];
                                _r.energy_ai_TW    = (_energy.h100e && _energy.h100e.energy_TW) ? _energy.h100e.energy_TW[_ei] : 0;
                                _r.energy_robot_TW = (_energy.robot && _energy.robot.energy_TW) ? _energy.robot.energy_TW[_ei] : 0;
                                _r.energy_other_TW = _energy.other_TW[_ei];
                                _r.energy_W_per_h100e_avg = (_energy.h100e && _energy.h100e.W_avg) ? _energy.h100e.W_avg[_ei] : null;
                                _r.energy_W_per_robot_avg = (_energy.robot && _energy.robot.W_avg) ? _energy.robot.W_avg[_ei] : null;
                            }
                        }
                    }
                } catch (_eErr) { /* energy compute failed — proceed without */ }

                window._lastRunState = {
                    inputData: loadedData,
                    params: params,
                    costSideParams: _csParamsSnap,
                    rdAlloc: _rdAllocSnap,
                    results: results,
                    gwpBreakdown: (typeof gwpBreakdown !== 'undefined') ? gwpBreakdown : null,
                    costResults: (typeof costResults !== 'undefined') ? costResults : null,
                    distribution: (typeof distribution !== 'undefined') ? distribution : null,
                    region: getRegionMode(),
                    useLand: useLand,
                    useCostSide: useCostSide,
                    useDistribution: useDistribution
                };
            } catch (e) { /* ignore */ }

            // Clear any previous status message on successful run
            hideStatus();
        } catch (err) {
            showStatus('Error running model: ' + err.message, 'error');
            console.error(err);
        } finally {
            // Remove loading state from ALL region toggles
            document.querySelectorAll('.region-toggle').forEach(function(toggle) {
                toggle.classList.remove('loading');
                toggle.querySelectorAll('label').forEach(function(l) { l.classList.remove('selected'); });
            });
        }
    }

    // Run Model Button Handlers
    document.getElementById('runModel').addEventListener('click', runModelCore);
    // Note: runModelSidePanel delegates to runModel.click() — no separate listener needed

    // Toggle land parameter visibility
    document.getElementById('useLand').addEventListener('change', function() {
        const useLand = this.checked;
        document.getElementById('landParams').classList.toggle('hidden', !useLand);
    });

    // Toggle cap & trade sub-params in cost-side tab
    var csCapToggle = document.getElementById('cs_cap_trade');
    if (csCapToggle) {
        csCapToggle.addEventListener('change', function() {
            document.getElementById('cs_cap_trade_params').classList.toggle('hidden', !this.checked);
        });
    }

    // ── Initialize KeypointCurve widgets for cost-side params ──
    (function() {
        var KP = [2025, 2028, 2030, 2032, 2035, 2040];

        // Helper: create a KeypointCurve that syncs to hidden inputs
        function makeCurve(containerId, prefix, defaults, opts) {
            var container = document.getElementById(containerId);
            if (!container) return null;

            // Read initial values from hidden inputs (they are the source of truth)
            var vals = [];
            for (var i = 0; i < 6; i++) {
                var el = document.getElementById(prefix + i);
                vals.push(el ? parseFloat(el.value) : defaults[i]);
            }

            var config = {
                container: container,
                keypoints: KP,
                values:    vals,
                yMin:      opts.yMin != null ? opts.yMin : 0,
                yMax:      opts.yMax != null ? opts.yMax : 1,
                label:     opts.label || '',
                color:     opts.color || '#555',
                height:    opts.height || 90,
                precision: opts.precision != null ? opts.precision : 2,
                step:      opts.step || 0.01,
                onChange:   function(newVals) {
                    // Write back to hidden inputs
                    for (var j = 0; j < 6; j++) {
                        var inp = document.getElementById(prefix + j);
                        if (inp) inp.value = newVals[j].toFixed(opts.precision != null ? opts.precision : 2);
                    }
                }
            };

            return new KeypointCurve(config);
        }

        // Direct markup curves (simple mode)
        window._kcWidgets = {};
        // AI μ defaults calibrated to impliedInvestmentModel.ts (§2.2) — see the
        // cs_mu_ai_* hidden inputs in index.html (source of truth) for the note.
        window._kcWidgets.mu_ai_0 = makeCurve('kc_mu_ai_0', 'cs_mu_ai_0_',
            [1.81, 2.02, 5.63, 3.51, 1.52, 1.14],
            { label: 'AI Mfg μ', color: '#EF4444', yMin: 1.0, yMax: 8.0 });
        window._kcWidgets.mu_ai_1 = makeCurve('kc_mu_ai_1', 'cs_mu_ai_1_',
            [4.67, 4.97, 2.14, 1.45, 1.60, 1.10],
            { label: 'AI Design μ', color: '#F97316', yMin: 1.0, yMax: 8.0 });
        window._kcWidgets.mu_robot_0 = makeCurve('kc_mu_robot_0', 'cs_mu_robot_0_',
            [1.1, 1.5, 1.8, 2.0, 1.3, 1.05],
            { label: 'Robot Mfg μ', color: '#3B82F6', yMin: 1.0, yMax: 5.0 });
        window._kcWidgets.mu_robot_1 = makeCurve('kc_mu_robot_1', 'cs_mu_robot_1_',
            [1.1, 1.2, 1.3, 1.3, 1.2, 1.05],
            { label: 'Robot Design μ', color: '#6366F1', yMin: 1.0, yMax: 3.0 });

        // s_dom curves (advanced mode)
        window._kcWidgets.ai_sdom_0 = makeCurve('kc_ai_sdom_0', 'cs_ai_sdom_0_',
            [0.96, 0.96, 0.97, 0.92, 0.55, 0.25],
            { label: 'AI Mfg (TSMC)', color: '#EF4444', yMin: 0, yMax: 1 });
        window._kcWidgets.ai_sdom_1 = makeCurve('kc_ai_sdom_1', 'cs_ai_sdom_1_',
            [0.75, 0.73, 0.70, 0.60, 0.35, 0.15],
            { label: 'AI Design (Nvidia)', color: '#F97316', yMin: 0, yMax: 1 });
        window._kcWidgets.robot_sdom_0 = makeCurve('kc_robot_sdom_0', 'cs_robot_sdom_0_',
            [0.08, 0.09, 0.10, 0.08, 0.05, 0.03],
            { label: 'Robot Mfg', color: '#3B82F6', yMin: 0, yMax: 1 });
        window._kcWidgets.robot_sdom_1 = makeCurve('kc_robot_sdom_1', 'cs_robot_sdom_1_',
            [0.08, 0.09, 0.10, 0.08, 0.05, 0.03],
            { label: 'Robot Design', color: '#6366F1', yMin: 0, yMax: 1 });

        // sigma_across curves
        // AI sigma_across/sigma_within defaults calibrated to impliedInvestmentModel.ts
        // (section 2.2) -- see COST_SIDE_DEFAULTS in model/costSide.js. yMin 0: the
        // calibrated sigma_across dips below 1 (sub-Leontief) during the ramp.
        window._kcWidgets.ai_sa_0 = makeCurve('kc_ai_sa_0', 'cs_ai_sa_0_',
            [0.95, 1.13, 1.23, 1.66, 2.10, 3.03],
            { label: 'AI Mfg \u03C3_across', color: '#EF4444', yMin: 0, yMax: 10 });
        window._kcWidgets.ai_sa_1 = makeCurve('kc_ai_sa_1', 'cs_ai_sa_1_',
            [1.50, 0.85, 0.69, 0.69, 0.81, 1.27],
            { label: 'AI Design \u03C3_across', color: '#F97316', yMin: 0, yMax: 10 });
        window._kcWidgets.robot_sa_0 = makeCurve('kc_robot_sa_0', 'cs_robot_sa_0_',
            [8.5, 5.5, 2.0, 1.5, 7.5, 9.5],
            { label: 'Robot Mfg \u03C3_across', color: '#3B82F6', yMin: 1, yMax: 10 });
        window._kcWidgets.robot_sa_1 = makeCurve('kc_robot_sa_1', 'cs_robot_sa_1_',
            [3.75, 2.5, 1.5, 1.5, 7.0, 9.0],
            { label: 'Robot Design \u03C3_across', color: '#6366F1', yMin: 1, yMax: 10 });

        // sigma_within curves
        window._kcWidgets.ai_sw_0 = makeCurve('kc_ai_sw_0', 'cs_ai_sw_0_',
            [6.72, 4.09, 3.21, 4.11, 5.94, 6.76],
            { label: 'AI Mfg \u03C3_within', color: '#EF4444', yMin: 1, yMax: 10 });
        window._kcWidgets.ai_sw_1 = makeCurve('kc_ai_sw_1', 'cs_ai_sw_1_',
            [3.81, 3.18, 3.66, 3.59, 3.32, 7.89],
            { label: 'AI Design \u03C3_within', color: '#F97316', yMin: 1, yMax: 10 });
        window._kcWidgets.robot_sw_0 = makeCurve('kc_robot_sw_0', 'cs_robot_sw_0_',
            [10, 10, 10, 10, 10, 10],
            { label: 'Robot Mfg \u03C3_within', color: '#3B82F6', yMin: 1, yMax: 10 });
        window._kcWidgets.robot_sw_1 = makeCurve('kc_robot_sw_1', 'cs_robot_sw_1_',
            [10, 10, 10, 10, 10, 10],
            { label: 'Robot Design \u03C3_within', color: '#6366F1', yMin: 1, yMax: 10 });

        // Scarcity δ curves
        window._kcWidgets.ai_delta_0 = makeCurve('kc_ai_delta_0', 'cs_ai_delta_0_',
            [0.75, 0.55, 0.30, 0.25, 0.70, 0.85],
            { label: 'AI Mfg \u03B4', color: '#EF4444', yMin: 0, yMax: 1 });
        window._kcWidgets.ai_delta_1 = makeCurve('kc_ai_delta_1', 'cs_ai_delta_1_',
            [0.85, 0.85, 0.85, 0.85, 0.85, 0.85],
            { label: 'AI Design \u03B4', color: '#F97316', yMin: 0, yMax: 1 });
        window._kcWidgets.robot_delta_0 = makeCurve('kc_robot_delta_0', 'cs_robot_delta_0_',
            [0.55, 0.40, 0.20, 0.20, 0.65, 0.85],
            { label: 'Robot Mfg \u03B4', color: '#3B82F6', yMin: 0, yMax: 1 });
        window._kcWidgets.robot_delta_1 = makeCurve('kc_robot_delta_1', 'cs_robot_delta_1_',
            [0.70, 0.50, 0.25, 0.25, 0.70, 0.85],
            { label: 'Robot Design \u03B4', color: '#6366F1', yMin: 0, yMax: 1 });

        // (Materials decline rate widget removed — now endogenous)
    })();

    // Initialize derived cells (placeholder for future additions)
    updateLearningRateDerived();

    // Total Output Decomposition dual-range year slider
    (function() {
        var startSlider = document.getElementById('totalDecompStart');
        var endSlider   = document.getElementById('totalDecompEnd');
        var startLabel  = document.getElementById('totalDecompStartLabel');
        var endLabel    = document.getElementById('totalDecompEndLabel');
        var fill        = document.getElementById('totalDecompFill');

        function updateFill() {
            var min = parseFloat(startSlider.min);
            var max = parseFloat(startSlider.max);
            var loFrac = (parseFloat(startSlider.value) - min) / (max - min) * 100;
            var hiFrac = (parseFloat(endSlider.value) - min) / (max - min) * 100;
            fill.style.left  = loFrac + '%';
            fill.style.width = (hiFrac - loFrac) + '%';
            // Position year labels under thumbs
            startLabel.style.left = loFrac + '%';
            startLabel.textContent = startSlider.value;
            endLabel.style.left = hiFrac + '%';
            endLabel.textContent = endSlider.value;
        }

        function updateTotalDecomp() {
            if (!window._costResults || !window._costYears) return;
            var startYear = parseInt(startSlider.value);
            var endYear   = parseInt(endSlider.value);
            if (startYear >= endYear) {
                if (this === startSlider) { endYear = startYear + 1; endSlider.value = String(endYear); }
                else { startYear = endYear - 1; startSlider.value = String(startYear); }
            }
            updateFill();

            var filteredResults = [];
            var filteredYears   = [];
            for (var i = 0; i < window._costYears.length; i++) {
                var y = window._costYears[i];
                if (y >= startYear && y <= endYear) {
                    filteredResults.push(window._costResults[i]);
                    filteredYears.push(y);
                }
            }
            if (filteredResults.length > 0) {
                if (totalSurplusChart) totalSurplusChart.destroy();
                totalSurplusChart = createTotalSurplusChart(filteredResults, filteredYears);
                updateChartTitlesWithRegion();
            }
        }

        if (startSlider && endSlider) {
            startSlider.addEventListener('input', updateTotalDecomp);
            endSlider.addEventListener('input', updateTotalDecomp);
            updateFill(); // initial position
        }
    })();

    // MC, Output & Surplus dual-range year slider
    (function() {
        var startSlider = document.getElementById('surplusSplitStart');
        var endSlider   = document.getElementById('surplusSplitEnd');
        var startLabel  = document.getElementById('surplusSplitStartLabel');
        var endLabel    = document.getElementById('surplusSplitEndLabel');
        var fill        = document.getElementById('surplusSplitFill');

        function updateFill() {
            var min = parseFloat(startSlider.min);
            var max = parseFloat(startSlider.max);
            var loFrac = (parseFloat(startSlider.value) - min) / (max - min) * 100;
            var hiFrac = (parseFloat(endSlider.value) - min) / (max - min) * 100;
            fill.style.left  = loFrac + '%';
            fill.style.width = (hiFrac - loFrac) + '%';
            startLabel.style.left = loFrac + '%';
            startLabel.textContent = startSlider.value;
            endLabel.style.left = hiFrac + '%';
            endLabel.textContent = endSlider.value;
        }

        function updateSurplusSplit() {
            if (!window._costResults || !window._costYears) return;
            var startYear = parseInt(startSlider.value);
            var endYear   = parseInt(endSlider.value);
            if (startYear >= endYear) {
                if (this === startSlider) { endYear = startYear + 1; endSlider.value = String(endYear); }
                else { startYear = endYear - 1; startSlider.value = String(startYear); }
            }
            updateFill();

            var filteredResults = [];
            var filteredYears   = [];
            for (var i = 0; i < window._costYears.length; i++) {
                var y = window._costYears[i];
                if (y >= startYear && y <= endYear) {
                    filteredResults.push(window._costResults[i]);
                    filteredYears.push(y);
                }
            }
            if (filteredResults.length > 0) {
                if (surplusSplitChart) surplusSplitChart.destroy();
                surplusSplitChart = createSurplusSplitChart(filteredResults, filteredYears);
                updateChartTitlesWithRegion();
            }
        }

        if (startSlider && endSlider) {
            startSlider.addEventListener('input', updateSurplusSplit);
            endSlider.addEventListener('input', updateSurplusSplit);
            updateFill();
        }
    })();

    // Toggle tax parameters visibility
    document.getElementById('useTaxation').addEventListener('change', function() {
        const useTaxation = this.checked;
        document.getElementById('taxParams').classList.toggle('hidden', !useTaxation);
        document.getElementById('taxParamsInner').classList.toggle('hidden', !useTaxation);
    });

    // Toggle naive tax params visibility when cap-trade citizen-dividend checkbox changes
    (function() {
        var capTradeCheckbox = document.getElementById('ubi_use_cap_trade');
        var naiveTaxDiv = document.getElementById('naive_tax_params');
        function updateNaiveTaxVis() {
            if (naiveTaxDiv) naiveTaxDiv.style.display = capTradeCheckbox.checked ? 'none' : '';
        }
        if (capTradeCheckbox && naiveTaxDiv) {
            capTradeCheckbox.addEventListener('change', updateNaiveTaxVis);
            updateNaiveTaxVis(); // Set initial state
        }
    })();

    // Toggle capital accumulation parameters visibility
    document.getElementById('usePredictedOutput').addEventListener('change', function() {
        const usePredictedOutput = this.checked;
        document.getElementById('capitalAccumParams').classList.toggle('hidden', !usePredictedOutput);
    });

    // Toggle income distribution parameters visibility
    document.getElementById('useIncomeDistribution').addEventListener('change', function() {
        document.getElementById('incomeDistParams').classList.toggle('hidden', !this.checked);
        // Toggle labor supply parameter visibility: psi when dist off, LFP params when dist on
        document.getElementById('psiParams').classList.toggle('hidden', this.checked);
        document.getElementById('lfpParams').classList.toggle('hidden', !this.checked);
    });




    // Income composition year toggle
    document.getElementById('incomeCompYearSelect').addEventListener('change', function() {
        if (_cachedDistribution && _cachedDistLabels && _cachedResults && _cachedParams) {
            buildIncomeCompChart(_cachedDistribution, parseInt(this.value), _cachedDistLabels, _cachedResults, _cachedParams);
        }
    });


    // Consumer budget percentile toggle
    document.getElementById('consumerBudgetPctSelect').addEventListener('change', function() {
        if (_cachedCBResults && _cachedCBYears) {
            if (consumerBudgetChart) consumerBudgetChart.destroy();
            var cbParams = getParams();
            var cbPct = document.getElementById('consumerBudgetPctSelect').value;
            consumerBudgetChart = createConsumerBudgetChart(_cachedCBResults, _cachedCBYears, cbParams, cbPct);
        }
    });

    // Consumer budget inline allocation controls
    function rebuildConsumerBudget() {
        if (_cachedCBResults && _cachedCBYears) {
            if (consumerBudgetChart) consumerBudgetChart.destroy();
            var cbParams = getParams();
            var cbPct = document.getElementById('consumerBudgetPctSelect').value;
            consumerBudgetChart = createConsumerBudgetChart(_cachedCBResults, _cachedCBYears, cbParams, cbPct);
        }
    }
    ['cb_land_share', 'cb_ai_share', 'cb_urban_share'].forEach(function(id) {
        document.getElementById(id).addEventListener('change', rebuildConsumerBudget);
    });

    // Legacy "Download CSV" handler — button replaced by "Outputs (Excel)" but we keep the
    // handler in case anyone re-adds the button with id="downloadTemplate".
    var _dlTemplateBtn = document.getElementById('downloadTemplate');
    if (_dlTemplateBtn) _dlTemplateBtn.addEventListener('click', function() {
        const table = document.getElementById('scenarioTable');
        const rows = table.querySelectorAll('tbody tr');
        var regionMode = getRegionMode();
        var bgDefaults;
        if (regionMode === 'us') bgDefaults = BACKGROUND_DEFAULTS_US;
        else if (regionMode === 'china') bgDefaults = BACKGROUND_DEFAULTS_CHINA;
        else if (regionMode === 'row') bgDefaults = computeRoWDefaults();
        else bgDefaults = BACKGROUND_DEFAULTS_GLOBAL;

        var csv = ',' + TEMPLATE_YEARS.join(',') + '\n';

        // Only export Working Age Population from background defaults
        if (bgDefaults["Human Working Age Population"]) {
            csv += 'Human Working Age Population,' + bgDefaults["Human Working Age Population"].join(',') + '\n';
        }

        // Editable and derived rows from table (skip section headers)
        rows.forEach(function(tr) {
            var label = tr.getAttribute('data-row-label');
            if (!label) return; // skip section/subsection headers
            var inputs = tr.querySelectorAll('input');
            if (inputs.length > 0) {
                // Editable row
                var values = Array.from(inputs).map(function(inp) { return inp.value.trim(); });
                csv += label + ',' + values.join(',') + '\n';
            } else {
                // Derived row — read from span.derived-cell elements
                var spans = tr.querySelectorAll('.derived-cell');
                if (spans.length > 0) {
                    var values = Array.from(spans).map(function(sp) { return sp.textContent.trim(); });
                    csv += label + ',' + values.join(',') + '\n';
                }
            }
        });

        var blob = new Blob([csv], { type: 'text/csv' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'default_scenario.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Get template rows for current mode
    function getTemplateRowsForMode() {
        return TEMPLATE_ROWS;
    }

    // Load default_scenario.csv, apply values to TEMPLATE_ROWS/BACKGROUND_DEFAULTS, rebuild table
    function loadDefaultCSV(callback) {
        fetch('default_scenario.csv?' + Date.now())
            .then(function(resp) {
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                return resp.text();
            })
            .then(function(csvText) {
                var parsed = Papa.parse(csvText, { header: false, skipEmptyLines: true });
                if (!parsed.data || parsed.data.length < 2) throw new Error('Empty CSV');
                var headerRow = parsed.data[0];
                // Build label → string[] map
                var csvMap = {};
                for (var r = 1; r < parsed.data.length; r++) {
                    var row = parsed.data[r];
                    var label = String(row[0]).trim();
                    if (!label) continue;
                    csvMap[label] = row.slice(1);
                }
                // Override TEMPLATE_ROWS values (skip rows managed by curve widgets)
                var curveWidgetRows = ["Public deployment H100e", "Human-equivs per AI Copy", "AI Copies per H100e", "Cognitive Automation Frontier", "Physical Automation Frontier"];
                TEMPLATE_ROWS.forEach(function(tRow) {
                    if (!tRow.derived && csvMap[tRow.label] && curveWidgetRows.indexOf(tRow.label) === -1) {
                        tRow.values = csvMap[tRow.label];
                    }
                });
                // Override share rows values from CSV
                US_SHARE_ROWS.concat(CHINA_SHARE_ROWS).forEach(function(sRow) {
                    if (csvMap[sRow.label]) {
                        sRow.values = csvMap[sRow.label];
                    }
                });
                // Override Working Age Population from CSV (other bg defaults remain hardcoded)
                if (csvMap["Human Working Age Population"]) {
                    BACKGROUND_DEFAULTS_US["Human Working Age Population"] = csvMap["Human Working Age Population"];
                }
                if (callback) callback(true);
            })
            .catch(function(err) {
                console.log('Could not load default_scenario.csv, using hardcoded defaults:', err.message);
                if (callback) callback(false);
            });
    }

    // Reset Defaults — restore hardcoded default values
    document.getElementById('resetDefaults').addEventListener('click', function() {
        TEMPLATE_ROWS.concat(ALL_SHARE_ROWS).forEach(function(row) {
            if (row.values && DEFAULT_VALUES[row.label]) {
                row.values = DEFAULT_VALUES[row.label].slice();
            }
        });
        buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
        updateShareRowVisibility();
        updateBaseYearInputs();
    });

    // Populate base-year economy inputs from the active region's param file
    function updateBaseYearInputs() {
        var rp = getRegionParams();
        var mode = getRegionMode();

        // Background time series. For RoW, compute residual = World - US - China
        // so the base-year inputs reflect the RoW-specific magnitudes.
        var bg = rp.background;
        if (mode === 'row') {
            var rowBg = computeRoWDefaults();
            bg = {
                "Output": rowBg["Output"].map(function(v) { return String(v); }),
                "Human Labor Force": rowBg["Human Labor Force"].map(function(v) { return String(v); }),
                "Human Working Age Population": rowBg["Human Working Age Population"].map(function(v) { return String(v); })
            };
        }
        document.getElementById('base_Y').value = bg["Output"][0];
        document.getElementById('base_L').value = bg["Human Labor Force"][0];
        document.getElementById('base_WAP').value = bg["Human Working Age Population"][0];

        // Newly region-specific production/capital params
        document.getElementById('alpha').value = rp.alpha;
        document.getElementById('theta').value = rp.theta;
        document.getElementById('kappa').value = rp.kappa;
        document.getElementById('delta_K').value = rp.delta_K;
        document.getElementById('savings_rate').value = rp.savings_rate;
        document.getElementById('initial_KY_ratio').value = rp.initial_KY_ratio;
        document.getElementById('a_services').value = rp.a_services;
        document.getElementById('land_cap_rate').value = rp.land_cap_rate;

        // β_w (wage→LFP elasticity) — region-specific. RoW gets a much lower
        // value because in lower-income economies people can't afford to drop
        // out of the labor force when wages fall. Other regions inherit the
        // current preset value (Plan A 0.7 / Default World 1.5) unless an
        // explicit value lives in the regional params file.
        var betaWEl = document.getElementById('beta_w');
        if (betaWEl) {
            if (mode === 'row') {
                betaWEl.value = '0.3';
            } else if (rp.beta_w != null) {
                betaWEl.value = String(rp.beta_w);
            }
            // else: leave the slider at its current value (preset-set or user-set)
        }

        // Commercial expansion defaults (RoW uses 15× — deep greenfield industrial build-out;
        // US/China/World pull from their region param files).
        var commExpYear = rp.commercial_exp_year != null ? rp.commercial_exp_year : 2032;
        var commExpMult = (mode === 'row') ? 15.0
                        : (rp.commercial_exp_multiple != null ? rp.commercial_exp_multiple : 6.0);
        var commExpYearEl = document.getElementById('commercial_exp_year');
        if (commExpYearEl) commExpYearEl.value = commExpYear;
        var commExpMultEl = document.getElementById('commercial_exp_multiple');
        if (commExpMultEl) commExpMultEl.value = commExpMult;

        // Wilderness protection floor at 2040 — RoW preserves more (0.9); others default 0.8.
        var protWildEl = document.getElementById('protect_wilderness');
        if (protWildEl) protWildEl.value = (mode === 'row') ? 0.9 : 0.8;

        // Urban land demand elasticity — China is more inelastic (0.8) than the US/World
        // default (1.0), reflecting tighter controls on urban land conversion.
        var etaDUrbanEl = document.getElementById('eta_D_urban');
        if (etaDUrbanEl) etaDUrbanEl.value = (mode === 'china') ? 0.8 : 1.0;
        // Income distribution CDF defaults
        var cdfKeys = ['wage', 'capital', 'ai', 'robot', 'land'];
        var pctLabels = ['1', '25', '50', '75', '90', '99', '999'];
        cdfKeys.forEach(function(key) {
            pctLabels.forEach(function(pct, i) {
                var el = document.getElementById('cdf_' + key + '_' + pct);
                if (el) el.value = rp.cdf[key][i];
            });
        });

        // Income multiplier defaults
        var multKeys = ['wage', 'capital', 'ai', 'robot', 'land'];
        var multPcts = ['5', '10', '25', '50', '75', '90', '95', '99', '999'];
        multKeys.forEach(function(key) {
            multPcts.forEach(function(pct, i) {
                var el = document.getElementById('mult_' + key + '_' + pct);
                if (el) el.value = rp.mult[key].vals[i];
            });
        });

        // LFP defaults
        document.getElementById('lfp_target').value = rp.lfp_target;

        // Land expenditure share
        document.getElementById('land_exp_share').value = rp.land_exp_share;

        // Cost-side inputs (including tax rates) are a single world-level
        // parameter set — untouched by region switches.

        // Update region-aware hint texts: highlight the currently active region.
        updateRegionHints();
    }

    // Bold the active region label inside each data-region-hint small element.
    // Hint text format: "... US 0.43, China 0.50, World 0.40."  →
    // We rewrite the regional triplet so the active one is bold.
    function updateRegionHints() {
        var mode = (typeof getRegionMode === 'function') ? getRegionMode() : 'us';
        var activeLabel = mode === 'china' ? 'China' : mode === 'world' ? 'World' : mode === 'row' ? 'Rest of World' : 'US';
        var hints = document.querySelectorAll('small[data-region-hint]');
        hints.forEach(function(el) {
            // Save original text once, then regenerate from the original each time.
            if (!el.dataset.hintOriginal) el.dataset.hintOriginal = el.textContent;
            var original = el.dataset.hintOriginal;
            // Bold whichever region label (US/China/World) is active.
            var re = new RegExp('(\\b)(US|China|World)(\\b)', 'g');
            var html = original.replace(re, function(_, pre, region, post) {
                if (region === activeLabel) {
                    return pre + '<b style="color:#111;">' + region + '</b>' + post;
                }
                return pre + region + post;
            });
            el.innerHTML = html;
        });
    }

    // Region toggle sync helpers — keep all 3 toggles in sync.
    // Cost-side now has the same 4 regions as the main model: US/China/RoW/World.
    // World is the sum-aggregate of US+China+RoW cost-side runs.
    var regionIdMap = { us: 'US', china: 'China', row: 'RoW', world: 'World' };
    var csRegionIdMap = { us: 'US', china: 'China', row: 'RoW', world: 'World' };
    function syncAllRegionToggles(val, except) {
        var suffix = regionIdMap[val];
        var csSuffix = csRegionIdMap[val];
        // Growth Model tab
        if (except !== 'regionMode') {
            var r = document.getElementById('region' + suffix);
            if (r) r.checked = true;
        }
        // Surplus & Cost tab — maps world → Global (standalone world-avg sim)
        if (except !== 'csRegionMode') {
            var r2 = document.getElementById('csRegion' + csSuffix);
            if (r2) r2.checked = true;
        }
        // Cost-Side Input tab
        if (except !== 'csInputRegionMode') {
            var r3 = document.getElementById('csInputRegion' + csSuffix);
            if (r3) r3.checked = true;
        }
        // Update main region button styles
        document.querySelectorAll('.region-btn').forEach(function(b) {
            var isActive = b.getAttribute('data-region') === val;
            b.style.background = isActive ? '#555' : '#f5f5f5';
            b.style.color = isActive ? 'white' : '#555';
            b.style.fontWeight = isActive ? '600' : '500';
            b.classList.toggle('sg-on', isActive);
        });
    }

    // ========================================
    // COST-SIDE STATE IS GLOBAL (one world parameter set)
    // ========================================
    // The cost side runs ONCE on world stocks (getWorldCostRun in
    // _runModelCoreInner), so the old per-region cost-side state store
    // (CS_REGION_STATE with China/RoW parameter overrides, removed 2026-07)
    // no longer exists: the cost-side inputs in the DOM are THE world
    // parameter set, and switching regions no longer swaps them. Regions
    // only affect the main growth model and the permit-revenue
    // distribution (PERMIT_REVENUE_SPLIT).

    // Shared region-switch handler. Cost-side inputs are NOT swapped on region
    // change — they are the single world-level parameter set (note above).
    function handleRegionSwitch(newRegion, sourceName) {
        syncAllRegionToggles(newRegion, sourceName);
        updateBaseYearInputs();
        runModelCore();
    }

    // Growth Model tab region toggle
    document.querySelectorAll('input[name="regionMode"]').forEach(function(radio) {
        radio.addEventListener('change', function() {
            handleRegionSwitch(this.value, 'regionMode');
        });
    });

    // Surplus & Cost tab region toggle
    document.querySelectorAll('input[name="csRegionMode"]').forEach(function(radio) {
        radio.addEventListener('change', function() {
            handleRegionSwitch(this.value, 'csRegionMode');
        });
    });

    // Cost-Side Input tab region toggle
    document.querySelectorAll('input[name="csInputRegionMode"]').forEach(function(radio) {
        radio.addEventListener('change', function() {
            handleRegionSwitch(this.value, 'csInputRegionMode');
        });
    });

    // ========================================
    // MODEL INFO & INPUT TABLE TOGGLES
    // ========================================
    (function() {
        var infoToggle = document.getElementById('modelInfoToggle');
        var infoPanel = document.getElementById('modelInfoPanel');
        var infoOpen = false;
        if (infoToggle) {
            infoToggle.addEventListener('click', function(e) {
                e.preventDefault();
                infoOpen = !infoOpen;
                infoPanel.style.display = infoOpen ? '' : 'none';
                infoToggle.textContent = infoOpen ? 'Hide Info' : 'Model Info';
            });
        }

        var tableToggle = document.getElementById('inputTableToggle');
        var tablePanel = document.getElementById('growthModelTableExpanded');
        var tableOpen = false;
        tableToggle.addEventListener('click', function(e) {
            e.preventDefault();
            tableOpen = !tableOpen;
            tablePanel.style.display = tableOpen ? '' : 'none';
            tableToggle.textContent = tableOpen ? 'Hide Table' : 'Input Table';
        });
    })();

    // ========================================
    // DOWNLOAD OUTPUT TABLE
    // ========================================
    // Legacy header "⬇ CSV" button — replaced by "⬇ Outputs (Excel)" that triggers the
    // Export All Outputs flow. Guard so the handler doesn't throw if the button is removed.
    var _dlOutputTableBtn = document.getElementById('downloadOutputTable');
    if (_dlOutputTableBtn) _dlOutputTableBtn.addEventListener('click', function() {
        var breakdown = window._lastGwpBreakdown;
        if (!breakdown) {
            alert('Please run the model first.');
            return;
        }
        var years = window._lastOutputYears;
        if (!years || !years.length) return;

        function v(r, key) {
            if (!r) return '';
            var val = r[key];
            return (val != null && val !== '' && !isNaN(val)) ? val : '';
        }

        // Row definitions: [label, key or function]
        var outputRows = [
            // --- Output & Capital ---
            ['_section', 'OUTPUT & CAPITAL'],
            ['Real Output (Y)', 'Y_predicted'],
            ['Capital Stock (K)', 'K'],
            ['TFP (A)', 'A'],
            // --- Input Factors ---
            ['_section', 'INPUT FACTORS'],
            ['Human Cognitive Workers (H_cog)', 'H_cog'],
            ['Human Physical Workers (H_phys)', function(r) { return v(r,'H_phys') || v(r,'Hp'); }],
            ['AI Cognitive Units', 'AI_cog'],
            ['Robot Physical Units', 'R_phys'],
            // --- Effective Labor ---
            ['_section', 'EFFECTIVE LABOR'],
            ['Effective Labor (L_eff)', 'L_eff'],
            ['Cognitive Effective (L_cog)', 'L_cog'],
            ['Physical Effective (L_phys)', 'L_phys'],
            ['Capital (K_Y)', 'K_Y'],
            // --- Automation ---
            ['_section', 'AUTOMATION'],
            ['Human Cog Task Share (mu_h_c, of 2024 non-auto)', 'mu_h_c'],
            ['Human Phys Task Share (mu_h_p, of 2024 non-auto)', 'mu_h_p'],
            ['Cog Automation Frontier', 'bar_auto_c'],
            ['Phys Automation Frontier', 'bar_auto_p'],
            ['Cog Labor Fraction (ell_c)', 'ell_c'],
            // --- Prices & Wages ---
            ['_section', 'PRICES & WAGES'],
            ['Cognitive Wage (wc)', 'wc'],
            ['Physical Wage (wp)', 'wp'],
            ['AI Price (qc)', 'qc'],
            ['Robot Price (qr)', 'qr'],
            ['Interest Rate (r)', 'r'],
            ['Wage Ratio (z = wc/wp)', 'z'],
            ['Wage per Worker', 'wage_per_worker'],
            // --- Income Shares ---
            ['_section', 'INCOME SHARES'],
            ['Capital Share', 'capital_share'],
            ['Human Cognitive Share', 'human_cog_share'],
            ['Human Physical Share', 'human_phys_share'],
            ['AI Share', 'ai_share'],
            ['Robot Share', 'robot_share'],
            // --- Capital Allocation ---
            ['_section', 'CAPITAL ALLOCATION'],
            ['Production Capital (K_Y)', 'K_Y'],
            ['AI Capital (K_C)', 'K_C'],
            ['Robot Capital (K_R)', 'K_R'],
            ['Share K_Y', 'share_KY'],
            ['Share K_C', 'share_KC'],
            ['Share K_R', 'share_KR'],
            ['Effective Savings Rate', 'savings_rate_eff'],
            // --- Capital Income Split ---
            ['_section', 'CAPITAL INCOME SPLIT'],
            ['Traditional Capital Share (K_Y/Y)', 'capital_KY_share'],
            ['AI Capital Share (K_C/Y)', 'capital_KC_share'],
            ['Robot Capital Share (K_R/Y)', 'capital_KR_share'],
            // --- Taxation ---
            ['_section', 'TAXATION'],
            ['Capital Tax per Worker', 'T_capital_per_worker'],
            ['AI Tax per Worker', 'T_AI_per_worker'],
            ['Robot Tax per Worker', 'T_robot_per_worker'],
            ['Total Tax per Worker', 'T_total_per_worker'],
            // --- Sector Decomposition ---
            ['_section', 'SECTOR DECOMPOSITION'],
            ['Services Output (S)', 'S_output'],
            ['Goods Output (G)', 'G_output'],
            ['Service Share', 'service_share'],
            ['Price Ratio (P_S/P_G)', 'price_ratio'],
        ];

        var regions = [
            { label: 'US', data: breakdown.us },
            { label: 'China', data: breakdown.china },
            { label: 'RoW', data: breakdown.row },
            { label: 'World', data: breakdown.world }
        ];

        // Build CSV: rows = variables, columns = years
        // Header: Region, Variable, 2025, 2026, ..., 2040
        var header = ['Region', 'Variable'].concat(years);
        var lines = [header.join(',')];

        // Also add World aggregate output row
        regions.forEach(function(reg) {
            outputRows.forEach(function(rowDef) {
                if (rowDef[0] === '_section') {
                    // Section separator
                    lines.push('');
                    lines.push(reg.label + ',' + rowDef[1]);
                    return;
                }
                var label = rowDef[0];
                var accessor = rowDef[1];
                var vals = years.map(function(yr, i) {
                    var r = reg.data && reg.data[i] ? reg.data[i] : null;
                    if (typeof accessor === 'function') return accessor(r);
                    return v(r, accessor);
                });
                lines.push(reg.label + ',"' + label + '",' + vals.join(','));
            });
            lines.push(''); // blank line between regions
        });



        var csv = lines.join('\n');
        var blob = new Blob([csv], { type: 'text/csv' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'model_output_table.csv';
        a.click();
        URL.revokeObjectURL(url);
    });

    // ========================================
    // OUTPUT CHART REGION TOGGLE
    // ========================================
    document.getElementById('outputRegionToggle').addEventListener('change', function() {
        if (!window._lastOutputResults || !window._lastOutputYears) return;
        var showRegions = this.checked;
        // Rebuild output chart
        if (outputChart) outputChart.destroy();
        outputChart = createOutputChart(
            window._lastOutputResults,
            window._lastOutputYears,
            window._lastGwpBreakdown,
            showRegions
        );
        // Show/hide GWP breakdown chart
        var gwpContainer = document.getElementById('gwpBreakdownContainer');
        var tfpContainer = document.getElementById('tfpByRegionContainer');
        if (showRegions && window._lastGwpBreakdown) {
            gwpContainer.style.display = '';
            tfpContainer.style.display = '';
            if (gwpBreakdownChart) gwpBreakdownChart.destroy();
            gwpBreakdownChart = createGwpBreakdownChart(window._lastGwpBreakdown, window._lastOutputYears);
            if (window._tfpByRegionChart) window._tfpByRegionChart.destroy();
            window._tfpByRegionChart = createTfpByRegionChart(window._lastGwpBreakdown, window._lastOutputYears);
        } else {
            gwpContainer.style.display = 'none';
            tfpContainer.style.display = 'none';
        }
    });

    // ========================================
    // AI/ROBOT SUPPLY CHAIN "PRODUCTION ONLY" TOGGLE
    // ========================================
    document.getElementById('aiDecompProdOnly').addEventListener('change', function() {
        if (!window._costResults || !window._costYears) return;
        if (aiSurplusDecompChart) aiSurplusDecompChart.destroy();
        aiSurplusDecompChart = createAiSurplusDecompChart(window._costResults, window._costYears, this.checked);
    });
    document.getElementById('robotDecompProdOnly').addEventListener('change', function() {
        if (!window._costResults || !window._costYears) return;
        if (robotSurplusDecompChart) robotSurplusDecompChart.destroy();
        robotSurplusDecompChart = createRobotSurplusDecompChart(window._costResults, window._costYears, this.checked);
    });

    // ========================================
    // TAB SWITCHING
    // ========================================
    window.switchTab = function switchTab(tabId) {
        document.querySelectorAll('.tab-content').forEach(function(tc) { tc.classList.remove('active'); });
        document.querySelectorAll('.main-tab-bar button').forEach(function(btn) { btn.classList.remove('active'); });
        var tabEl = document.getElementById('tab-' + tabId);
        if (tabEl) tabEl.classList.add('active');
        var btnEl = document.querySelector('.main-tab-bar button[data-tab="' + tabId + '"]');
        if (btnEl) btnEl.classList.add('active');

        // Show/hide side panel toggle buttons based on active tab
        var gmToggle = document.getElementById('sidePanelToggle');
        var csToggle = document.getElementById('csSidePanelToggle');
        var gmPanel  = document.getElementById('sidePanel');
        var csPanel  = document.getElementById('csSidePanel');
        if (tabId === 'growth-model') {
            gmToggle.style.display = '';
            csToggle.style.display = 'none';
            if (!csPanel.classList.contains('collapsed')) {
                csPanel.classList.add('collapsed');
                csToggle.classList.remove('open');
                csToggle.innerHTML = 'Parameters &#x25C0;';
            }
        } else if (tabId === 'surplus-cost' || tabId === 'cost-side') {
            gmToggle.style.display = 'none';
            csToggle.style.display = '';
            if (!gmPanel.classList.contains('collapsed')) {
                gmPanel.classList.add('collapsed');
                gmToggle.classList.remove('open');
                gmToggle.innerHTML = 'Parameters &#x25C0;';
            }
        } else {
            gmToggle.style.display = 'none';
            csToggle.style.display = 'none';
            if (!gmPanel.classList.contains('collapsed')) {
                gmPanel.classList.add('collapsed');
                gmToggle.classList.remove('open');
                gmToggle.innerHTML = 'Parameters &#x25C0;';
            }
            if (!csPanel.classList.contains('collapsed')) {
                csPanel.classList.add('collapsed');
                csToggle.classList.remove('open');
                csToggle.innerHTML = 'Parameters &#x25C0;';
            }
        }

        // Lazy-init tabs
        if (tabId === 'cost-side') {
            // Re-render R&D allocation widgets (they need visible container for correct sizing)
            setTimeout(function() {
                if (rdAllocWidgets.ai) rdAllocWidgets.ai.refresh();
                if (rdAllocWidgets.robot) rdAllocWidgets.robot.refresh();
            }, 50);
        }
        if (tabId === 'robotics') { Robotics.init(); }
        else if (tabId === 'ai') { AITab.init(); }
        else if (tabId === 'growth-model') {
            // Ensure widgets have written interpolated values to TEMPLATE_ROWS
            AITab.init();
            Robotics.init();
            buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
            updateShareRowVisibility();
        }
    }
    document.querySelectorAll('.main-tab-bar button').forEach(function(btn) {
        btn.addEventListener('click', function() {
            switchTab(this.getAttribute('data-tab'));
        });
    });

    // Hash-based routing: #robotics-advanced opens Robotics tab in advanced mode
    if (window.location.hash === '#robotics-advanced') {
        Robotics.mode = 'advanced';
        switchTab('robotics');
    }
    window.addEventListener('hashchange', function() {
        if (window.location.hash === '#robotics-advanced') {
            Robotics.mode = 'advanced';
            switchTab('robotics');
            Robotics.setMode('advanced', true);
        }
    });

    // ========================================
    // URL ROUTING — region + tab/output view in pathname
    // ========================================
    // Region (us/china/row/world) is the FIRST path segment; the view (tab or
    // output) is the second. Both are optional. Default region = us, default
    // view = main-model. Examples:
    //   /                     → us, main
    //   /china                → china, main
    //   /cost-model           → us, cost-model        (legacy, no region prefix)
    //   /us/cost-model        → us, cost-model
    //   /china/energy-model   → china, energy-model
    //   /world/scenario-exploration → world, scenario
    // Relies on Vercel rewrites that point all known paths back to index.html.
    (function() {
        var ROUTES = {
            '/':                     { tab: 'growth-model', output: 'main' },
            '/cost-model':           { tab: 'growth-model', output: 'cost' },
            '/scenario-exploration': { tab: 'growth-model', output: 'scenario' },
            '/energy-model':         { tab: 'growth-model', output: 'energy' },
            '/model-explanation':    { tab: 'model-explanation' },
            '/simple-calculator':    { tab: 'calculator' },
            '/ai-input':             { tab: 'ai' },
            '/robot-input':          { tab: 'robotics' },
            '/cost-input':           { tab: 'cost-side' }
        };
        var TAB_TO_PATH = {
            'model-explanation': '/model-explanation',
            'calculator':        '/simple-calculator',
            'ai':                '/ai-input',
            'robotics':          '/robot-input',
            'cost-side':         '/cost-input',
            // Cost Model output view lives in the surplus-cost tab (switchTab swaps to it).
            'surplus-cost':      '/cost-model'
        };
        var OUTPUT_TO_PATH = {
            'main':     '/',          // main-model view lives at the root
            'cost':     '/cost-model',
            'scenario': '/scenario-exploration',
            'energy':   '/energy-model'
        };

        var REGIONS = { us: true, china: true, row: true, world: true };
        var DEFAULT_REGION = 'us';

        // Base path when this SPA is mounted under a sub-directory. The ai-2030
        // site serves it at /econ-explorer/…; auto-detect that prefix so the same
        // file still works when served standalone at the root (BASE = '').
        var BASE = (function() {
            var m = location.pathname.match(/^(.*\/econ-explorer)(?=\/|$)/);
            return m ? m[1] : '';
        })();
        function stripBase(p) {
            if (BASE && p.indexOf(BASE) === 0) {
                var rest = p.slice(BASE.length);
                return rest.charAt(0) === '/' ? rest : '/' + rest;
            }
            return p;
        }
        function addBase(p) {
            if (!BASE) return p;
            if (p === BASE || p.indexOf(BASE + '/') === 0) return p;
            return BASE + (p.charAt(0) === '/' ? p : '/' + p);
        }

        // Parse a pathname into { region, viewPath, anchor } where viewPath is a
        // key in ROUTES and anchor (optional) is the trailing section slug for
        // deep links like /model-explanation/<anchor>.
        // Returns null if the path doesn't match any known shape.
        function parsePath(pathname) {
            pathname = stripBase(pathname);
            if (pathname.length > 1 && pathname.charAt(pathname.length - 1) === '/') {
                pathname = pathname.slice(0, -1);
            }
            var parts = pathname.slice(1).split('/').filter(function(p) { return p.length > 0; });
            var region = null;
            if (parts.length >= 1 && REGIONS[parts[0]]) {
                region = parts[0];
                parts = parts.slice(1);
            }
            if (parts.length === 0) {
                return ROUTES['/'] ? { region: region, viewPath: '/', anchor: null } : null;
            }
            var view = '/' + parts[0];
            if (!ROUTES[view]) return null;
            var anchor = parts.length > 1 ? parts.slice(1).join('/') : null;
            return { region: region, viewPath: view, anchor: anchor };
        }

        function getCurrentRegion() {
            return (typeof getRegionMode === 'function') ? getRegionMode() : DEFAULT_REGION;
        }

        function setRegionFromURL(region) {
            if (!REGIONS[region]) return;
            if (getCurrentRegion() === region) return;
            var radio = document.querySelector('input[name="regionMode"][value="' + region + '"]');
            if (radio && !radio.checked) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        }

        function activeTabId() {
            var el = document.querySelector('.tab-content.active');
            return el ? el.id.replace('tab-', '') : 'growth-model';
        }

        function pathForCurrentState() {
            var tab = activeTabId();
            var viewPath;
            if (tab === 'growth-model') {
                var out = (typeof window._activeOutputMode === 'function') ? window._activeOutputMode() : 'main';
                viewPath = OUTPUT_TO_PATH[out] || '/';
            } else {
                viewPath = TAB_TO_PATH[tab] || '/';
            }
            var region = getCurrentRegion();
            // Default region (us) → keep legacy paths (no region prefix). Other
            // regions → prefix the path. /  becomes /<region> when non-default.
            if (region === DEFAULT_REGION) return addBase(viewPath);
            return addBase(viewPath === '/' ? '/' + region : '/' + region + viewPath);
        }

        function applyRoute(pathname) {
            var parsed = parsePath(pathname);
            if (!parsed) return false;

            // Apply region first so that the model-rerun triggered by switchTab /
            // _setOutputMode picks up the correct region.
            if (parsed.region) setRegionFromURL(parsed.region);

            var r = ROUTES[parsed.viewPath];
            if (!r) return false;
            if (r.tab === 'growth-model') {
                if (activeTabId() !== 'growth-model' && typeof window.switchTab === 'function') {
                    window.switchTab('growth-model');
                }
                if (r.output && typeof window._setOutputMode === 'function') {
                    window._setOutputMode(r.output);
                }
            } else if (r.tab === 'model-explanation') {
                // The model-explanation content was relocated into the "Full
                // Explorer Explanation" accordion at the bottom of the Full-model
                // panel (see the explorerTabs reorg), so switchTab('model-explanation')
                // no longer surfaces it. Route there the way the in-prose
                // data-open-section links do: activate the Full panel and open the
                // accordion. The trailing-anchor block below scrolls to the
                // requested sub-section; with no anchor we scroll to the accordion.
                var fullTabBtn = document.getElementById('explorerTab-full');
                if (fullTabBtn) fullTabBtn.click();
                var expl = document.getElementById('sec-explanation');
                if (expl && 'open' in expl) expl.open = true;
                // Scroll to the requested sub-section (from a path segment or a
                // #hash), or to the accordion itself if none. Deferred so it runs
                // after the panel/accordion have laid out.
                var meSection = parsed.anchor || (location.hash ? location.hash.slice(1) : null);
                setTimeout(function() {
                    var el = (meSection && document.getElementById(meSection)) || expl;
                    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 200);
            } else if (typeof window.switchTab === 'function') {
                window.switchTab(r.tab);
            }

            // Deep-link sub-section: scroll into view after the tab is visible.
            if (parsed.anchor) {
                setTimeout(function() {
                    var el = document.getElementById(parsed.anchor);
                    if (el && el.scrollIntoView) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }, 120);
            }
            return true;
        }

        function syncURL() {
            var desired = pathForCurrentState();
            if (location.pathname !== desired) {
                history.pushState(null, '', desired + location.hash);
            }
        }

        // Initial routing from URL (only if the path matches a known shape).
        if (parsePath(location.pathname)) {
            // Defer to let main init (switchTab, showOutput) stabilise, then apply the URL.
            setTimeout(function() { applyRoute(location.pathname); }, 0);
        } else if (stripBase(location.pathname) === '/index.html' || stripBase(location.pathname) === '/main-model') {
            // Normalise legacy / local-dev paths to the root so refresh works without
            // any special server rewrite.
            history.replaceState(null, '', addBase('/') + location.hash);
        }

        // Hook clicks on all tab-switching buttons: after the existing handlers run,
        // sync the URL to whatever tab/output the user ended up on.
        var tabSelectors = [
            '.main-tab-bar button[data-tab]',
            '[data-tab]:not(.main-tab-bar [data-tab])',
            '.output-section-btn'
        ];
        document.querySelectorAll(tabSelectors.join(', ')).forEach(function(btn) {
            btn.addEventListener('click', function() { setTimeout(syncURL, 0); });
        });

        // Hook region radios so changing region (via .region-btn or any other UI
        // path) updates the URL.
        document.querySelectorAll('input[name="regionMode"]').forEach(function(radio) {
            radio.addEventListener('change', function() { setTimeout(syncURL, 0); });
        });

        // Wrap window.switchTab and window._setOutputMode so any *programmatic* caller
        // (preset button handlers, the calculator return-button, etc.) also updates the URL.
        if (typeof window.switchTab === 'function') {
            var _origSwitchTab = window.switchTab;
            window.switchTab = function() {
                _origSwitchTab.apply(this, arguments);
                setTimeout(syncURL, 0);
            };
        }
        if (typeof window._setOutputMode === 'function') {
            var _origSetOutputMode = window._setOutputMode;
            window._setOutputMode = function() {
                _origSetOutputMode.apply(this, arguments);
                setTimeout(syncURL, 0);
            };
        }

        // Back / forward navigation
        window.addEventListener('popstate', function() { applyRoute(location.pathname); });

        // Deep-link "#" anchors next to sub-section headings: push the URL and
        // apply the route client-side instead of full-reloading.
        document.addEventListener('click', function(e) {
            var a = e.target;
            if (a && a.tagName === 'A' && a.classList && a.classList.contains('deep-link')) {
                e.preventDefault();
                var href = a.getAttribute('href');
                if (!href) return;
                var full = addBase(href);
                history.pushState(null, '', full);
                applyRoute(full);
            }
        });

        // Expose in case callers (e.g. preset buttons that call switchTab programmatically)
        // want to sync the URL after a scripted tab change.
        window._syncURL = syncURL;
    })();

    // Initialize: init widgets first so they exist before we apply the default preset.
    // Single source of truth for Plan A / Default World anchors = SCENARIO_OVERRIDES / DEFAULT_OVERRIDES
    // (defined inside the preset IIFE). TEMPLATE_ROWS.values below are overwritten by the preset.
    AITab.init();
    Robotics.init();
    // Apply the default preset (Plan A Scenario) — full setPreset, not just anchor
    // overrides, so checkboxes (useEndogQuantities, cs_cap_trade, useTaxation, …) and
    // numeric inputs (beta_w) are aligned with Plan A. Otherwise the page-load run uses
    // the HTML defaults (which include useEndogQuantities=checked, beta_w=1.5) while
    // showing Plan A anchors, producing a different Y trajectory than clicking the
    // Plan A button does.
    if (typeof window._setPreset === 'function') {
        window._setPreset('scenario');
    } else if (typeof window._applyPresetOverrides === 'function') {
        window._applyPresetOverrides('scenario');
    }
    buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
    buildRdAllocWidgets();
    updateShareRowVisibility();
    updateBaseYearInputs();
    setTimeout(function() {
        runModelCore();
    }, 100);

    // ========================================
    // EXPORT ALL OUTPUTS — multi-sheet xlsx workbook
    // ========================================
    // Runs all 8 (preset × region) combinations and builds a multi-sheet Excel workbook:
    //   README, AI Input, Robot Input, Main Model, Cost Model, Cost Inputs, Scenario Exploration.
    // Each data sheet has one row per (preset, region, variable), with a column per year 2025-2040.
    (function() {
        // Attach click handler to all buttons with class .export-all-outputs
        // (side-panel button + header "Outputs (Excel)" button both trigger the same flow).
        var btns = document.querySelectorAll('.export-all-outputs');
        if (!btns.length) return;

        btns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                if (typeof XLSX === 'undefined') {
                    showStatus('XLSX library not loaded (check network)', 'error');
                    return;
                }
                // Disable all triggers + track their original labels so we can restore
                var state = [];
                btns.forEach(function(b) { state.push({ el: b, txt: b.innerHTML, disabled: b.disabled }); b.disabled = true; });
                runExportFlow(btn).finally(function() {
                    state.forEach(function(s) { s.el.disabled = s.disabled; s.el.innerHTML = s.txt; });
                });
            });
        });

        function regionRadio(region) {
            var map = { us: 'regionUS', china: 'regionChina', row: 'regionRoW', world: 'regionWorld' };
            return document.getElementById(map[region]);
        }

        function runExportFlow(btn) {
            return new Promise(function(resolve, reject) {
                var combos = [
                    { preset: 'scenario', presetLabel: 'Plan A',        region: 'us',    regionLabel: 'US' },
                    { preset: 'scenario', presetLabel: 'Plan A',        region: 'china', regionLabel: 'China' },
                    { preset: 'scenario', presetLabel: 'Plan A',        region: 'row',   regionLabel: 'RoW' },
                    { preset: 'scenario', presetLabel: 'Plan A',        region: 'world', regionLabel: 'World' },
                    { preset: 'default',  presetLabel: 'Default World', region: 'us',    regionLabel: 'US' },
                    { preset: 'default',  presetLabel: 'Default World', region: 'china', regionLabel: 'China' },
                    { preset: 'default',  presetLabel: 'Default World', region: 'row',   regionLabel: 'RoW' },
                    { preset: 'default',  presetLabel: 'Default World', region: 'world', regionLabel: 'World' },
                ];
                // Save current state (preset active + region) to restore afterwards
                var savedRegion = getRegionMode();
                var savedPresetActive = (function() {
                    var btnScen = document.getElementById('presetScenario');
                    if (btnScen && btnScen.style.background && btnScen.style.background.indexOf('555') >= 0) return 'scenario';
                    var btnDef = document.getElementById('presetDefault');
                    if (btnDef && btnDef.style.background && btnDef.style.background.indexOf('555') >= 0) return 'default';
                    return 'scenario';
                })();

                var allRuns = [];
                var idx = 0;

                function runNext() {
                    if (idx >= combos.length) {
                        // All done — build workbook and restore state
                        try {
                            var wb = buildExportWorkbook(allRuns);
                            XLSX.writeFile(wb, 'ai_scenario_all_outputs.xlsx');
                            showStatus('Exported all outputs (' + combos.length + ' runs).', 'success');
                        } catch (err) {
                            showStatus('Workbook build failed: ' + err.message, 'error');
                            console.error(err);
                        }
                        // Restore preset + region
                        var presetBtn = document.getElementById(savedPresetActive === 'scenario' ? 'presetScenario' : 'presetDefault');
                        if (presetBtn) presetBtn.click();  // triggers preset apply + runModelCore
                        // setPreset click will set region to whatever is currently checked; reset region too
                        var savedRadio = regionRadio(savedRegion);
                        if (savedRadio && !savedRadio.checked) {
                            savedRadio.checked = true;
                            savedRadio.dispatchEvent(new Event('change'));
                        }
                        resolve();
                        return;
                    }

                    var combo = combos[idx];
                    btn.innerHTML = 'Running ' + (idx + 1) + '/' + combos.length + ': ' + combo.presetLabel + ' \u00D7 ' + combo.regionLabel + '\u2026';

                    // Apply preset via preset button click (reuses the full setPreset logic:
                    // toggles useLand, useCostSide, cs_cap_trade, applies input overrides).
                    var presetBtn = document.getElementById(combo.preset === 'scenario' ? 'presetScenario' : 'presetDefault');
                    if (presetBtn) presetBtn.click();

                    // After the preset click starts a runModelCore via its own setTimeout(100),
                    // we override with our own region + re-run, to avoid running twice.
                    setTimeout(function() {
                        var radio = regionRadio(combo.region);
                        if (radio) {
                            radio.checked = true;
                            // Don't dispatch change (which would trigger runModelCore again);
                            // directly run after syncing base-year inputs.
                            if (typeof updateBaseYearInputs === 'function') updateBaseYearInputs();
                        }
                        // Run the model. runModelCore uses setTimeout(10) before the inner compute,
                        // and the inner compute is synchronous, so window._lastRunState is populated
                        // shortly after.
                        runModelCore();
                        setTimeout(function() {
                            // Capture state
                            var state = window._lastRunState;
                            if (state && state.results && state.results.length > 0) {
                                allRuns.push({
                                    combo: combo,
                                    inputData: state.inputData,
                                    params: state.params,
                                    costSideParams: state.costSideParams,
                                    rdAlloc: state.rdAlloc,
                                    results: state.results,
                                    costResults: state.costResults,
                                    distribution: state.distribution
                                });
                            } else {
                                console.warn('No results captured for', combo);
                                allRuns.push({ combo: combo, results: [] });
                            }
                            idx++;
                            runNext();
                        }, 150);   // wait for synchronous compute + any remaining DOM work
                    }, 250);
                }

                runNext();
            });
        }

        // ----------------------------------------------------------------------
        // Workbook construction
        // ----------------------------------------------------------------------
        function buildExportWorkbook(allRuns) {
            var wb = XLSX.utils.book_new();
            var years = TEMPLATE_YEARS;
            var yearHeaders = years.map(function(y) { return String(y); });

            // --- Year-align every run so each column matches the year the charts plot ---
            // The sheet builders below index results/costResults/distribution positionally
            // (run.results[i] for years[i]). Result rows carry an explicit `.year`, so we
            // re-key each run's parallel arrays onto the canonical TEMPLATE_YEARS. When a run
            // is already aligned this is a no-op; when a year is missing it leaves a blank
            // (and warns) instead of silently shifting every later column — guaranteeing the
            // CSV is exact against the figures rather than off-by-one.
            (function alignAllRunsToYears() {
                allRuns.forEach(function(run) {
                    var res  = run.results || [];
                    var cost = run.costResults || [];
                    var dist = run.distribution || [];
                    var resIdxByYear = {}, costIdxByYear = {};
                    res.forEach(function(r, k)  { var y = r && r.year; if (y != null && resIdxByYear[y]  === undefined) resIdxByYear[y]  = k; });
                    cost.forEach(function(c, k) { var y = c && c.year; if (y != null && costIdxByYear[y] === undefined) costIdxByYear[y] = k; });
                    var nRes = [], nCost = [], nDist = [], missing = [];
                    years.forEach(function(y) {
                        var ri = resIdxByYear[y];
                        if (ri === undefined) { nRes.push({}); nDist.push(null); missing.push(y); }
                        else { nRes.push(res[ri] || {}); nDist.push(dist[ri] != null ? dist[ri] : null); }
                        // Cost rows preferentially matched by their own .year; else fall back
                        // to the same positional row as results (cost-side is computed in lock-
                        // step with the main loop), else null when cost-side wasn't run.
                        var ci = (costIdxByYear[y] !== undefined) ? costIdxByYear[y] : ri;
                        nCost.push((ci !== undefined && cost[ci]) ? cost[ci] : null);
                    });
                    if (missing.length && res.length) {
                        console.warn('Export: ' + run.combo.presetLabel + ' × ' + run.combo.regionLabel +
                                     ' is missing result rows for years ' + missing.join(', ') + ' (left blank).');
                    }
                    run.results = nRes;
                    run.costResults = nCost;
                    run.distribution = nDist;
                });
            })();
            function headerRow() { return ['Preset','Region','Variable','Description'].concat(yearHeaders); }
            // Helper: pick a value from result row `r`, trying a series of keys/paths
            function pick(obj, keys) {
                if (!obj) return null;
                for (var i = 0; i < keys.length; i++) {
                    var k = keys[i];
                    if (Array.isArray(k)) {
                        var v = obj;
                        for (var j = 0; j < k.length && v != null; j++) v = v[k[j]];
                        if (v != null) return v;
                    } else {
                        if (obj[k] != null) return obj[k];
                    }
                }
                return null;
            }
            // Treaty distribution of cap-and-trade dollars. The cost side runs
            // ONCE on world stocks (run.costResults IS the world run in every
            // region row), so the treaty-distributed quantities — permit
            // revenue and its AI/robot components — are written into region
            // rows as the region's PERMIT_REVENUE_SPLIT share of the world
            // value (US 35% / China 20% / RoW 45% / World 100%), the same
            // split regionPermitFeedForYear uses for the citizen-dividend
            // pools and foreign aid. Region rows sum to the World row. All
            // OTHER cost-side rows (prices, surplus, conventional taxes,
            // investment flows) remain world totals replicated into each
            // region row — the model defines no regional split for them.
            function treatyShare(run) {
                var s = PERMIT_REVENUE_SPLIT[run.combo.region];
                return s != null ? s : 1.0;
            }

            // --- README sheet ---
            var readmeRows = [
                ['AI Scenario Economics Explorer \u2014 Full Outputs Export'],
                ['Generated', new Date().toISOString()],
                ['App', 'https://scenario-growth-model.vercel.app/'],
                [],
                ['This workbook contains all major inputs and outputs from the model, run across'],
                ['both presets (Plan A Scenario, Default World) and all four regions (US, China, RoW, World).'],
                [],
                ['Sheet layout:'],
                ['  README             \u2014 this sheet'],
                ['  AI Input           \u2014 exogenous AI quantities, efficiencies, frontiers'],
                ['  Robot Input        \u2014 exogenous robot quantities, efficiencies, frontiers'],
                ['  Main Model         \u2014 growth-model outputs (Y, K, H, wages, rentals, shares, etc.)'],
                ['  Cost Model         \u2014 cost-side outputs (MC, prices, surplus, permits, tax revenue)'],
                ['  Cost Inputs        \u2014 cost-side parameters (Wright b, Jones r_base/\u03BB/\u03C6, markups, taxes)'],
                ['  Scenario Exploration \u2014 land rents, income distribution, goods/services, citizen dividends'],
                [],
                ['Row structure in each data sheet:'],
                ['  Preset | Region | Variable | Description | 2025 | 2026 | \u2026 | 2040'],
                [],
                ['Preset codes: Plan A = "AI 2040 Plan A Scenario" with governance/cap-and-trade/R&D titration;'],
                ['              Default World = "AI 2040 Default World" with endogenous reinvestment and no caps.'],
                [],
                ['Region codes: US / China / RoW (rest-of-world) / World (sum of US+China+RoW for flows;'],
                ['              Y-weighted averages for shares and prices \u2014 note the regional decomposition'],
                ['              is not internally consistent across regions since the sub-simulations don\'t trade).'],
            ];
            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(readmeRows), 'README');

            // --- Combo sheet (curated headline view) ---
            // A single clean sheet with the most important inputs and outputs, ordered by
            // importance, with visible section separators. Shows both presets for each region,
            // one row per variable. This is the sheet you'd want if you only read one.
            var comboRows = [];
            var yearRow = ['Section','Preset','Region','Variable','Description'].concat(yearHeaders);
            comboRows.push(yearRow);

            // Helper: a section divider row
            function comboSection(title) {
                comboRows.push(['', '', '', '', '']);           // blank spacer
                var blanks = years.map(function() { return ''; });
                comboRows.push(['— ' + title + ' —'].concat(['','','',''], blanks));
            }

            // Helper: emit a row for every (preset, region) combo, using the same getter on results or costResults
            function comboRow(section, label, desc, getter) {
                allRuns.forEach(function(run) {
                    var row = [section, run.combo.presetLabel, run.combo.regionLabel, label, desc];
                    for (var i = 0; i < years.length; i++) {
                        var rr = run.results[i] || {};
                        var cr = run.costResults ? run.costResults[i] : null;
                        row.push(fmtCell(getter(rr, cr, run, i)));
                    }
                    comboRows.push(row);
                });
            }
            // Emit ONE row per preset for inputs/values that don't vary by region.
            // Uses the World run (which carries the un-shared global schedule), and
            // labels the region column "(global)" so it's visually distinct.
            function comboGlobalRow(section, label, desc, getter) {
                allRuns.forEach(function(run) {
                    if (run.combo.regionLabel !== 'World') return;
                    var row = [section, run.combo.presetLabel, '(global)', label, desc];
                    for (var i = 0; i < years.length; i++) {
                        var rr = run.results[i] || {};
                        var cr = run.costResults ? run.costResults[i] : null;
                        row.push(fmtCell(getter(rr, cr, run, i)));
                    }
                    comboRows.push(row);
                });
            }

            // =====================================================================
            //  1. Exogenous AI & Robot input schedule (top-line scenario numbers)
            // =====================================================================
            comboSection('AI / Robot INPUTS');
            // Global inputs (same schedule across all regions) — emit once per preset
            comboGlobalRow('Inputs', 'Total Compute (H100e)', 'Global H100e chip stock schedule',
                function(r, cr) { return pick(cr, ['H100e']) != null ? cr.H100e : (r && r.total_compute_h100e); });
            comboGlobalRow('Inputs', 'Public deployment % of compute', 'Fraction of H100e used for public deployment (rest is training)',
                function(r) { return r && r.inference_pct; });
            comboGlobalRow('Inputs', 'AI Copies per H100e', 'Software efficiency (copies per chip)',
                function(r) { return r && r.h100e_per_ai_copy > 0 ? 1 / r.h100e_per_ai_copy : null; });
            comboGlobalRow('Inputs', 'Human-equivs per AI copy', 'HEs one AI copy replaces on auto tasks',
                function(r) { return r && r.equivs_per_ai; });
            comboGlobalRow('Inputs', 'Cognitive auto frontier f_c', 'Fraction of 2024 non-automated cog tasks AI can perform',
                function(r) { return r && r.bar_auto_c; });
            comboGlobalRow('Inputs', 'Human-equivs per robot', 'HEs one robot replaces on auto tasks',
                function(r) { return r && r.equivs_per_robot; });
            comboGlobalRow('Inputs', 'Physical auto frontier f_p', 'Fraction of 2024 non-automated phys tasks robots can perform',
                function(r) { return r && r.bar_auto_p; });
            // Regional inputs (after applying region-share)
            comboRow('Inputs', 'AI Copies',                   'Region-share of AI copies',
                function(r) { return (r && r.equivs_per_ai > 0 && r.AI_cog != null) ? r.AI_cog / r.equivs_per_ai : null; });
            comboRow('Inputs', 'AI labor A_eff (HE)',         'Effective AI labor (HEs) in this region',
                function(r) { return r && r.AI_cog; });
            comboRow('Inputs', 'Robot count',                'Region-share of robot units',
                function(r) { return (r && r.equivs_per_robot > 0 && r.R_phys != null) ? r.R_phys / r.equivs_per_robot : null; });
            comboRow('Inputs', 'Robot labor R_p (HE)',        'Effective robot labor (HEs) in this region',
                function(r) { return r && r.R_phys; });

            // =====================================================================
            //  2. Main macro outputs
            // =====================================================================
            comboSection('MACRO OUTPUTS');
            comboRow('Macro', 'Output Y ($, real)',           'Real GDP from production function',
                function(r) { return pick(r, ['Y_predicted','Y']); });
            comboRow('Macro', 'Capital K ($)',                 'Capital stock (2025 $)',
                function(r) { return r && r.K; });
            comboRow('Macro', 'Human labor H (workers)',       'Labor force = WAP × LFP',
                function(r) { return pick(r, ['H','H_data','H_cog']); });
            comboRow('Macro', 'Working-age population',         'Exogenous WAP per region',
                function(r) { return r && r.WorkingAgePop; });
            comboRow('Macro', 'LFP',                           'Labor-force participation rate',
                function(r) { return r && r.participation_rate; });
            comboRow('Macro', 's(r) savings rate',             'Endogenous Boskin savings rate',
                function(r) { return r && r.savings_rate_eff; });
            comboRow('Macro', 'r interest rate',               'Marginal product of capital',
                function(r) { return r && r.r; });
            comboRow('Macro', 'A (TFP, calibrated)',            'Total factor productivity (calibrated once at 2025, held constant)',
                function(r) { return pick(r, ['A_tfp','A']); });

            // =====================================================================
            //  2b. Labor allocation (humans on cog/phys, effective labor aggregates)
            // =====================================================================
            comboSection('LABOR ALLOCATION & EFFECTIVE LABOR');
            comboRow('Labor', 'Humans on cognitive (Hc)',       'Humans allocated to cognitive labor nest',
                function(r) { return pick(r, ['Hc','H_cog_allocated']); });
            comboRow('Labor', 'Humans on physical (Hp)',         'Humans allocated to physical labor nest',
                function(r) { return pick(r, ['Hp','H_phys_allocated']); });
            comboRow('Labor', 'L_cog (effective cog labor)',     'CES_task(humans + AI on auto, humans on non-auto)',
                function(r) { return r && r.L_cog; });
            comboRow('Labor', 'L_phys (effective phys labor)',   'CES_task(humans + robots on auto, humans on non-auto)',
                function(r) { return r && r.L_phys; });
            comboRow('Labor', 'L_eff (effective labor)',         'CES(L_cog, L_phys; θ, σ_L) — feeds the top-level production function',
                function(r) { return r && r.L_eff; });

            // =====================================================================
            //  3. Wages & factor rentals
            // =====================================================================
            comboSection('WAGES & FACTOR PRICES');
            comboRow('Wages', 'w_c human cog wage',            'MP of humans on non-auto cog tasks',
                function(r) { return r && r.wc; });
            comboRow('Wages', 'w_p human phys wage',           'MP of humans on non-auto phys tasks',
                function(r) { return r && r.wp; });
            comboRow('Wages', 'q_c AI rental',                 'MP of one AI HE per year',
                function(r) { return r && r.qc; });
            comboRow('Wages', 'q_r robot rental',              'MP of one robot HE per year',
                function(r) { return r && r.qr; });

            // =====================================================================
            //  4. Automation allocation + income shares
            // =====================================================================
            comboSection('AUTOMATION & INCOME SHARES');
            comboRow('Shares', 'μ_h_c cog auto share (eq)',    'Fraction of 2024 non-automated cog tasks STILL done by humans (1 − automated fraction)',
                function(r) { return r && r.mu_h_c; });
            comboRow('Shares', 'μ_h_p phys auto share (eq)',   'Fraction of 2024 non-automated phys tasks STILL done by humans (1 − automated fraction)',
                function(r) { return r && r.mu_h_p; });
            comboRow('Shares', 'Capital income share',          'rK / Y',
                function(r) { return r && r.capital_share; });
            comboRow('Shares', 'AI income share',               'AI rentals / Y',
                function(r) { return r && r.ai_share; });
            comboRow('Shares', 'Robot income share',            'Robot rentals / Y',
                function(r) { return r && r.robot_share; });
            comboRow('Shares', 'Human cog income share',        'Human cog wages / Y',
                function(r) { return r && r.human_cog_share; });
            comboRow('Shares', 'Human phys income share',       'Human phys wages / Y',
                function(r) { return r && r.human_phys_share; });

            // =====================================================================
            //  5. AI / Robot marginal costs (the most-watched cost-model numbers)
            // =====================================================================
            comboSection('AI & ROBOT MARGINAL COSTS');
            comboRow('MC', 'MC_AI ($ / chip / year)',           'Annual production cost per chip',
                function(r, cr) { return pick(cr, [['mc_ai','mc_total']]); });
            comboRow('MC', 'MC_AI lifetime ($ / chip)',         'Lifetime production cost per chip',
                function(r, cr) { return pick(cr, [['mc_ai','mc_total_life']]); });
            comboRow('MC', 'MC_robot ($ / unit / year)',        'Annual production cost per robot',
                function(r, cr) { return pick(cr, [['mc_robot','mc_total']]); });
            comboRow('MC', 'MC_robot lifetime ($ / unit)',      'Lifetime production cost per robot',
                function(r, cr) { return pick(cr, [['mc_robot','mc_total_life']]); });
            comboRow('MC', 'Wright index AI',                    '≤ 1; manufacturing-learning multiplier',
                function(r, cr) { return pick(cr, [['mc_ai','wright_idx'],'wright_idx_ai']); });
            comboRow('MC', 'Wright index robot',                 '≤ 1; manufacturing-learning multiplier',
                function(r, cr) { return pick(cr, [['mc_robot','wright_idx'],'wright_idx_robot']); });
            comboRow('MC', 'Jones (design) index AI',            '≤ 1; design-improvement multiplier',
                function(r, cr) { return pick(cr, [['mc_ai','design_idx'],'design_idx_ai']); });
            comboRow('MC', 'Jones (design) index robot',         '≤ 1; design-improvement multiplier',
                function(r, cr) { return pick(cr, [['mc_robot','design_idx'],'design_idx_robot']); });
            comboRow('MC', 'P_AI ($ / chip / year)',             'AI consumer price = MC × markups',
                function(r, cr) { return pick(cr, [['prices_ai','consumer_price']]); });
            comboRow('MC', 'P_robot ($ / unit / year)',          'Robot consumer price',
                function(r, cr) { return pick(cr, [['prices_robot','consumer_price']]); });
            comboRow('MC', 'P_AI lifetime ($ / chip)',            'AI lifetime consumer price (per-chip × lifetime)',
                function(r, cr) { return pick(cr, [['prices_ai','consumer_price_life']]); });
            comboRow('MC', 'P_robot lifetime ($ / unit)',         'Robot lifetime consumer price',
                function(r, cr) { return pick(cr, [['prices_robot','consumer_price_life']]); });
            comboRow('MC', 'AI markup (manufacturing)',           'Price / MC markup for AI manufacturing layer',
                function(r, cr) { return pick(cr, [['markups_ai',0]]); });
            comboRow('MC', 'AI markup (design)',                  'Price / MC markup for AI design layer',
                function(r, cr) { return pick(cr, [['markups_ai',1]]); });
            comboRow('MC', 'Robot markup (manufacturing)',        'Price / MC markup for robot manufacturing layer',
                function(r, cr) { return pick(cr, [['markups_robot',0]]); });
            comboRow('MC', 'Robot markup (design)',               'Price / MC markup for robot design layer',
                function(r, cr) { return pick(cr, [['markups_robot',1]]); });
            comboRow('MC', 'Permit price AI ($ / chip)',          'Cap-and-trade permit price per H100e (0 if cap-trade off)',
                function(r, cr) { return pick(cr, [['surplusTax','permit_price_ai']]); });
            comboRow('MC', 'Permit price robot ($ / unit)',       'Cap-and-trade permit price per robot',
                function(r, cr) { return pick(cr, [['surplusTax','permit_price_robot']]); });
            comboRow('MC', 'Cumulative Q_AI (chips)',             'Total H100e ever produced (Wright denom)',
                function(r, cr) { return cr && cr.cumQ_ai; });
            comboRow('MC', 'Cumulative Q_robot (units)',          'Total robots ever produced (Wright denom)',
                function(r, cr) { return cr && cr.cumQ_robot; });

            // =====================================================================
            //  6. R&D titration (key Plan A governance knob)
            // =====================================================================
            comboSection('R&D TITRATION');
            comboGlobalRow('R&D', 'R&D allocation AI (% L_eff)',       'Fraction of effective labor doing AI hardware R&D',
                function(r, cr, run, i) { return (run.rdAlloc && run.rdAlloc.ai) ? run.rdAlloc.ai[i] : (r && r.rd_alloc_ai != null ? r.rd_alloc_ai * 100 : null); });
            comboGlobalRow('R&D', 'R&D allocation robot (% L_eff)',    'Fraction of effective labor doing robot design R&D',
                function(r, cr, run, i) { return (run.rdAlloc && run.rdAlloc.robot) ? run.rdAlloc.robot[i] : (r && r.rd_alloc_robot != null ? r.rd_alloc_robot * 100 : null); });

            // =====================================================================
            //  6b. Investment & production flows (annual)
            //      "How much does it cost to add new chips/robots each year, and what
            //       fraction of GDP is going into AI/robot investment?"
            // =====================================================================
            comboSection('INVESTMENT & PRODUCTION FLOWS (ANNUAL)');
            comboRow('Invest', 'New AI chips this year (H100e/yr)',      'Net new chips deployed (after depreciation)',
                function(r, cr) { return cr && cr.new_H100e_annual; });
            comboRow('Invest', 'New robots this year (units/yr)',         'Net new robots deployed (after depreciation)',
                function(r, cr) { return cr && cr.new_Robot_annual; });
            comboRow('Invest', 'AI investment $ (production cost)',       'New chips × lifetime production MC',
                function(r, cr) { return cr && cr.invest_ai_production; });
            comboRow('Invest', 'AI investment $ (market price)',          'New chips × lifetime market price (MC × markups)',
                function(r, cr) { return cr && cr.invest_ai_market; });
            comboRow('Invest', 'AI investment $ (cap-trade permits)',     'New chips × lifetime permit price (region rows = treaty share of world: US 35% / China 20% / RoW 45%)',
                function(r, cr, run) { return (cr && cr.invest_ai_permits != null) ? cr.invest_ai_permits * treatyShare(run) : null; });
            comboRow('Invest', 'Robot investment $ (production cost)',    'New robots × lifetime production MC',
                function(r, cr) { return cr && cr.invest_robot_production; });
            comboRow('Invest', 'Robot investment $ (market price)',       'New robots × lifetime market price',
                function(r, cr) { return cr && cr.invest_robot_market; });
            comboRow('Invest', 'Robot investment $ (cap-trade permits)',  'New robots × lifetime permit price (region rows = treaty share of world: US 35% / China 20% / RoW 45%)',
                function(r, cr, run) { return (cr && cr.invest_robot_permits != null) ? cr.invest_robot_permits * treatyShare(run) : null; });
            comboRow('Invest', 'Total AI+Robot investment $',             'Sum of production cost + permits across both',
                function(r, cr) { return cr && cr.invest_total_aibot; });
            comboRow('Invest', 'AI+Robot investment % of GDP',            'invest_total_aibot / Y',
                function(r, cr) {
                    var Y = r && (r.Y_predicted || r.Y);
                    return (cr && cr.invest_total_aibot != null && Y > 0) ? (cr.invest_total_aibot / Y) * 100 : null;
                });

            // =====================================================================
            //  6c. Output decomposition (decomp6 — annual flows summing to Y)
            //      Y = Chain MC + Chain Markup + AI/Robot Surplus + Rest Costs
            //          + Rest Markup + Gov  (when cap-trade off — sum ≤ Y)
            // =====================================================================
            comboSection('OUTPUT DECOMPOSITION (ANNUAL FLOWS)');
            comboRow('Decomp', 'AI/Robot production cost (MC)',  'Annual MC × deployed stock',
                function(r, cr) { return pick(cr, [['decomp6','chain_mc']]); });
            comboRow('Decomp', 'AI/Robot markup',                 'Annual (P − MC) × deployed stock',
                function(r, cr) { return pick(cr, [['decomp6','chain_markup']]); });
            comboRow('Decomp', 'AI/Robot buyer surplus',          'Annual (V − P) × deployed stock',
                function(r, cr) { return pick(cr, [['decomp6','ai_robot_surplus']]); });
            comboRow('Decomp', 'Human productive economy cost',   'Labor cost in human productive economy',
                function(r, cr) { return pick(cr, [['decomp6','rest_costs']]); });
            comboRow('Decomp', 'Human economy markup',            'Markup above MC in human productive economy',
                function(r, cr) { return pick(cr, [['decomp6','rest_markup']]); });
            comboRow('Decomp', 'Government slice',                'Total tax + cap-trade revenue (lifetime-priced)',
                function(r, cr) { return pick(cr, [['decomp6','gov']]); });

            // =====================================================================
            //  6cc. Energy model (top-down GDP-anchored total + bottom-up AI/robot,
            //       Other = residual). Stashed on each result row by EnergyHelpers.
            // =====================================================================
            comboSection('ENERGY MODEL');
            comboRow('Energy', 'Total primary energy (TW)',     'GDP-anchored: E = E_2025 × (Y/Y_2025)^ε',
                function(r) { return r && r.energy_total_TW; });
            comboRow('Energy', 'AI compute energy (TW)',         'Bottom-up: H100e stock × W_avg per chip',
                function(r) { return r && r.energy_ai_TW; });
            comboRow('Energy', 'Robot energy (TW)',               'Bottom-up: robot stock × W_avg per HE-robot',
                function(r) { return r && r.energy_robot_TW; });
            comboRow('Energy', 'Other energy — residual (TW)',   'Total − AI − Robot (everything else: industry, transport, buildings…)',
                function(r) { return r && r.energy_other_TW; });
            comboRow('Energy', 'W per H100e (stock-avg)',        'Vintage-averaged power draw per chip',
                function(r) { return r && r.energy_W_per_h100e_avg; });
            comboRow('Energy', 'W per HE-robot (stock-avg)',     'Vintage-averaged power draw per human-equivalent robot',
                function(r) { return r && r.energy_W_per_robot_avg; });

            // =====================================================================
            //  6d. Endogenous-mode diagnostics (only meaningful when endog mode on)
            //      ROI per factor + investment share + accumulated stocks
            // =====================================================================
            comboSection('ENDOGENOUS-MODE DIAGNOSTICS');
            comboRow('Endog', 'AI stock (HE) — endogenous',         'Accumulated AI HE from investment ROI loop',
                function(r) { return r && r._endog_AI_stock; });
            comboRow('Endog', 'Robot stock (HE) — endogenous',      'Accumulated robot HE from investment ROI loop',
                function(r) { return r && r._endog_Robot_stock; });
            comboRow('Endog', 'Capital share φ_K',                  'Fraction of savings pool → capital',
                function(r) { return r && r._endog_K_share; });
            comboRow('Endog', 'AI investment share φ_AI',           'Fraction of savings pool → AI',
                function(r) { return r && r._endog_ai_share; });
            comboRow('Endog', 'Robot investment share φ_robot',     'Fraction of savings pool → robots',
                function(r) { return r && r._endog_robot_share; });
            comboRow('Endog', 'Reinvest cap (avg auto frontier)',   '(f_c + f_p)/2 — max φ_AI+φ_robot',
                function(r) { return r && r._endog_reinvest_cap; });
            comboRow('Endog', 'ROI capital (= r)',                   'Annual marginal product of $1 of K',
                function(r) { return r && r._endog_roi_K; });
            comboRow('Endog', 'ROI AI',                              'q_c / MC_per_AI_HE',
                function(r) { return r && r._endog_roi_ai; });
            comboRow('Endog', 'ROI robot',                           'q_r / MC_per_robot_HE',
                function(r) { return r && r._endog_roi_robot; });
            comboRow('Endog', 'AI investment $ (endog)',             'φ_AI × s × Y',
                function(r) { return r && r._endog_invest_ai; });
            comboRow('Endog', 'Robot investment $ (endog)',          'φ_robot × s × Y',
                function(r) { return r && r._endog_invest_robot; });
            comboRow('Endog', 'Capital investment $ (endog)',        'φ_K × s × Y',
                function(r) { return r && r._endog_invest_K; });
            comboRow('Endog', 'Total investable savings (endog)',    's(r) × Y net of R&D cost',
                function(r) { return r && r._endog_total_invest; });

            // =====================================================================
            //  7. Surplus, tax revenue, citizen dividends
            // =====================================================================
            comboSection('SURPLUS, TAX REVENUE, CITIZEN DIVIDENDS');
            comboRow('Gov', 'Producer surplus total',            'Total markup above MC (AI + robot + rest)',
                function(r, cr) { return cr && cr.total_PS; });
            comboRow('Gov', 'Producer surplus after tax',        'PS net of conventional producer-surplus tax',
                function(r, cr) { return cr && cr.total_PS_after_tax; });
            comboRow('Gov', 'Buyer surplus (gross)',             'Pure (value − price) × quantity',
                function(r, cr) { return cr && cr.pure_CS; });
            comboRow('Gov', 'Buyer surplus (net of tax)',        'Surplus retained by deployers',
                function(r, cr) { return cr && cr.total_CS; });
            comboRow('Gov', 'Permit revenue (cap & trade)',      'Government revenue from cap-and-trade (region rows = treaty share of world: US 35% / China 20% / RoW 45%)',
                function(r, cr, run) { var v = pick(cr, [['surplusTax','cap_trade_revenue']]); return v != null ? v * treatyShare(run) : null; });
            comboRow('Gov', 'Labor-tax revenue',                  'World labor-tax revenue (replicated into region rows)',
                function(r, cr) { return pick(cr, [['surplusTax','labor_tax']]); });
            comboRow('Gov', 'Corporate tax',                      'World corporate-tax revenue (replicated into region rows)',
                function(r, cr) { return pick(cr, [['surplusTax','conventional_ps_tax']]); });
            comboRow('Gov', 'Sales tax',                          'World sales-tax revenue (replicated into region rows)',
                function(r, cr) { return pick(cr, [['surplusTax','gst_revenue']]); });
            comboRow('Gov', 'Total government revenue',           'Sum of all tax & permit revenue (world total, replicated into region rows)',
                function(r, cr) { return pick(cr, [['surplusTax','total_revenue']]); });
            comboRow('Gov', 'Citizen dividend per adult',         'Region dividend pool / adult (16+) population that year',
                function(r) { return r && r.ubi_per_person; });

            // =====================================================================
            //  8. Ownership / distribution (bird's-eye)
            // =====================================================================
            comboSection('OWNERSHIP & INEQUALITY');
            comboRow('Dist', 'Income at p50 (median, $/yr)',      'Per-person total income at the median',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[49] ? d.households[49].total : null;
                });
            comboRow('Dist', 'Income at p99 ($/yr)',               'Per-person total income at p99',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[98] ? d.households[98].total : null;
                });
            comboRow('Dist', 'Income at p99.9 ($/yr)',             'Per-person total income at p99.9',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[108] ? d.households[108].total : null;
                });
            comboRow('Dist', 'Income at p1 ($/yr)',                 'Per-person total income at p1 (bottom 1%)',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[0] ? d.households[0].total : null;
                });
            comboRow('Dist', 'Income at p25 ($/yr)',                'Per-person total income at p25',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[24] ? d.households[24].total : null;
                });
            comboRow('Dist', 'Income at p90 ($/yr)',                'Per-person total income at p90',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[89] ? d.households[89].total : null;
                });
            comboRow('Dist', 'Net worth at p50 ($)',                 'Accumulated wealth per person at the median',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[49] ? d.households[49].networth : null;
                });
            comboRow('Dist', 'Net worth at p99 ($)',                 'Accumulated wealth per person at p99',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[98] ? d.households[98].networth : null;
                });
            comboRow('Dist', 'Net worth at p99.9 ($)',               'Accumulated wealth per person at p99.9',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.households && d.households[108] ? d.households[108].networth : null;
                });
            comboRow('Dist', 'Gini (income)',                       '0 = perfectly equal; 1 = perfectly unequal',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.gini_income;
                });
            comboRow('Dist', 'Gini (wealth)',                       '',
                function(r, cr, run, i) {
                    var d = run.distribution && run.distribution[i];
                    return d && d.gini_wealth;
                });

            // =====================================================================
            //  9. Land (regional consumer-side rent + supply + share)
            //     Per-category breakdown (urban / rural / agricultural / commercial)
            //     plus aggregate rent, expenditure share, expenditure E_t
            // =====================================================================
            comboSection('LAND (CONSUMER-SIDE)');
            ['urban','rural','agricultural','commercial'].forEach(function(cat) {
                comboRow('Land', 'Land rent ' + cat + ' ($/ha)',         'Rental rate per hectare for ' + cat + ' land',
                    function(r) { return r && r.v && r.v[cat]; });
                comboRow('Land', 'Land use ' + cat + ' (ha)',            'Acreage of ' + cat + ' land',
                    function(r) { return r && r.M && r.M[cat]; });
                comboRow('Land', 'Total rent ' + cat + ' ($)',           'rent × acreage = total spending on ' + cat + ' land',
                    function(r) { return r && r.R && r.R[cat]; });
            });
            comboRow('Land', 'Land rent total ($)',                  'Sum of rent across all categories',
                function(r) { return r && r.R_total; });
            comboRow('Land', 'Land expenditure share',                'Land rent / consumer expenditure',
                function(r) { return r && r.land_exp_share; });
            comboRow('Land', 'Consumer expenditure E_t ($)',          'Total consumer spending = (1 − s(r)) × Y',
                function(r) { return r && r.E_t; });
            comboRow('Land', 'Non-land consumption ($)',              'E_t − total land rent',
                function(r) { return r && r.C_nonland; });

            // =====================================================================
            // 10. Goods vs. Services decomposition (within-year relative prices,
            //     consumer expenditure shares from CES demand at η = 0.5)
            // =====================================================================
            comboSection('GOODS vs. SERVICES');
            comboRow('G/S', 'P_services (relative)',                 'Services price (within-year, CES aggregate normalised to 1)',
                function(r) { return r && r.P_S; });
            comboRow('G/S', 'P_goods (relative)',                    'Goods price (within-year, CES aggregate = 1)',
                function(r) { return r && r.P_G; });
            comboRow('G/S', 'P_services / P_goods',                  'Relative services-to-goods price ratio',
                function(r) { return r && r.price_ratio; });
            comboRow('G/S', 'Services expenditure share',            'Nominal services spending / Y',
                function(r) { return r && r.service_share; });
            comboRow('G/S', 'Goods expenditure share',               '1 − services share',
                function(r) { return r && r.service_share != null ? (1 - r.service_share) : null; });
            comboRow('G/S', 'Services real quantity',                'Real services consumed (CES demand)',
                function(r) { return r && r.S_output; });
            comboRow('G/S', 'Goods real quantity',                   'Real goods consumed',
                function(r) { return r && r.G_output; });
            comboRow('G/S', 'Services nominal ($)',                  'P_services × S_output',
                function(r) { return r && r.nominal_S; });
            comboRow('G/S', 'Goods nominal ($)',                     'P_goods × G_output',
                function(r) { return r && r.nominal_G; });

            // --- AI labor decomposition (§2.5): copies × speed × efficiency = A_eff (HE) ---
            // APPENDED at the end so every existing row keeps its position (downstream sheets
            // reference econ-model-outputs by row number). The A_eff row in "AI / Robot INPUTS"
            // above is unchanged in position; these three factors multiply to it.
            comboSection('AI LABOR DECOMPOSITION (§2.5)');
            comboRow('AI §2.5', 'AI copies (§2.5)',                  'Serving copies from the §2.5 copies-speed model (region-shared)',
                function(r, cr, run, i) { var s = window._copiesSpeedLabor && window._copiesSpeedLabor.byYear[years[i]]; return (s && r && r.AI_cog != null && s.speedXhuman && s.efficiency) ? r.AI_cog / (s.speedXhuman * s.efficiency) : null; });
            comboGlobalRow('AI §2.5', 'AI speed (× human)',          'Copy speed relative to human token speed (tok/s ÷ 10)',
                function(r, cr, run, i) { var s = window._copiesSpeedLabor && window._copiesSpeedLabor.byYear[years[i]]; return s ? s.speedXhuman : null; });
            comboGlobalRow('AI §2.5', 'Efficiency (HE per 1×-copy)', 'Human-equivalents per 1×-human-speed copy (capability factor)',
                function(r, cr, run, i) { var s = window._copiesSpeedLabor && window._copiesSpeedLabor.byYear[years[i]]; return s ? s.efficiency : null; });
            comboRow('AI §2.5', 'AI labor A_eff (HE) [= product]',   'copies × speed × efficiency (matches the A_eff row in AI / Robot INPUTS)',
                function(r) { return r && r.AI_cog; });

            var comboSheet = aoaToSheet(comboRows);
            // Slightly tighter "Section" column width.
            comboSheet['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 10 }, { wch: 36 }, { wch: 42 }]
                .concat(years.map(function() { return { wch: 12 }; }));
            XLSX.utils.book_append_sheet(wb, comboSheet, 'Combo');


            return wb;
        }

        function aoaToSheet(aoa) {
            var ws = XLSX.utils.aoa_to_sheet(aoa);
            // Freeze header row and first 3 metadata cols
            ws['!freeze'] = { xSplit: 3, ySplit: 1 };
            // Set reasonable column widths
            var widths = [{ wch: 14 }, { wch: 10 }, { wch: 28 }, { wch: 48 }];
            for (var i = 0; i < TEMPLATE_YEARS.length; i++) widths.push({ wch: 12 });
            ws['!cols'] = widths;
            return ws;
        }

        function fmtCell(v) {
            if (v == null || v === undefined || (typeof v === 'number' && !isFinite(v))) return '';
            if (typeof v === 'number') return v;
            if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
            return v;
        }
    })();

    // ========================================
    // PRODUCTION FUNCTION CALCULATOR
    // ========================================
    (function() {
        var btn = document.getElementById('calcRunBtn');
        if (!btn) return;

        btn.addEventListener('click', function() {
            var ai_mult = parseFloat(document.getElementById('calc_ai_mult').value) || 1;
            var robot_mult = parseFloat(document.getElementById('calc_robot_mult').value) || 1;
            var frontier_c = (parseFloat(document.getElementById('calc_ai_frontier').value) || 5) / 100;
            var frontier_p = (parseFloat(document.getElementById('calc_robot_frontier').value) || 2) / 100;
            var sig_c = parseFloat(document.getElementById('calc_sig_c').value) || 0.8;
            var sig_p = parseFloat(document.getElementById('calc_sig_p').value) || 0.8;
            var theta = parseFloat(document.getElementById('calc_theta').value) || 0.68;
            var alpha = parseFloat(document.getElementById('calc_alpha').value) || 0.43;
            var eps = parseFloat(document.getElementById('calc_sig_L').value) || 1.0;
            var sig_Y = parseFloat(document.getElementById('calc_sig_Y').value) || 1.0;

            // Base year values (approximate global 2025)
            var H_total = 3.5e9;  // ~3.5B global workers
            var Hc_base = H_total * 0.55;  // ~55% cognitive globally (lower than US)
            var Hp_base = H_total * 0.45;  // ~45% physical
            var AI_base = 200000;  // ~200K AI HEs globally in 2025
            var Robot_base = 50000; // ~50K robot HEs globally in 2025
            var K_base = 330e12;  // ~$330T global capital stock (K/Y ≈ 3.0)
            var Y_base = 110e12;  // ~$110T global GDP
            var delta_K = 0.053;
            var s_base = 0.19;
            var eta_s = 0.8;
            var r_base_sav = alpha * Y_base / K_base; // ~14%

            // Human workforce multipliers (dropout / growth)
            var hc_mult = parseFloat(document.getElementById('calc_hc_mult').value) || 1;
            var hp_mult = parseFloat(document.getElementById('calc_hp_mult').value) || 1;

            // Scenario values
            var AI_eff = Hc_base * ai_mult;
            var R_p = Hp_base * robot_mult;
            var Hc = Hc_base * hc_mult;
            var Hp = Hp_base * hp_mult;

            // Compute task-based CES for cognitive
            var cog = solveTaskAllocation(Hc, AI_eff, frontier_c, sig_c);
            var phys = solveTaskAllocation(Hp, R_p, frontier_p, sig_p);
            var L_cog = cog.L_total;
            var L_phys = phys.L_total;

            // L_eff = CES(L_cog, L_phys; theta, eps=1.0) = L_cog^theta * L_phys^(1-theta)
            var L_eff = cesTaskAgg(L_cog, L_phys, theta, eps);

            // Base-year: use same task CES with base-year inputs (frontier=5%/2%, tiny AI/robots)
            var cog_base = solveTaskAllocation(Hc_base, AI_base, 0.05, sig_c);
            var phys_base = solveTaskAllocation(Hp_base, Robot_base, 0.02, sig_p);
            var L_eff_base = cesTaskAgg(cog_base.L_total, phys_base.L_total, theta, eps);
            var k_mult = parseFloat(document.getElementById('calc_k_mult').value) || 1;
            var K = K_base * k_mult;

            // Output ratio: how much does output grow from base inputs to scenario inputs?
            // Both computed with same σ values, so the ratio isolates the input scaling effect.
            // Y_mult = F(K_scenario, L_eff_scenario) / F(K_base, L_eff_base)
            // Using normalized CES for K-L aggregation
            var K_norm = K / K_base;
            var L_norm = L_eff / L_eff_base;
            var Q_base_n = cesKL(1, 1, alpha, sig_Y);
            var Q = cesKL(K_norm, L_norm, alpha, sig_Y);
            var Y_mult = Q / Q_base_n;
            var Y = Y_base * Y_mult;

            // Factor prices
            var A_eff = Y / Q;
            var r = A_eff * dCesKL_dx(Q, K_norm, alpha, sig_Y) / K_base;
            var mp_Leff = A_eff * dCesKL_dy(Q, L_norm, alpha, sig_Y) / L_eff_base;

            // Implied savings rate at this r
            var s_eff = Math.min(1.0, Math.max(0.01, s_base * Math.pow((1 + r) / (1 + r_base_sav), eta_s)));

            var dLeff_dLcog = dQdxFirst(L_eff, L_cog, theta, eps);
            var dLeff_dLphys = dQdySecond(L_eff, L_phys, theta, eps);

            var dLcog_dLauto = taskCES_dL_dLauto(L_cog, cog.L_auto, frontier_c, sig_c);
            var dLcog_dLnon = taskCES_dL_dLnon(L_cog, cog.L_non, frontier_c, sig_c);
            var dLphys_dLauto = taskCES_dL_dLauto(L_phys, phys.L_auto, frontier_p, sig_p);
            var dLphys_dLnon = taskCES_dL_dLnon(L_phys, phys.L_non, frontier_p, sig_p);

            var wc = mp_Leff * dLeff_dLcog * Math.max(dLcog_dLauto, dLcog_dLnon); // human cog wage (signal)
            var qc = mp_Leff * dLeff_dLcog * dLcog_dLauto; // AI rental
            var wp = mp_Leff * dLeff_dLphys * Math.max(dLphys_dLauto, dLphys_dLnon);
            var qr = mp_Leff * dLeff_dLphys * dLphys_dLauto;

            // Bucket-level incomes for shares
            var wc_auto = mp_Leff * dLeff_dLcog * dLcog_dLauto;
            var wc_non = mp_Leff * dLeff_dLcog * dLcog_dLnon;
            var wp_auto = mp_Leff * dLeff_dLphys * dLphys_dLauto;
            var wp_non = mp_Leff * dLeff_dLphys * dLphys_dLnon;

            var hc_income = wc_non * cog.h_non + wc_auto * cog.h_auto;
            var hp_income = wp_non * phys.h_non + wp_auto * phys.h_auto;
            var ai_income = qc * AI_eff;
            var robot_income = qr * R_p;
            var cap_income = r * K;
            var total = hc_income + hp_income + ai_income + robot_income + cap_income;

            // Base year wages
            var A_eff_base = Y_base / Q_base_n;
            var mp_Leff_base = A_eff_base * dCesKL_dy(Q_base_n, 1, alpha, sig_Y) / L_eff_base;
            var dLeff_dLcog_base = dQdxFirst(L_eff_base, cog_base.L_total, theta, eps);
            var dLeff_dLphys_base = dQdySecond(L_eff_base, phys_base.L_total, theta, eps);
            var dLcog_dLauto_base = taskCES_dL_dLauto(cog_base.L_total, cog_base.L_auto, 0.05, sig_c);
            var dLcog_dLnon_base = taskCES_dL_dLnon(cog_base.L_total, cog_base.L_non, 0.05, sig_c);
            var wc_base = mp_Leff_base * dLeff_dLcog_base * Math.max(dLcog_dLauto_base, dLcog_dLnon_base);
            var qc_base = mp_Leff_base * dLeff_dLcog_base * dLcog_dLauto_base;
            var dLphys_dLauto_base = taskCES_dL_dLauto(phys_base.L_total, phys_base.L_auto, 0.02, sig_p);
            var dLphys_dLnon_base = taskCES_dL_dLnon(phys_base.L_total, phys_base.L_non, 0.02, sig_p);
            var wp_base = mp_Leff_base * dLeff_dLphys_base * Math.max(dLphys_dLauto_base, dLphys_dLnon_base);
            var qr_base = mp_Leff_base * dLeff_dLphys_base * dLphys_dLauto_base;
            var r_base = A_eff_base * dCesKL_dx(Q_base_n, 1, alpha, sig_Y) / K_base;

            // Display results
            document.getElementById('calcResults').style.display = '';
            var ymFmt = Y_mult >= 100 ? Y_mult.toFixed(0) : Y_mult >= 10 ? Y_mult.toFixed(1) : Y_mult.toFixed(2);
            document.getElementById('calcOutputMult').textContent = 'Output: ' + ymFmt + '\u00d7 baseline';
            document.getElementById('calcOutputAbs').textContent = '$' + (Y >= 1e15 ? (Y/1e15).toFixed(0) + ' quadrillion' : (Y/1e12).toFixed(0) + 'T') + ' | r=' + (r*100).toFixed(0) + '% | s=' + (s_eff*100).toFixed(0) + '% | investment=$' + (s_eff*Y >= 1e15 ? (s_eff*Y/1e15).toFixed(0) + 'Q' : (s_eff*Y/1e12).toFixed(0) + 'T') + '/yr';

            function fmt(v) { return v >= 1e9 ? '$' + (v/1e9).toFixed(1) + 'B' : v >= 1e6 ? '$' + (v/1e6).toFixed(1) + 'M' : v >= 1e3 ? '$' + (v/1e3).toFixed(0) + 'K' : v >= 1 ? '$' + v.toFixed(0) : v >= 0.01 ? '$' + v.toFixed(2) : '$' + v.toExponential(1); }
            function chg(v, base) { if (!base || base === 0) return '-'; var r = v/base; return r >= 1000 ? r.toFixed(0) + '\u00d7' : r >= 100 ? r.toFixed(0) + '\u00d7' : r >= 10 ? r.toFixed(1) + '\u00d7' : r >= 0.01 ? r.toFixed(2) + '\u00d7' : r.toExponential(1) + '\u00d7'; }
            function shr(v) { return (v/total*100).toFixed(1) + '%'; }

            function fillRow(id, wage, wage_base, income) {
                var row = document.getElementById(id);
                row.querySelector('.c-val').textContent = fmt(wage);
                row.querySelector('.c-chg').textContent = chg(wage, wage_base);
                row.querySelector('.c-shr').textContent = shr(income);
            }

            fillRow('calcRowHcog', wc, wc_base, hc_income);
            fillRow('calcRowAI', qc, qc_base, ai_income);
            fillRow('calcRowHphys', wp, wp_base, hp_income);
            fillRow('calcRowRobot', qr, qr_base, robot_income);
            fillRow('calcRowCap', r, r_base, cap_income);

            function fmtM(v) { return v >= 1e12 ? (v/1e12).toFixed(1) + 'T' : v >= 1e9 ? (v/1e9).toFixed(1) + 'B' : v >= 1e6 ? (v/1e6).toFixed(1) + 'M' : v >= 1e3 ? (v/1e3).toFixed(0) + 'K' : v.toFixed(0); }
            document.getElementById('calcDebug').innerHTML =
                '<table style="width:100%; border-collapse:collapse; font-size:11px;">' +
                '<tr style="font-weight:600; border-bottom:1px solid #e5e7eb;"><td style="padding:3px 6px;"></td><td style="padding:3px 6px;">Cognitive</td><td style="padding:3px 6px;">Physical</td></tr>' +
                '<tr><td style="padding:3px 6px; color:#888;">Humans on non-auto tasks</td><td style="padding:3px 6px;">' + fmtM(cog.h_non) + '</td><td style="padding:3px 6px;">' + fmtM(phys.h_non) + '</td></tr>' +
                '<tr><td style="padding:3px 6px; color:#888;">Humans on auto tasks</td><td style="padding:3px 6px;">' + fmtM(cog.h_auto) + '</td><td style="padding:3px 6px;">' + fmtM(phys.h_auto) + '</td></tr>' +
                '<tr><td style="padding:3px 6px; color:#888;">Machines (AI / Robots)</td><td style="padding:3px 6px;">' + fmtM(AI_eff) + '</td><td style="padding:3px 6px;">' + fmtM(R_p) + '</td></tr>' +
                '<tr style="border-top:1px solid #e5e7eb;"><td style="padding:3px 6px; color:#888;">L<sub>auto</sub> (humans + machines)</td><td style="padding:3px 6px;">' + fmtM(cog.L_auto) + '</td><td style="padding:3px 6px;">' + fmtM(phys.L_auto) + '</td></tr>' +
                '<tr><td style="padding:3px 6px; color:#888;">L<sub>non</sub> (humans only)</td><td style="padding:3px 6px;">' + fmtM(cog.L_non) + '</td><td style="padding:3px 6px;">' + fmtM(phys.L_non) + '</td></tr>' +
                '<tr style="font-weight:600; border-top:1px solid #e5e7eb;"><td style="padding:3px 6px;">L<sub>cog</sub> / L<sub>phys</sub> (CES aggregate)</td><td style="padding:3px 6px;">' + fmtM(L_cog) + '</td><td style="padding:3px 6px;">' + fmtM(L_phys) + '</td></tr>' +
                '</table>' +
                '<div style="margin-top:6px;">' +
                '<b>L<sub>eff</sub></b> = ' + fmtM(L_eff) + ' (' + (L_eff/L_eff_base).toFixed(1) + '&times; baseline of ' + fmtM(L_eff_base) + ')' +
                ' &ensp;|&ensp; <b>Human wage premium:</b> cog ' + (wc/Math.max(qc,1e-20)).toFixed(1) + '&times; AI, phys ' + (wp/Math.max(qr,1e-20)).toFixed(1) + '&times; robot' +
                '</div>';
        });
    })();

