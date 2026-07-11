// ============================================================
// Cost-Side Extension — Full MC Model (Spec v3.1)
// ============================================================
// Decomposes Y(t) = Resources + Labor + Capital + Rent + CS + Tax
//
// FRAMING: Parameters are in LIFETIME PRODUCTION COSTS (total cost
// to produce one unit over its service life). Internally divided by
// lifetime (1/δ) to get per-year flows for the GDP accounting identity.
//   AI lifetime  = 1/δ_ai    (default 3 years)
//   Robot lifetime = 1/δ_robot  (default 5 years)
//
// Architecture:
//   Full MC = Resources + VA per layer (Labor + Capital)
//   VA is ENDOGENOUS:
//     Labor declines via automation factors (φ_cog, φ_phys)
//     Capital & resources decline via unified CES cost index
//       Three drivers: E (energy/Swanson), C (AI price), P (robot price)
//       Each component gets [w_e, w_c, w_p] weights, shared σ
//
//   Two layers per chain: Manufacturing → Design
//     C_mfg    = Resources + VA_mfg
//     P_mfg    = C_mfg × μ_mfg
//     C_design = P_mfg + VA_design
//     P_final  = C_design × μ_design
//
//   Datacenter infrastructure and operational electricity are handled
//   by the main model's K and energy accounting, NOT the cost side.
//
//   Rent_l = P_l - C_l  (markup profit at each layer)
//   Markups: exogenous time-varying trajectories per layer
//   No cross-chain link (no AI inference input to robots).
// ============================================================


// S1  DEFAULTS & CALIBRATION
// ============================================================
//
// AI-CHAIN CALIBRATION TARGET: the compute supplement's §2.2 implied-investment
// model, app/figures-code/world-compute/impliedInvestmentModel.ts. Under the
// default Plan A scenario the AI
// chain's all-in price (consumer_price_life, $/H100e) is calibrated to match
// II_ALLIN ($32.9K 2025 → $15.7K 2028 → $80 2040) within a few percent:
//   - production cost: mc_ai_2025 / cumQ_ai_2025 / b_ai_mfg / design_base_rate_ai
//     mirror MC_ANCHOR / Q_CUM_2025 / WRIGHT_B / JONES_CTRL there;
//   - markup on top: the SIMPLE-mode direct μ trajectories (cs_mu_ai_* inputs
//     in index.html — the default markup mode) and the ADVANCED-mode AB
//     trajectories (ai_sigma_within / ai_sigma_across below) are both fitted
//     so the total chain markup follows II_MARKUP (~7-8× → 1.2× by 2040).
// Re-fit those trajectories if impliedInvestmentModel.ts is recalibrated.

var COST_SIDE_DEFAULTS = {

    // ---- Layer structure ----
    // Supply chain order: [Mfg=0, Design=1]
    n_layers: 2,
    n_ai: 2,
    n_robot: 2,
    layer_names: ['Manufacturing', 'Design'],
    ai_layer_names: ['Manufacturing', 'Design'],
    robot_layer_names: ['Manufacturing', 'Design'],

    // ---- TOTAL MC ANCHOR (LIFETIME production cost per unit) ----
    // Single anchor per chain. Three multiplicative indices decline it:
    //   res_idx: resource/energy costs (CES cost index, Swanson)
    //   wright_idx: manufacturing efficiency (Wright's Law on cumulative production)
    //   design_idx: design/architecture efficiency (Jones on cognitive HEs)
    // MC(t) = mc_2025 × res_idx(t) × wright_idx(t) × design_idx(t)
    mc_ai_2025:    5000,    // $5000 lifetime production cost per H100e
    mc_robot_2025: 50000,   // $50K lifetime production cost per robot-HE

    // ---- COST DECLINE: Wright's Law (manufacturing) + Jones (design) ----
    // Manufacturing: MC ∝ cumulative^(-b). Wright's Law learning elasticity.
    // AI chain: CALIBRATED to the compute supplement's §2.2 implied-investment
    // model (app/figures-code/world-compute/impliedInvestmentModel.ts). b_ai_mfg
    // = WRIGHT_B there (0.25 ≈ 16% cost cut per doubling of cumulative output),
    // so under the Plan A scenario the explorer's own production-cost path
    // reproduces the supplement's Wright×Jones $/H100e within a few percent.
    // The exogenous/batch path also books production with the supplement's
    // FORWARD Jan-1 stock-difference convention (see the production-booking
    // note in solveCostSideOneYear), so the timing matches too.
    // Robot mfg is earlier on experience curve (≈ automotive, b ≈ 0.15-0.25).
    b_ai_mfg:    0.25,    // AI chip mfg learning rate = impliedInvestmentModel.ts WRIGHT_B
    b_robot_mfg: 0.20,    // Robot manufacturing learning rate (early experience curve)

    // Design: Full Jones (1995) semi-endogenous idea production function.
    //   rate(t) = r_base × (L_design/L_design_2025)^λ × D(t)^(1-φ)
    //   L_design = L_eff × rd_alloc (fraction of total effective labor in design R&D)
    // λ = stepping-on-toes (duplication among researchers). Higher = less duplication.
    // φ = standing-on-shoulders vs fishing-out. φ<1 means ideas get harder as D shrinks.
    //   Calibration: steady-state g = λ·n/(1-φ).
    //   AI: base rate = impliedInvestmentModel.ts JONES_CTRL (0.10 = Plan A's
    //     CONTROLLED design decline, ~Moore's-law pace under the titrated-R&D
    //     regime — see the §2.2 calibration note on b_ai_mfg above);
    //     λ=0.05 (matches the compute supplement's strong stepping-on-toes), φ=0.9 (moderate fishing-out).
    //   Robot: λ=0.2 (Sequeira & Neves 2020 meta-analysis mean), φ=0.98 (gentle fishing-out: young field).
    design_base_rate_ai:    0.10,   // 10%/yr base AI HW design cost improvement = impliedInvestmentModel.ts JONES_CTRL
    design_base_rate_robot: 0.05,   // 5%/yr base robot design cost improvement
    design_lambda_ai: 0.05,         // Jones λ: stepping-on-toes for chip/compute design — matches compute supplement (100x research force → ~1.3x design-progress rate)
    design_lambda_robot: 0.20,      // Jones λ: stepping-on-toes (same source)
    design_phi_ai: 0.90,            // Jones φ: fishing-out for AI design
    design_phi_robot: 0.933,        // Jones φ: fishing-out for robot design (λ/(1−φ) = 3.0)

    // ---- Cumulative production baselines ----
    cumQ_ai_2025:    20000000,   // 20M H100e cumulative
    cumQ_robot_2025: 10000000,   // 10M robot human-equivalents cumulative

    // ---- Depreciation rates ----
    delta_ai:    0.3333, // 3-year chip life
    delta_robot: 0.20,   // 5-year robot life

    // ---- Marginal production in 2025 (for CumQ initialization) ----
    // Used only by the BACKWARD-booking fallback (endogenous year-by-year path,
    // which has no 2026 stock to difference against at t=0). The exogenous/batch
    // path books 2025 production forward from the 2026 stock instead.
    delta_H100e_2025:  13600000,  // H100e added during 2025 = impliedInvestmentModel.ts II_ADDED_M[2025] (§1.1)
    delta_Robot_2025:  1000000,

    // ---- Keypoint years ----
    rate_keypoints:  [2025, 2028, 2030, 2032, 2035, 2040],
    s_dom_keypoints: [2025, 2028, 2030, 2032, 2035, 2040],

    // ---- Equipment cost decline (CES cost index) ----
    // Economy-wide equipment costs decline via CES(E, C, P) where:
    // E = energy (exogenous Swanson), C = lagged AI price ratio, P = lagged robot price ratio.
    // [Removed: equipment cost decline params (res_swanson, cost_sigma, cap_weights).
    //  The human productive economy now has labor-only costs — no capital cost term.]

    // ---- Atkeson-Burstein parameters ----
    sigma_within: 10.0,   // legacy fallback (single global)

    // σ_within per-layer trajectories [layer][keypoint]
    // [Mfg=0, Design=1]
    // AI trajectories (σ_within + σ_across below): CALIBRATED jointly so the
    // resulting Atkeson-Burstein chain markup × the endogenous scarcity markup
    // reproduces the §2.2 all-in $/H100e path of impliedInvestmentModel.ts
    // (markup ~7-8× through 2029 gliding to ~1.2× by 2040) under the Plan A
    // scenario, within ~±9%/yr. s_dom (TSMC/Nvidia dominance eroding) is kept
    // as the structural narrative; σ_within dips during the 2028-2032 buildout
    // crunch and recovers as hardware commoditizes.
    ai_sigma_within: [
        [6.72, 4.09, 3.21, 4.11, 5.94, 6.76],  // Mfg — calibrated (see note above)
        [3.81, 3.18, 3.66, 3.59, 3.32, 7.89]   // Design — calibrated (see note above)
    ],
    robot_sigma_within: [
        [10, 10, 10, 10, 10, 10],   // Mfg
        [10, 10, 10, 10, 10, 10]    // Design
    ],

    // σ_across per-layer trajectories [layer][keypoint]
    // [Mfg=0, Design=1]
    ai_sigma_across: [
        [0.95, 1.13, 1.23, 1.66, 2.10, 3.03],  // Mfg — calibrated: complementary through the crunch, opens after
        [1.50, 0.85, 0.69, 0.69, 0.81, 1.27]   // Design — calibrated: sub-Leontief mid-ramp, reopens by 2040
    ],
    robot_sigma_across: [
        [8.5,  5.5,  2.0,  1.5,  7.5,  9.5],   // Mfg — competitive then tightens during consolidation, reopens
        [3.75, 2.5,  1.5,  1.5,  7.0,  9.0]    // Design — same pattern, starts lower
    ],

    // s_dom per-layer trajectories [layer][keypoint]
    ai_s_dom: [
        [0.96, 0.96, 0.97, 0.92, 0.55, 0.25],  // Mfg — peaks ~2030 (TSMC/Nvidia dominance), then erodes
        [0.75, 0.73, 0.70, 0.60, 0.35, 0.15]   // Design — starts lower, flatish then drops
    ],
    robot_s_dom: [
        [0.08, 0.09, 0.10, 0.08, 0.05, 0.03],  // Mfg — competitive, no dominant firm
        [0.08, 0.09, 0.10, 0.08, 0.05, 0.03]   // Design — same
    ],

    // ---- Robot chain markup floor (VC-subsidy era) ----
    mu_chain_robot_floor: 1.0,

    // ---- Scarcity markup (convex capacity adjustment costs) ----
    // δ_l: base capacity gap closure rate per year [layer][keypoint]
    scarcity_delta_ai: [
        [0.75, 0.55, 0.30, 0.25, 0.70, 0.85],  // Mfg — very responsive now, bottleneck 2030-32, eases
        [0.85, 0.85, 0.85, 0.85, 0.85, 0.85]   // Design — extremely responsive throughout
    ],
    scarcity_delta_robot: [
        [0.55, 0.40, 0.20, 0.20, 0.65, 0.85],  // Mfg — bottleneck 2030-32, eases a lot
        [0.70, 0.50, 0.25, 0.25, 0.70, 0.85]   // Design — bottleneck 2030-32, eases a lot
    ],
    scarcity_kappa: 4.0,   // convexity: big gaps disproportionately hard to close
    scarcity_psi:   1.1,   // price sensitivity: util^ψ when util > 1

    // ---- Tax & Cap-and-Trade ----
    tau_ps:           0.21,
    tau_gst:          0.02,    // effective sales tax on total output (~$500B/$29T GDP)
    tau_labor:        0.30,    // effective labor income tax (~15% income + 15% payroll)
    cap_trade_active: true,
    cap_trade_start:  2032,
    tax_phaseout_offset: 1,    // years AFTER (cap_trade_start) that conventional taxes phase out.
                                // 0 = same year, 1 = next year, 2 = two years later, etc.
    // η(t) — fraction of the unit's discounted lifetime surplus captured by
    // the permit auction, evaluated at the permit's ISSUE year. Default: flat
    // η = 0.80 across the horizon (both anchors equal). The two anchors stay
    // editable for sensitivity runs; linear between them, clamped outside
    // (permits are zero before cap_trade_start anyway).
    auction_eff_keypoints: [2032, 2040],
    auction_eff_values:    [0.80, 0.80],

    // ---- Economy-wide markup ----
    // Fixed net markup (P/ATC) for human productive economy, calibrated to US corporate
    // profit margins (~8-10% of revenue). The interesting markup dynamics are in
    // the AI/robot supply chains; the rest of the economy is a simple residual.
    mu_econ: 1.08
};


// Permit-price fallback for callers WITHOUT lookahead (the endogenous
// "Default World" loop calls solveCostSideOneYear year-by-year, so the model's
// future surplus path isn't known yet). The forward-looking permit price is
// approximated as
//   permit_price ≈ η × surplus(t) × PERMIT_LIFETIME_SURPLUS_MULT
// i.e. the unit's discounted lifetime surplus is worth ~1.5 current-year
// surpluses, NOT lifetime (3 or 5) of them: each later year's per-unit surplus
// is eroded by the cheaper, more numerous units built that year, and burst-era
// interest rates (~100-200%) discount those years heavily. The batch path
// (runCostSide) replaces this approximation with the exact discounted sum over
// the model's own future path — see applyForwardPermitPricing.
var PERMIT_LIFETIME_SURPLUS_MULT = 1.5;


// S2  PRESETS
// ============================================================

var COST_SIDE_PRESETS = {
    'base-case': {
        // Default values — no overrides needed
    },
    'bottleneck': {
        // Monopolies persist longer, slow σ_across opening, slow equipment learning
        ai_s_dom: [
            [0.96, 0.96, 0.95, 0.92, 0.85, 0.70],  // Mfg near-monopoly persists
            [0.97, 0.96, 0.96, 0.88, 0.70, 0.50]   // Design stays dominant
        ],
        ai_sigma_across: [
            [2.2,  2.2,  2.2,  2.5,  3.5,  5.0],   // Mfg stays bottleneck
            [1.07, 1.07, 1.05, 1.5,  3.0,  5.5]    // Design opens slowly
        ],
        robot_s_dom: [
            [0.55, 0.65, 0.80, 0.88, 0.55, 0.30],  // Higher hump
            [0.55, 0.70, 0.85, 0.90, 0.50, 0.25]   // Deeper consolidation
        ],
        robot_sigma_across: [
            [8.5,  4.0,  1.0,  0.3,  3.5,  7.0],
            [3.75, 1.5,  0.8,  0.3,  3.0,  6.5]
        ]
    },
    'competition': {
        // Fast deconcentration, fast σ_across opening
        ai_s_dom: [
            [0.96, 0.90, 0.80, 0.50, 0.25, 0.10],  // Mfg deconcentrates fast
            [0.97, 0.88, 0.70, 0.30, 0.10, 0.05]   // Design CUDA moat breaks early
        ],
        ai_sigma_across: [
            [2.2,  2.5,  3.5,  5.5,  8.0,  9.0],
            [1.07, 1.5,  3.0,  6.0,  8.5,  9.5]
        ],
        robot_s_dom: [
            [0.55, 0.55, 0.55, 0.45, 0.15, 0.05],  // No hump
            [0.55, 0.50, 0.50, 0.40, 0.12, 0.05]
        ],
        robot_sigma_across: [
            [8.5,  6.0,  3.0,  2.0,  7.5,  9.5],
            [3.75, 3.0,  2.5,  2.0,  7.0,  9.0]
        ]
    },
    'accelerated': {
        // Faster everything: materials decline, deconcentration, learning
        materials_rates: [0.12, 0.18, 0.24, 0.30, 0.38, 0.45],
        ai_s_dom: [
            [0.96, 0.88, 0.70, 0.40, 0.18, 0.08],
            [0.97, 0.82, 0.55, 0.18, 0.05, 0.03]
        ],
        ai_sigma_across: [
            [2.2,  3.0,  4.5,  7.0,  8.5,  9.5],
            [1.07, 2.0,  4.5,  7.5,  9.0,  9.5]
        ],
        robot_s_dom: [
            [0.55, 0.50, 0.50, 0.40, 0.12, 0.05],
            [0.55, 0.45, 0.45, 0.35, 0.10, 0.05]
        ],
        robot_sigma_across: [
            [8.5,  5.5,  2.0,  1.5,  7.5,  9.5],
            [3.75, 2.5,  1.5,  1.5,  7.0,  9.0]
        ]
    }
};


// S3  STATE MANAGEMENT
// ============================================================

function initCostSideState(params) {
    return {
        // Cumulative production (for tracking / diagnostics)
        cumQ_ai:    params.cumQ_ai_2025,
        cumQ_robot: params.cumQ_robot_2025,

        // Previous period stock (for production flow calculation)
        prev_H100e:       0,
        prev_Robot_units: 0,

        // 2025 baselines (set on first call)
        A_ai_2025:    null,
        Q_robot_2025: null,
        Hc_2025:      null,     // human cognitive workers at base year (for Jones design)

        // Jones design cost indices (accumulate year-over-year)
        design_idx_ai:    1.0,
        design_idx_robot: 1.0,

        // Equipment cost index: lagged prices (set after first period)
        P_ai_0:       null,   // 2025 baseline P_final_ai
        P_robot_0:    null,   // 2025 baseline P_final_robot
        prev_P_ai:    null,   // previous period's P_final_ai
        prev_P_robot: null,   // previous period's P_final_robot

        // Economy cost baselines (anchored at economy_value / mu_econ in 2025)
        econ_labor_2025:   null,
        raw_wL_2025:       null,


        // Scarcity: per-layer utilization ratio [Mfg, Design]
        util_ai:    (params.util_ai_2025 || [0.25, 0.50]).slice(),
        util_robot: (params.util_robot_2025 || [0.25, 0.25]).slice(),
        // VA baselines for endogenous δ acceleration (set on first call)
        va_ai_2025:    null,
        va_robot_2025: null,

        // Naive counterfactual: "no cap-and-trade" stock accumulator
        cf_H100e: 0,
        cf_Robot: 0,
        // Forward booking only: last year's CF production, which arrives in
        // THIS year's Jan-1 stock (see the CF stock-update note in
        // solveCostSideOneYear).
        cf_pending_new_H100e: 0,
        cf_pending_new_Robot: 0,
        // Counterfactual cumulative production (for Wright's Law feedback)
        cf_cumQ_ai:    params.cumQ_ai_2025,
        cf_cumQ_robot: params.cumQ_robot_2025,
        // Counterfactual lagged prices (for endogenous CF factor indices)
        cf_prev_P_ai:    null,
        cf_prev_P_robot: null
    };
}


// S4  HELPERS
// ============================================================

// Read the physical chain stocks for a model row: AI chips (H100e) and robots
// (human-equivalent units). Prefers the scenario table's direct total compute,
// falling back to deriving H100e from AI_cog (legacy rows without it).
// Used by solveCostSideOneYear and by runCostSide's forward-booking lookahead
// (to difference year t+1's stocks against year t's).
function readChainStocks(modelRow) {
    var H100e = 0;
    if (modelRow.total_compute_h100e > 0) {
        H100e = modelRow.total_compute_h100e;
    } else if (modelRow.AI_cog > 0 && modelRow.equivs_per_ai > 0) {
        // Legacy fallback: derive from AI_cog and inference %
        var inference_pct = modelRow.inference_pct || 50;
        var ai_copies = modelRow.AI_cog / modelRow.equivs_per_ai;
        var H100e_inference = ai_copies * (modelRow.h100e_per_ai_copy || 1);
        H100e = inference_pct > 0 ? H100e_inference / (inference_pct / 100) : H100e_inference;
    }
    return { H100e: H100e, Q_robot: modelRow.R_phys || 0 };
}

// Linear interpolation between keypoint years
function interpolateKeypoint(year, keypoints, values) {
    if (year <= keypoints[0]) return values[0];
    if (year >= keypoints[keypoints.length - 1]) return values[values.length - 1];
    for (var i = 0; i < keypoints.length - 1; i++) {
        if (year <= keypoints[i + 1]) {
            var frac = (year - keypoints[i]) / (keypoints[i + 1] - keypoints[i]);
            return values[i] + frac * (values[i + 1] - values[i]);
        }
    }
    return values[values.length - 1];
}

// η(t): auction efficiency at the permit's ISSUE year t (the year the unit is
// produced and its permit is auctioned) — see auction_eff_values in
// COST_SIDE_DEFAULTS. Falls back to the legacy scalar auction_efficiency for
// callers that still pass one.
function auctionEfficiencyAt(year, params) {
    var vals = params.auction_eff_values;
    if (vals && vals.length) {
        return interpolateKeypoint(year, params.auction_eff_keypoints || [2032, 2040], vals);
    }
    return params.auction_efficiency != null ? params.auction_efficiency : 0.40;
}


// S5  ENDOGENOUS VA COMPUTATION
// ============================================================

// Wright's Law cost index: MC declines as cumulative production rises
// MC(t) / MC(2025) = (cumQ(t) / cumQ(2025))^(-b)
function wrightLawIndex(cumQ, cumQ_2025, b) {
    if (cumQ_2025 <= 0 || cumQ <= cumQ_2025) return 1.0;
    return Math.pow(cumQ / cumQ_2025, -b);
}

// Equipment cost index: capital equipment cost tracks model's own output prices.
// Capital equipment IS a product built by robots and designed by AI.
// Uses lagged (t-1) prices to break circularity.
// Unified CES cost index: same formula for resources, capital, and economy equipment.
// Three primitive drivers: E (energy), C (cognitive/AI price), P (physical/robot price).
// Apply one year of exogenous decline: val(t+1) = val(t) * (1 - rate(t))
function advanceResource(currentVal, year, keypoints, rates) {
    var rate = interpolateKeypoint(year, keypoints, rates);
    return Math.max(0.01, currentVal * (1.0 - rate));
}


// S6  ATKESON-BURSTEIN MARKUPS
// ============================================================

// epsilon = sigma_within * (1 - s_dom) + sigma_across * s_dom
// mu = epsilon / (epsilon - 1)
function computeABMarkup(s_dom, sigma_w, sigma_a) {
    s_dom = Math.max(0.001, Math.min(0.999, s_dom));
    sigma_a = Math.max(0.01, sigma_a);  // allow σ_across < 1 (sub-Leontief)
    var epsilon = sigma_w * (1.0 - s_dom) + sigma_a * s_dom;
    if (epsilon <= 1.01) epsilon = 1.01;
    return Math.min(100.0, epsilon / (epsilon - 1.0));
}


// S7  MAIN SOLVER (ONE YEAR)
// ============================================================

function solveCostSideOneYear(periodIndex, modelRow, params, state, nextStocks) {
    var t = periodIndex;
    var year = modelRow.year || (2025 + t);
    var Y = modelRow.Y_predicted || modelRow.Y || 0;

    // ---- Read main model quantities ----
    var Q_ai    = modelRow.AI_cog  || 0;   // human-equiv cognitive workers
    var Q_robot = modelRow.R_phys  || 0;   // human-equiv physical workers
    var qc = modelRow.qc || 0;             // MP per AI human-equiv
    var qr = modelRow.qr || 0;             // MP per robot human-equiv

    // ---- Total chip count ----
    var H100e = readChainStocks(modelRow).H100e;

    // ---- Store 2025 baselines for automation factors ----
    // Save previous-year quantities BEFORE overwriting (needed for scarcity growth rates)
    var prev_H100e_saved = state.prev_H100e;
    var prev_Robot_saved = state.prev_Robot_units;

    // ---- New production this period (cumQ tracking, cap-trade permit
    //      pricing, and the invest_* investment lines) ----
    //
    // PRODUCTION-BOOKING CONVENTION: scenario H100e / Q_robot are Jan-1
    // (start-of-year) stocks, and money spent during year t builds the stock
    // existing at Jan-1 of t+1. So when the caller can look ahead — the
    // exogenous/batch path, where runCostSide passes nextStocks — production
    // during year t is booked FORWARD:
    //     new(t) = S(t+1) − S(t)·(1−δ)
    // This matches the compute supplement's §2.2 implied-investment model
    // (impliedInvestmentModel.ts books additions as the Jan-1 stock
    // differences WORLD_M[t+1] − WORLD_M[t]), which is the calibration target
    // for the AI chain's implied investment (consumer_price_life × new_H100e).
    //
    // Without lookahead (nextStocks == null — the endogenous "Default World"
    // loop calls this function year-by-year), booking falls back to the
    // BACKWARD difference new(t) = S(t) − S(t−1)·(1−δ). The endog loop needs
    // no change: it is already forward-in-spirit — investment decided in year
    // t produces year t+1's stock — and its investment chart uses the loop's
    // directly-allocated dollars (_endog_invest_ai in app.js), not this booking.
    var new_H100e = 0, new_Robot = 0;
    var forwardBooking = !!nextStocks;

    if (t === 0) {
        state.A_ai_2025 = Math.max(1, Q_ai);
        state.Q_robot_2025 = Math.max(1, Q_robot);
        state.Hc_2025 = modelRow.Hc || modelRow.H_cog_allocated || 165e6;
        // Store the CES L_cog from growth model for Jones baseline (if available)
        state.L_cog_2025 = modelRow.L_cog || (Q_ai + state.Hc_2025);
        if (forwardBooking) {
            new_H100e = Math.max(0, (nextStocks.H100e || 0) - H100e * (1.0 - params.delta_ai));
            new_Robot = Math.max(0, (nextStocks.Q_robot || 0) - Q_robot * (1.0 - params.delta_robot));
        } else {
            // Backward booking has no t−1 stock to difference against at t=0;
            // use the exogenous 2025 production anchors.
            new_H100e = params.delta_H100e_2025 || 0;
            new_Robot = params.delta_Robot_2025 || 0;
        }
        state.prev_H100e = H100e;
        state.prev_Robot_units = Q_robot;
    }

    // ---- Update cumulative production (for Wright's Law) ----
    // Forward booking defers the cumQ increment until just after this year's
    // Wright index is computed below, so under EITHER convention the year-t
    // Wright index reflects cumulative production through Jan-1 of year t
    // (backward new(t) equals forward new(t−1), so the sums agree). The $/unit
    // cost path is therefore unchanged by the booking convention — only WHEN
    // units (and the dollars attached to them) are booked moves.
    if (t > 0) {
        if (forwardBooking) {
            new_H100e = Math.max(0, (nextStocks.H100e || 0) - H100e * (1.0 - params.delta_ai));
            new_Robot = Math.max(0, (nextStocks.Q_robot || 0) - Q_robot * (1.0 - params.delta_robot));
        } else {
            new_H100e = Math.max(0, H100e - state.prev_H100e * (1.0 - params.delta_ai));
            new_Robot = Math.max(0, Q_robot - state.prev_Robot_units * (1.0 - params.delta_robot));
            state.cumQ_ai    += new_H100e;
            state.cumQ_robot += new_Robot;
        }
        state.prev_H100e       = H100e;
        state.prev_Robot_units = Q_robot;
    }

    // ---- Resources are now computed endogenously below (after VA) ----

    // ---- Compute endogenous VA per layer ----
    // Layer order: [Mfg=0, Design=1]
    var MFG = 0, DESIGN = 1;

    // Lifetimes (years): params are in LIFETIME production costs,
    // but the Y decomposition needs per-year flows, so divide by lifetime.
    var lifetime_ai    = 1.0 / params.delta_ai;    // 3 years
    var lifetime_robot = 1.0 / params.delta_robot;  // 5 years

    // ---- Wright's Law indices for manufacturing ----
    var wright_ai  = wrightLawIndex(state.cumQ_ai,    params.cumQ_ai_2025,    params.b_ai_mfg || 0.25);
    var wright_rob = wrightLawIndex(state.cumQ_robot, params.cumQ_robot_2025, params.b_robot_mfg || 0.20);

    // Forward booking: add year-t production to cumulative now that this
    // year's Wright index is fixed (see the production-booking note above).
    if (forwardBooking) {
        state.cumQ_ai    += new_H100e;
        state.cumQ_robot += new_Robot;
    }

    // ---- Jones design cost indices (update year-over-year) ----
    // Input: L_eff (full CES labor aggregate) × R&D allocation fraction
    // L_eff = CES(L_cog, L_phys, θ, ε) from the growth model — total effective labor.
    // rd_alloc_ai / rd_alloc_robot = fraction of L_eff allocated to chip / robot design R&D.
    // This is an exogenous scenario input (editable per-year in the R&D allocation table).
    var L_eff = modelRow.L_eff || modelRow.L_cog || (Q_ai + (modelRow.Hc || modelRow.H_cog_allocated || 0));
    var rd_alloc_ai    = modelRow.rd_alloc_ai    || 0.00025;  // default 0.025%
    var rd_alloc_robot = modelRow.rd_alloc_robot  || 0.0001;  // default 0.01%

    var L_design_ai    = L_eff * rd_alloc_ai;
    var L_design_robot = L_eff * rd_alloc_robot;

    if (t === 0) {
        state.L_design_ai_2025    = Math.max(1, L_design_ai);
        state.L_design_robot_2025 = Math.max(1, L_design_robot);
    }

    if (t > 0) {
        var ratio_ai    = Math.max(1, L_design_ai    / state.L_design_ai_2025);
        var ratio_robot = Math.max(1, L_design_robot / state.L_design_robot_2025);

        // Full Jones (1995): rate = r_base × (L_design/L_design_2025)^λ × D^(1-φ)
        // λ = stepping-on-toes (more researchers → faster, but with duplication)
        // φ = fishing-out (φ<1 → as D shrinks, progress slows; ideas get harder)
        // D^(1-φ): when φ=0.9 and D=0.5, factor = 0.5^0.1 ≈ 0.93 (mild slowdown)
        //          when φ=0.5 and D=0.5, factor = 0.5^0.5 ≈ 0.71 (strong slowdown)

        var lambda_ai = params.design_lambda_ai != null ? params.design_lambda_ai : 0.05;
        var phi_ai    = params.design_phi_ai    != null ? params.design_phi_ai    : 0.90;
        var fishing_ai = Math.pow(Math.max(1e-12, state.design_idx_ai), 1 - phi_ai);
        var rate_ai = (params.design_base_rate_ai || 0.26) * Math.pow(ratio_ai, lambda_ai) * fishing_ai;
        state.design_idx_ai *= Math.max(0, 1 - Math.min(rate_ai, 0.95));

        var lambda_robot = params.design_lambda_robot != null ? params.design_lambda_robot : 0.20;
        var phi_robot    = params.design_phi_robot    != null ? params.design_phi_robot    : 0.933;
        var fishing_robot = Math.pow(Math.max(1e-12, state.design_idx_robot), 1 - phi_robot);
        var rate_robot = (params.design_base_rate_robot || 0.05) * Math.pow(ratio_robot, lambda_robot) * fishing_robot;
        state.design_idx_robot *= Math.max(0, 1 - Math.min(rate_robot, 0.95));
    }

    // ---- Multiplicative MC: mc = mc_2025 × wright_idx × design_idx ----
    // Two sequential stages: manufacturing efficiency × design/architecture efficiency.
    // Resources (energy, materials) are folded into both — Wright's Law captures
    // process optimization including material efficiency, Jones captures design
    // improvements including compute/energy efficiency.
    var mc_ai_life    = params.mc_ai_2025    * wright_ai * state.design_idx_ai;
    var mc_robot_life = params.mc_robot_2025 * wright_rob * state.design_idx_robot;

    // Annualize (lifetime → per year)
    var mc_ai_annual    = mc_ai_life / lifetime_ai;
    var mc_robot_annual = mc_robot_life / lifetime_robot;

    // For backward compatibility with markup/scarcity code that expects per-layer arrays:
    // Split total MC into two "layers" proportional to 2025 calibration
    // (markups apply per-layer, so we need C[Mfg] and C[Design])
    var ai_mfg_frac = 0.39;    // ~1950/5000 of 2025 cost is mfg
    var ai_des_frac = 1.0 - ai_mfg_frac;
    var robot_mfg_frac = 0.55; // ~27500/50000
    var robot_des_frac = 1.0 - robot_mfg_frac;

    var ai_va     = [mc_ai_annual * ai_mfg_frac, mc_ai_annual * ai_des_frac];
    var ai_labor  = ai_va.slice();
    var ai_capital = [0, 0];
    var ai_cog_labor  = [ai_va[0] * 0.5, ai_va[1] * 0.8];
    var ai_phys_labor = [ai_va[0] * 0.5, ai_va[1] * 0.2];

    var robot_va     = [mc_robot_annual * robot_mfg_frac, mc_robot_annual * robot_des_frac];
    var robot_labor  = robot_va.slice();
    var robot_capital = [0, 0];
    var robot_cog_labor  = [robot_va[0] * 0.3, robot_va[1] * 0.7];
    var robot_phys_labor = [robot_va[0] * 0.7, robot_va[1] * 0.3];

    // Resources are folded into the multiplicative MC — no separate resource cost line
    var ai_res = 0;
    var robot_res = 0;
    state.resources_ai = 0;
    state.resources_robot = 0;

    // ---- Scarcity markup (convex capacity adjustment costs) ----
    // Store VA baselines at t=0 for endogenous δ acceleration
    if (t === 0) {
        state.va_ai_2025 = [ai_va[0], ai_va[1]];
        state.va_robot_2025 = [robot_va[0], robot_va[1]];
    }

    // Demand growth from main model quantities (use SAVED previous-year values)
    // Allow negative g so utilization falls when demand contracts
    var g_ai = (t > 0 && prev_H100e_saved > 0) ? (H100e / prev_H100e_saved - 1) : 0;
    var g_robot = (t > 0 && prev_Robot_saved > 0) ? (Q_robot / prev_Robot_saved - 1) : 0;

    var kappa = params.scarcity_kappa || 4.0;
    var psi = params.scarcity_psi || 1.1;
    var mu_scarcity_ai = [1.0, 1.0];
    var mu_scarcity_robot = [1.0, 1.0];

    // Interpolate δ values for this year (supports both 2×6 array and legacy 2-element format)
    var kpD = params.s_dom_keypoints;
    var delta_ai_interp = [], delta_robot_interp = [];
    for (var dl = 0; dl < 2; dl++) {
        delta_ai_interp.push(
            params.scarcity_delta_ai && params.scarcity_delta_ai[dl] && params.scarcity_delta_ai[dl].length === 6
                ? interpolateKeypoint(year, kpD, params.scarcity_delta_ai[dl])
                : (params.scarcity_delta_ai || [0.40, 0.85])[dl]
        );
        delta_robot_interp.push(
            params.scarcity_delta_robot && params.scarcity_delta_robot[dl] && params.scarcity_delta_robot[dl].length === 6
                ? interpolateKeypoint(year, kpD, params.scarcity_delta_robot[dl])
                : (params.scarcity_delta_robot || [0.55, 0.70])[dl]
        );
    }

    for (var sl = 0; sl < 2; sl++) {
        // AI layers — both use H100e demand growth
        var util_after = state.util_ai[sl] * (1 + g_ai);
        var delta_base = delta_ai_interp[sl];
        // Endogenous δ: rises as VA falls (cheaper to build capacity).
        // Cap va_ratio at 1.0 so rising VA (from scarcity-inflated prices)
        // never suppresses capacity response — only falling VA accelerates it.
        var va_ratio = (state.va_ai_2025 && state.va_ai_2025[sl] > 0)
            ? Math.min(1.0, ai_va[sl] / state.va_ai_2025[sl]) : 1.0;
        var delta_eff = delta_base / Math.max(0.01, va_ratio);
        var gap = Math.max(0, util_after - 1.0);
        var cap_growth = delta_eff * Math.pow(gap, 1.0 / kappa);
        state.util_ai[sl] = Math.max(0.01, util_after / (1 + cap_growth));
        if (state.util_ai[sl] > 1.0) {
            mu_scarcity_ai[sl] = Math.pow(state.util_ai[sl], psi);
        }

        // Robot layers — both use Q_robot demand growth
        var util_after_r = state.util_robot[sl] * (1 + g_robot);
        var delta_base_r = delta_robot_interp[sl];
        var va_ratio_r = (state.va_robot_2025 && state.va_robot_2025[sl] > 0)
            ? Math.min(1.0, robot_va[sl] / state.va_robot_2025[sl]) : 1.0;
        var delta_eff_r = delta_base_r / Math.max(0.01, va_ratio_r);
        var gap_r = Math.max(0, util_after_r - 1.0);
        var cap_growth_r = delta_eff_r * Math.pow(gap_r, 1.0 / kappa);
        state.util_robot[sl] = Math.max(0.01, util_after_r / (1 + cap_growth_r));
        if (state.util_robot[sl] > 1.0) {
            mu_scarcity_robot[sl] = Math.pow(state.util_robot[sl], psi);
        }
    }

    // ---- Compute per-layer markups (Atkeson-Burstein) ----
    var kp = params.s_dom_keypoints;

    var s_dom_ai = [], sigma_across_ai = [], sigma_within_ai = [], mu_ai = [];
    for (var a = 0; a < 2; a++) {
        var sd = interpolateKeypoint(year, kp, params.ai_s_dom[a]);
        var sa = interpolateKeypoint(year, kp, params.ai_sigma_across[a]);
        var sw = params.ai_sigma_within
            ? interpolateKeypoint(year, kp, params.ai_sigma_within[a])
            : (params.sigma_within || 10.0);
        s_dom_ai.push(sd);
        sigma_across_ai.push(sa);
        sigma_within_ai.push(sw);
        mu_ai.push(computeABMarkup(sd, sw, sa));
    }

    var s_dom_robot = [], sigma_across_robot = [], sigma_within_robot = [], mu_robot = [];
    for (var b = 0; b < 2; b++) {
        var sd2 = interpolateKeypoint(year, kp, params.robot_s_dom[b]);
        var sa2 = interpolateKeypoint(year, kp, params.robot_sigma_across[b]);
        var sw2 = params.robot_sigma_within
            ? interpolateKeypoint(year, kp, params.robot_sigma_within[b])
            : (params.sigma_within || 10.0);
        s_dom_robot.push(sd2);
        sigma_across_robot.push(sa2);
        sigma_within_robot.push(sw2);
        mu_robot.push(computeABMarkup(sd2, sw2, sa2));
    }

    // Simple mode: override AB markups with direct trajectories
    // Direct μ is the TOTAL markup (replaces both AB and scarcity)
    if (params.markup_mode === 'simple') {
        for (var dm = 0; dm < 2; dm++) {
            if (params.mu_direct_ai && params.mu_direct_ai[dm])
                mu_ai[dm] = interpolateKeypoint(year, kp, params.mu_direct_ai[dm]);
            if (params.mu_direct_robot && params.mu_direct_robot[dm])
                mu_robot[dm] = interpolateKeypoint(year, kp, params.mu_direct_robot[dm]);
            // Zero out scarcity — direct μ already includes everything
            mu_scarcity_ai[dm] = 1.0;
            mu_scarcity_robot[dm] = 1.0;
        }
    }

    // ---- AI CHAIN: Mfg → Design ----
    var ai_C = [], ai_P = [], ai_rent = [];

    // Mfg: C = resources + VA_mfg; P = C × μ_AB × μ_scarcity
    ai_C[MFG] = ai_res + ai_va[MFG];
    ai_P[MFG] = ai_C[MFG] * mu_ai[MFG] * mu_scarcity_ai[MFG];
    ai_rent[MFG] = ai_P[MFG] - ai_C[MFG];

    // Design: C = P_mfg + VA_design; P = C × μ_AB × μ_scarcity
    ai_C[DESIGN] = ai_P[MFG] + ai_va[DESIGN];
    ai_P[DESIGN] = ai_C[DESIGN] * mu_ai[DESIGN] * mu_scarcity_ai[DESIGN];
    ai_rent[DESIGN] = ai_P[DESIGN] - ai_C[DESIGN];

    var P_final_ai = ai_P[DESIGN];
    var mc_total_ai = ai_res + ai_va[MFG] + ai_va[DESIGN];

    // ---- ROBOT CHAIN: Mfg → Design ----
    var robot_C = [], robot_P = [], robot_rent = [];

    // Mfg: C = resources + VA_mfg; P = C × μ_AB × μ_scarcity
    robot_C[MFG] = robot_res + robot_va[MFG];
    robot_P[MFG] = robot_C[MFG] * mu_robot[MFG] * mu_scarcity_robot[MFG];
    robot_rent[MFG] = robot_P[MFG] - robot_C[MFG];

    // Design: C = P_mfg + VA_design
    robot_C[DESIGN] = robot_P[MFG] + robot_va[DESIGN];
    // Apply robot chain floor (VC-subsidy era)
    var mu_chain_robot_raw = mu_robot[MFG] * mu_robot[DESIGN];
    var mu_chain_robot_eff = Math.max(params.mu_chain_robot_floor || 1.0, mu_chain_robot_raw);
    if (mu_chain_robot_eff <= 1.0) {
        // Floor active: P_final = mc_total, all rents = 0
        robot_P[MFG] = robot_C[MFG];
        robot_rent[MFG] = 0;
        robot_C[DESIGN] = robot_P[MFG] + robot_va[DESIGN];
        robot_P[DESIGN] = robot_C[DESIGN];
        robot_rent[DESIGN] = 0;
    } else {
        robot_P[DESIGN] = robot_C[DESIGN] * mu_robot[DESIGN] * mu_scarcity_robot[DESIGN];
        robot_rent[DESIGN] = robot_P[DESIGN] - robot_C[DESIGN];
    }

    var P_final_robot = robot_P[DESIGN];
    var mc_total_robot = robot_res + robot_va[MFG] + robot_va[DESIGN];

    // ---- Update lagged prices for equipment cost index ----
    if (t === 0) {
        state.P_ai_0    = P_final_ai;
        state.P_robot_0 = P_final_robot;
    }
    state.prev_P_ai    = P_final_ai;
    state.prev_P_robot = P_final_robot;

    // ---- Chain markups (product of per-layer markups) ----
    var mu_chain_ai = mu_ai[MFG] * mu_ai[DESIGN];
    var mu_chain_robot = mu_chain_robot_eff;

    // ---- Assemble MC output objects ----
    var mc_ai = {
        // Resources (per unit per year)
        mc_resources: ai_res,
        // VA per layer (per unit per year)
        labor:   ai_labor,
        capital: ai_capital,
        va:      ai_va,
        // Chain (per unit per year)
        C: ai_C,
        P: ai_P,
        rent: ai_rent,
        // Totals per unit per year
        mc_total:      mc_total_ai,
        total_labor:   ai_labor[0] + ai_labor[1],
        total_capital: ai_capital[0] + ai_capital[1],
        cog_labor:     ai_cog_labor[0] + ai_cog_labor[1],
        phys_labor:    ai_phys_labor[0] + ai_phys_labor[1],
        // LIFETIME production costs (multiply per-year by lifetime)
        mc_total_life:      mc_total_ai * lifetime_ai,
        mc_resources_life:  ai_res * lifetime_ai,
        total_labor_life:   (ai_labor[0] + ai_labor[1]) * lifetime_ai,
        total_capital_life: (ai_capital[0] + ai_capital[1]) * lifetime_ai,
        cog_labor_life:     (ai_cog_labor[0] + ai_cog_labor[1]) * lifetime_ai,
        phys_labor_life:    (ai_phys_labor[0] + ai_phys_labor[1]) * lifetime_ai,
        // Multiplicative indices (each starts at 1.0 in 2025)
        wright_idx:  wright_ai,
        design_idx:  state.design_idx_ai
    };

    var mc_robot = {
        mc_resources:    robot_res,
        mc_ai_inference: 0,                        // no cross-chain link
        labor:   robot_labor,
        capital: robot_capital,
        va:      robot_va,
        C: robot_C,
        P: robot_P,
        rent: robot_rent,
        mc_total:      mc_total_robot,
        total_labor:   robot_labor[0] + robot_labor[1],
        total_capital: robot_capital[0] + robot_capital[1],
        cog_labor:     robot_cog_labor[0] + robot_cog_labor[1],
        phys_labor:    robot_phys_labor[0] + robot_phys_labor[1],
        // LIFETIME production costs
        mc_total_life:      mc_total_robot * lifetime_robot,
        mc_resources_life:  robot_res * lifetime_robot,
        total_labor_life:   (robot_labor[0] + robot_labor[1]) * lifetime_robot,
        total_capital_life: (robot_capital[0] + robot_capital[1]) * lifetime_robot,
        cog_labor_life:     (robot_cog_labor[0] + robot_cog_labor[1]) * lifetime_robot,
        phys_labor_life:    (robot_phys_labor[0] + robot_phys_labor[1]) * lifetime_robot,
        wright_idx:  wright_rob,
        design_idx:  state.design_idx_robot
    };

    // ---- Prices per unit ----
    var prices_ai = {
        consumer_price:    P_final_ai,           // per unit per year
        competitive_price: mc_total_ai,          // per unit per year
        total_markup:      mc_total_ai > 0 ? P_final_ai / mc_total_ai : 1.0,
        // LIFETIME (purchase price / production cost)
        consumer_price_life:    P_final_ai * lifetime_ai,
        competitive_price_life: mc_total_ai * lifetime_ai
    };

    var prices_robot = {
        consumer_price:    P_final_robot,
        competitive_price: mc_total_robot,
        total_markup:      mc_total_robot > 0 ? P_final_robot / mc_total_robot : 1.0,
        consumer_price_life:    P_final_robot * lifetime_robot,
        competitive_price_life: mc_total_robot * lifetime_robot
    };

    // ---- Producer surplus (rent) by layer ----
    // PS = rent × physical quantity
    var PS_ai_by_layer = [
        ai_rent[MFG]    * H100e,
        ai_rent[DESIGN] * H100e
    ];
    var PS_ai_total = PS_ai_by_layer[0] + PS_ai_by_layer[1];

    var PS_robot_by_layer = [
        robot_rent[MFG]    * Q_robot,
        robot_rent[DESIGN] * Q_robot
    ];
    var PS_robot_total = PS_robot_by_layer[0] + PS_robot_by_layer[1];

    // ---- Chain values and per-chain surplus ----
    var ai_value    = qc * Q_ai;
    var robot_value = qr * Q_robot;
    var consumer_spend_ai    = P_final_ai * H100e;
    var consumer_spend_robot = P_final_robot * Q_robot;
    var CS_ai    = Math.max(0, ai_value - consumer_spend_ai);
    var CS_robot = Math.max(0, robot_value - consumer_spend_robot);

    var surplus_ai = {
        totalValue:        ai_value,
        resourceCost:      mc_total_ai * H100e,
        PS_by_layer:       PS_ai_by_layer,
        PS_total:          PS_ai_total,
        CS:                CS_ai,
        consumer_price:    P_final_ai,
        competitive_price: mc_total_ai,
        total_markup:      prices_ai.total_markup,
        // VA totals for charts
        total_labor:       mc_ai.total_labor * H100e,
        total_capital:     mc_ai.total_capital * H100e,
        total_resources:   mc_ai.mc_resources * H100e
    };

    var surplus_robot = {
        totalValue:        robot_value,
        resourceCost:      mc_total_robot * Q_robot,
        PS_by_layer:       PS_robot_by_layer,
        PS_total:          PS_robot_total,
        CS:                CS_robot,
        consumer_price:    P_final_robot,
        competitive_price: mc_total_robot,
        total_markup:      prices_robot.total_markup,
        total_labor:       mc_robot.total_labor * Q_robot,
        total_capital:     mc_robot.total_capital * Q_robot,
        total_resources:   mc_robot.mc_resources * Q_robot
    };

    // ---- Economy (human productive economy) ----
    var economy_value = Math.max(0, Y - ai_value - robot_value);
    var mu_econ = params.mu_econ || 1.08;

    // In 2025, anchor economy costs at economy_value / mu_econ (leaving room
    // for the 8% markup).  Raw wL + rK from the production function ≈ Y by
    // Euler's theorem, which leaves no room for markups.  Splitting by the
    // growth model's labor/capital share gives us the base-year cost split.
    var raw_wL = ((modelRow.wc || 0) * (modelRow.Hc || 0)) +
                 ((modelRow.wp || 0) * (modelRow.Hp || 0));

    if (state.econ_labor_2025 === null) {
        // First year: anchor full economy MC at economy_value / mu_econ.
        // No separate capital_cost line — the human productive economy is
        // accounted for as labor only here. (Capital still affects Y via the
        // production function in the growth model.)
        state.econ_labor_2025 = economy_value / mu_econ;
    }

    // Labor: track ratio to 2025 baseline from the growth model (wage × hours).
    // As humans get displaced, this ratio falls toward 0.
    var labor_ratio = (state.raw_wL_2025 || raw_wL) > 0 ? raw_wL / (state.raw_wL_2025 || raw_wL) : 0;
    if (state.raw_wL_2025 === null) state.raw_wL_2025 = raw_wL;
    var human_labor_cost = state.econ_labor_2025 * labor_ratio;

    var economy_MC = human_labor_cost;
    var economy_PS = Math.max(0, economy_MC * (mu_econ - 1));

    // ---- Aggregate totals ----
    // total_MC = chain production + human labor (no economy capital cost).
    var total_MC = mc_total_ai * H100e + mc_total_robot * Q_robot
                 + human_labor_cost;
    var total_PS = PS_ai_total + PS_robot_total + economy_PS;

    // CS is a RESIDUAL: everything left after costs and markups
    // This holds the identity Y = MC + PS + CS exactly (pre-tax).
    var pure_CS = Math.max(0, Y - total_MC - total_PS);

    // ---- Tax & Cap-and-Trade ----
    // Cap-and-trade captures buyer surplus on AI chips and robots via
    // production permits.  Deployers bid up to the unit's DISCOUNTED
    // FORWARD-LOOKING lifetime surplus for the right to deploy; the auction
    // captures η of that gap as government revenue.

    var deployer_CS = CS_ai + CS_robot;           // permit-targetable

    // Per-unit surplus THIS year (per year of operation): marginal value of a
    // deployed unit minus its market price.
    //   AI: each H100e chip provides Q_ai/H100e human-equivalents, so its
    //       value per year is qc × (Q_ai / H100e).
    //   Robot: robot-HE units are 1:1, value per year is qr.
    // Clamped at ≥0 (a unit retires early rather than run at a loss). These
    // per-year values are the building blocks of the forward-looking permit
    // price: applyForwardPermitPricing discounts each future year's value back
    // with the growth model's own interest rate.
    var surplus_per_chip_yr = (H100e > 0)
        ? Math.max(0, qc * Q_ai / H100e - P_final_ai) : 0;
    var surplus_per_robot_yr = Math.max(0, qr - P_final_robot);

    var cap_trade_revenue = 0;
    var auction_eff = 0;
    var permit_price_ai = 0;
    var permit_price_robot = 0;
    var cap_trade_on = params.cap_trade_active && year >= params.cap_trade_start;

    if (cap_trade_on) {
        auction_eff = auctionEfficiencyAt(year, params);

        // Permit pricing: η(t) × discounted forward-looking lifetime surplus
        // per new unit, with η evaluated at the ISSUE year t,
        //   permit(t) = η(t) × Σ_{k=0..L−1} surplus_yr(t+k) / Π_{j=1..k}(1+r(t+j)).
        // This function sees one year at a time, so it books the documented
        // no-lookahead approximation surplus(t) × PERMIT_LIFETIME_SURPLUS_MULT
        // (see the constant's note). The batch path (runCostSide /
        // applyForwardPermitPricing) overwrites these with the exact
        // discounted sum over the model's own future surplus path.
        permit_price_ai    = auction_eff * surplus_per_chip_yr  * PERMIT_LIFETIME_SURPLUS_MULT;
        permit_price_robot = auction_eff * surplus_per_robot_yr * PERMIT_LIFETIME_SURPLUS_MULT;

        // Revenue = permit prices × NEW production only (not existing stock)
        cap_trade_revenue = permit_price_ai * new_H100e + permit_price_robot * new_Robot;
    }

    // ---- Permit revenue relative to GDP ----
    var permit_revenue_to_gdp = Y > 0 ? cap_trade_revenue / Y : 0;

    // ---- Naive annual counterfactual: "no cap-and-trade" stock ----
    // Permit revenue reinvested at counterfactual prices, with Wright's Law
    // feedback: extra CF units → higher cf_cumQ → lower resource costs → lower
    // CF price → even more units.  VA and markups held at actual values.
    var cf_ratio_ai = 0, cf_ratio_robot = 0;
    var cf_new_H100e = new_H100e, cf_new_Robot = new_Robot;
    var cf_P_ai = P_final_ai, cf_P_robot = P_final_robot;

    if (cap_trade_on) {
        // Recompute resource costs at CF price levels.
        // Factor indices: E unchanged (exogenous), C/P use CF's own lagged prices.
        var cf_P_t = (state.P_robot_0 > 0 && state.cf_prev_P_robot != null)
                   ? Math.min(1.0, state.cf_prev_P_robot / state.P_robot_0) : 1.0;
        var cf_C_t = (state.P_ai_0 > 0 && state.cf_prev_P_ai != null)
                   ? Math.min(1.0, state.cf_prev_P_ai / state.P_ai_0) : 1.0;
        // CF uses same multiplicative MC model but with CF's own Wright's Law cumQ
        var cf_wright_ai  = wrightLawIndex(state.cf_cumQ_ai,    params.cumQ_ai_2025,    params.b_ai_mfg || 0.25);
        var cf_wright_rob = wrightLawIndex(state.cf_cumQ_robot, params.cumQ_robot_2025, params.b_robot_mfg || 0.20);
        // CF MC = mc_2025 × cf_wright × design_idx (same design, different mfg from CF cumQ)
        var cf_mc_ai = (params.mc_ai_2025 / lifetime_ai) * cf_wright_ai * state.design_idx_ai;
        var cf_mc_robot = (params.mc_robot_2025 / lifetime_robot) * cf_wright_rob * state.design_idx_robot;
        // CF price = CF MC × same total chain markup (μ_mfg × μ_design, including scarcity)
        var mu_chain_ai = mu_ai[MFG] * mu_scarcity_ai[MFG] * mu_ai[DESIGN] * mu_scarcity_ai[DESIGN];
        var mu_chain_robot = mu_robot[MFG] * mu_scarcity_robot[MFG] * mu_robot[DESIGN] * mu_scarcity_robot[DESIGN];
        cf_P_ai = cf_mc_ai * mu_chain_ai;
        cf_P_robot = cf_mc_robot * mu_chain_robot;

        // Direct budget reinvestment at CF prices
        // Surplus captured from actual market transactions → buy extra units at CF price.
        // Lower CF prices (from Wright's Law) → same surplus buys more units → compounds.
        if (cf_P_ai > 0 && H100e > 0) {
            var captured_ai = auction_eff * surplus_per_chip_yr * new_H100e;
            cf_new_H100e = new_H100e + captured_ai / cf_P_ai;
            cf_ratio_ai = cf_new_H100e / Math.max(1, new_H100e);  // effective multiplier
        }
        if (cf_P_robot > 0) {
            var captured_robot = auction_eff * surplus_per_robot_yr * new_Robot;
            cf_new_Robot = new_Robot + captured_robot / cf_P_robot;
            cf_ratio_robot = cf_new_Robot / Math.max(1, new_Robot);  // effective multiplier
        }
    }

    // Depreciate existing counterfactual stock, then add counterfactual new
    // production. The reported CF stock must stay on the SAME date convention
    // as the actual stock it is charted against (Jan-1 of year t), so under
    // FORWARD booking — where cf_new(t) is production DURING year t, which
    // only exists in the Jan-1 stock of t+1 — this year's stock receives LAST
    // year's pending production, and this year's cf_new is queued for next
    // year. (Backward booking: cf_new(t) is already in the Jan-1-of-t stock,
    // so it lands immediately.)
    if (forwardBooking) {
        state.cf_H100e = state.cf_H100e * (1 - params.delta_ai)    + state.cf_pending_new_H100e;
        state.cf_Robot = state.cf_Robot * (1 - params.delta_robot) + state.cf_pending_new_Robot;
        state.cf_pending_new_H100e = cf_new_H100e;
        state.cf_pending_new_Robot = cf_new_Robot;
    } else {
        state.cf_H100e = state.cf_H100e * (1 - params.delta_ai) + cf_new_H100e;
        state.cf_Robot  = state.cf_Robot  * (1 - params.delta_robot) + cf_new_Robot;
    }
    // Update CF cumulative production (for next year's Wright's Law feedback)
    state.cf_cumQ_ai    += cf_new_H100e;
    state.cf_cumQ_robot += cf_new_Robot;

    // Update CF lagged prices for next year's endogenous factor indices
    state.cf_prev_P_ai    = cf_P_ai;
    state.cf_prev_P_robot = cf_P_robot;

    // Before cap-and-trade starts, counterfactual = actual
    if (!cap_trade_on) {
        state.cf_H100e = H100e;
        state.cf_Robot  = Q_robot;
        // Forward booking: actual production during year t (arrives Jan-1 of
        // t+1), so the first cap-trade year's CF stock still equals actual.
        state.cf_pending_new_H100e = new_H100e;
        state.cf_pending_new_Robot = new_Robot;
        state.cf_cumQ_ai    = state.cumQ_ai;
        state.cf_cumQ_robot = state.cumQ_robot;
        state.cf_prev_P_ai    = P_final_ai;
        state.cf_prev_P_robot = P_final_robot;
    }

    // Conventional taxes: phase out a configurable number of years AFTER
    // cap-and-trade starts. Default offset is 1, so conventional taxes overlap
    // with cap-and-trade for the first two years (start, +1) before phasing
    // out. Only triggers if cap-and-trade is actually active; if disabled,
    // conventional taxes continue indefinitely.
    var cap_trade_start_yr = params.cap_trade_start || 9999;
    var tax_phaseout_offset = params.tax_phaseout_offset != null ? params.tax_phaseout_offset : 1;
    var conventional_taxes_off = !!params.cap_trade_active && year > cap_trade_start_yr + tax_phaseout_offset;

    var conventional_ps_tax = 0;
    if (!conventional_taxes_off) {
        conventional_ps_tax = params.tau_ps * total_PS;
    }

    // ---- GST / consumption tax ----
    var total_consumer_spend = consumer_spend_ai + consumer_spend_robot + economy_value;
    var gst_revenue = conventional_taxes_off ? 0 : (params.tau_gst || 0) * total_consumer_spend;

    // ---- Labor income tax ----
    var total_labor_income = mc_ai.total_labor * H100e
                           + mc_robot.total_labor * Q_robot
                           + human_labor_cost;
    var labor_tax = conventional_taxes_off ? 0 : (params.tau_labor || 0) * total_labor_income;

    var total_tax = cap_trade_revenue + conventional_ps_tax + gst_revenue + labor_tax;

    var PS_retained = total_PS - conventional_ps_tax;

    // AI/Robot surplus retained by deployers = residual minus cap-trade capture minus GST.
    // Cap-trade captures η of buyer surplus (chain only).
    // GST is a consumption tax on all buyers.
    var CS_net = cap_trade_on
        ? Math.max(0, pure_CS - auction_eff * deployer_CS - gst_revenue)
        : Math.max(0, pure_CS - gst_revenue);

    var surplusTax = {
        active:              total_tax > 0,
        total_revenue:       total_tax,
        cap_trade_revenue:   cap_trade_revenue,
        conventional_ps_tax: conventional_ps_tax,
        gst_revenue:         gst_revenue,
        labor_tax:           labor_tax,
        auction_efficiency:  auction_eff,
        permit_price_ai:     permit_price_ai,
        permit_price_robot:  permit_price_robot,
        new_H100e:           new_H100e,
        new_Robot:            new_Robot,
        permit_revenue_to_gdp: permit_revenue_to_gdp,
        tax_rate:            total_PS > 0 ? conventional_ps_tax / total_PS : 0,
        tau_ps:              params.tau_ps,
        tau_gst:             params.tau_gst || 0,
        tau_labor:           params.tau_labor || 0
    };

    // ---- Build output row ----
    return {
        t: t, year: year, Y: Y,

        // Lifetimes (years)
        lifetime_ai: lifetime_ai,       // 1/delta_ai (e.g. 3)
        lifetime_robot: lifetime_robot,  // 1/delta_robot (e.g. 5)

        // Physical quantities
        H100e: H100e,
        Q_ai: Q_ai, Q_robot: Q_robot,

        // Cumulative production
        cumQ_ai: state.cumQ_ai, cumQ_robot: state.cumQ_robot,

        // MC per unit (full: resources + VA)
        mc_ai: mc_ai, mc_robot: mc_robot,

        // Per-layer markups, s_dom, sigma_across [Mfg=0, Design=1]
        markups_ai: mu_ai, markups_robot: mu_robot,
        mu_chain_ai: mu_chain_ai, mu_chain_robot: mu_chain_robot,
        s_dom_ai: s_dom_ai, s_dom_robot: s_dom_robot,
        sigma_across_ai: sigma_across_ai, sigma_across_robot: sigma_across_robot,
        sigma_within_ai: sigma_within_ai, sigma_within_robot: sigma_within_robot,

        // Scarcity markup [Mfg=0, Design=1]
        mu_scarcity_ai: mu_scarcity_ai, mu_scarcity_robot: mu_scarcity_robot,
        util_ai: [state.util_ai[0], state.util_ai[1]],
        util_robot: [state.util_robot[0], state.util_robot[1]],

        // Prices per unit
        prices_ai: prices_ai, prices_robot: prices_robot,

        // Surplus decomposition (values in $ total)
        surplus_ai: surplus_ai, surplus_robot: surplus_robot,

        // Per-unit surplus this year, per year of operation (clamped ≥0).
        // Building blocks of the forward-looking permit price — the batch
        // post-pass (applyForwardPermitPricing) reads the future rows' values.
        surplus_per_chip_yr: surplus_per_chip_yr,
        surplus_per_robot_yr: surplus_per_robot_yr,

        // Economy (human productive economy — labor only, no capital cost line)
        economy_value: economy_value,
        economy_PS: economy_PS,
        human_labor_cost: human_labor_cost,
        mu_economy: mu_econ,

        // Aggregates (legacy 4-component)
        total_resource_cost: total_MC,
        total_PS: total_PS,
        total_PS_after_tax: PS_retained,
        total_CS: CS_net,
        pure_CS: pure_CS,
        deployer_CS: deployer_CS,

        // Jones design inputs (L_eff × rd_alloc)
        L_design_ai: L_design_ai,
        L_design_robot: L_design_robot,

        // 6-component decomposition: Y = chain_mc + chain_markup + ai_robot_surplus + rest_costs + rest_markup + gov
        // Chain slices (chain_mc, chain_markup, ai_robot_surplus) are annual flows on the
        // DEPLOYED STOCK. Gov includes the FULL tax total (conventional taxes + cap-and-trade
        // permit revenue priced off discounted forward-looking lifetime surplus).
        //
        // When cap-and-trade is ACTIVE the stack can legitimately exceed 100% of annual Y
        // (the government is converting future-year surplus into present-year permit revenue).
        // When cap-and-trade is OFF, there's no lifetime-vs-annual mismatch and we
        // enforce the stack ≤ Y by proportionally shrinking the markup/surplus/gov/
        // rest_markup slices if the max(0, ...) clamps + tax netting happen to push
        // the pre-residual sum over Y due to rounding/numerical artefacts.
        decomp6: (function() {
            var mc_yr_ai    = mc_total_ai;
            var mc_yr_robot = mc_total_robot;
            var P_yr_ai     = P_final_ai;
            var P_yr_robot  = P_final_robot;
            var mp_per_chip_yr  = (H100e > 0) ? qc * Q_ai / H100e : 0;
            var V_yr_ai         = mp_per_chip_yr;
            var V_yr_robot      = qr;
            var d_chain_mc = mc_yr_ai * H100e + mc_yr_robot * Q_robot;
            var d_chain_mk = Math.max(0, (P_yr_ai - mc_yr_ai) * H100e
                                       + (P_yr_robot - mc_yr_robot) * Q_robot);
            var d_surplus  = Math.max(0, (V_yr_ai - P_yr_ai) * H100e
                                       + (V_yr_robot - P_yr_robot) * Q_robot);
            var d_gov = total_tax;
            var chain_PS_gross = PS_ai_total + PS_robot_total;
            var chain_ps_share = total_PS > 0 ? chain_PS_gross / total_PS : 0;
            d_chain_mk = Math.max(0, d_chain_mk - conventional_ps_tax * chain_ps_share);
            d_surplus  = Math.max(0, d_surplus  - gst_revenue);
            var d_rest_mk = Math.max(0, economy_PS - conventional_ps_tax * (1 - chain_ps_share));
            var d_rest = Y - d_chain_mc - d_chain_mk - d_surplus - d_rest_mk - d_gov;
            // In no-cap-trade modes, if overshoot exists (d_rest < 0), shrink the non-MC
            // slices proportionally so the stack stays ≤ Y. In cap-trade modes we leave
            // the overshoot as-is because lifetime permit revenue really does get booked
            // above the annual-Y baseline.
            if (d_rest < 0 && !cap_trade_on) {
                var overshoot = -d_rest;
                var adjustable = d_chain_mk + d_surplus + d_rest_mk + d_gov;
                if (adjustable > 1e-12) {
                    var scale = Math.max(0, 1 - overshoot / adjustable);
                    d_chain_mk *= scale;
                    d_surplus  *= scale;
                    d_rest_mk  *= scale;
                    d_gov      *= scale;
                }
                d_rest = 0;
            }
            return {
                chain_mc:          d_chain_mc,
                chain_markup:      d_chain_mk,
                ai_robot_surplus:  d_surplus,
                rest_costs:        Math.max(0, d_rest),
                rest_markup:       d_rest_mk,
                gov:               d_gov
            };
        })(),

        // Tax
        surplusTax: surplusTax,

        // Naive annual counterfactual (no cap-and-trade, with Wright's Law feedback)
        cf_H100e: state.cf_H100e,
        cf_Robot:  state.cf_Robot,
        cf_ratio_ai: cf_ratio_ai,
        cf_ratio_robot: cf_ratio_robot,
        cf_P_ai: cf_P_ai,
        cf_P_robot: cf_P_robot,

        // Investment breakdown (display-only, feeds the Implied AI/Robot
        // Investment charts). Uses lifetime costs since all flow quantities
        // are in lifetime terms
        new_H100e_annual: new_H100e,
        new_Robot_annual: new_Robot,
        invest_ai_production: (mc_ai.mc_total_life || 0) * new_H100e,
        invest_robot_production: (mc_robot.mc_total_life || 0) * new_Robot,
        invest_ai_market: (prices_ai.consumer_price_life || 0) * new_H100e,
        invest_robot_market: (prices_robot.consumer_price_life || 0) * new_Robot,
        invest_ai_permits: (surplusTax.permit_price_ai || 0) * new_H100e,
        invest_robot_permits: (surplusTax.permit_price_robot || 0) * new_Robot,
        invest_permits: surplusTax.cap_trade_revenue || 0,
        invest_total_aibot: (mc_ai.mc_total_life || 0) * new_H100e + (mc_robot.mc_total_life || 0) * new_Robot + (surplusTax.cap_trade_revenue || 0),

        // Wright's Law and Jones indices (for diagnostics)
        wright_idx_ai: wright_ai,
        wright_idx_robot: wright_rob,
        design_idx_ai: state.design_idx_ai,
        design_idx_robot: state.design_idx_robot,

        // Main model pass-through
        qc: qc, qr: qr,
        wc: modelRow.wc || 0, wp: modelRow.wp || 0, r: modelRow.r || 0,
        P_S: modelRow.P_S, P_G: modelRow.P_G,

        // SW capability pass-through (for per-HE cost charts)
        equivs_per_ai: modelRow.equivs_per_ai || 1,
        h100e_per_ai_copy: modelRow.h100e_per_ai_copy || 1
    };
}


// S8  FULL SIMULATION RUNNER
// ============================================================

function runCostSide(results, csParams) {
    // Merge defaults with user params
    var params = {};
    var keys = Object.keys(COST_SIDE_DEFAULTS);
    for (var k = 0; k < keys.length; k++) {
        params[keys[k]] = COST_SIDE_DEFAULTS[keys[k]];
    }
    if (csParams) {
        var uKeys = Object.keys(csParams);
        for (var u = 0; u < uKeys.length; u++) {
            if (csParams[uKeys[u]] !== undefined && csParams[uKeys[u]] !== null) {
                params[uKeys[u]] = csParams[uKeys[u]];
            }
        }
    }

    var state = initCostSideState(params);
    var out = [];
    for (var i = 0; i < results.length; i++) {
        out.push(solveCostSideOneYear(i, results[i], params, state, costSideNextStocks(results, i)));
    }

    // Replace the solver's no-lookahead permit-price approximation with the
    // exact discounted forward-looking sum over the completed path. Must run
    // BEFORE the revenue/GDP window pass below so the ratio uses the final
    // revenue numbers.
    applyForwardPermitPricing(out, params);

    // Window-integral GDP pairing for the revenue/GDP ratio (same convention
    // as the implied-investment charts — see gdpDuringYear in charts/theme.js).
    // Under forward booking cap_trade_revenue is a flow DURING [t, t+1], so
    // dividing by the Jan-1-of-t level Y(t) (what solveCostSideOneYear does,
    // lacking lookahead) overstates the ratio by tens of percent at these
    // growth rates. Recompute against the log-mean of the Y endpoints; the
    // final year falls back to its own level.
    for (var j = 0; j < out.length; j++) {
        var y0 = out[j].Y || 0;
        var y1 = (j + 1 < out.length) ? (out[j + 1].Y || 0) : 0;
        var yWin = (y0 > 0 && y1 > 0 && y1 !== y0) ? (y1 - y0) / Math.log(y1 / y0) : y0;
        if (out[j].surplusTax && yWin > 0) {
            out[j].surplusTax.permit_revenue_to_gdp =
                (out[j].surplusTax.cap_trade_revenue || 0) / yWin;
        }
    }
    return out;
}

// FORWARD-LOOKING PERMIT PRICING (batch path). Replaces the per-year solver's
// no-lookahead approximation with the discounted lifetime-surplus price:
//
//   permit_price(t) = η(t) × Σ_{k=0..L−1} surplus_yr(t+k) / Π_{j=1..k}(1+r(t+j))
//
//   η(t) = auction efficiency at the ISSUE year t (auctionEfficiencyAt —
//     the 2032→2040 keypoint trajectory, default 0.40→0.80);
//
//   L = unit lifetime in years (1/δ: 3 for AI chips, 5 for robots);
//   surplus_yr(t+k) = the model's OWN projected per-unit surplus in year t+k
//     (marginal value − market price for that year's fleet, clamped ≥0 in the
//     solver) — a unit bought at t competes with the cheaper, more numerous
//     units of t+k, so its year-t+k margin is that year's fleet margin, not
//     year t's frozen margin;
//   r(t+j) = the growth model's own interest rate series (marginal product of
//     capital, r = αY/K — the same series as the explorer's interest-rate
//     chart), passed through on each cost row. Missing/non-positive r leaves
//     that year undiscounted.
//
// The sum truncates at the simulation horizon: the last L−1 years lose their
// out-of-horizon tail, so their permit prices are slightly understated (at
// burst-era discount rates the tail is small).
//
// Patches every revenue-dependent field on the rows in place (surplusTax,
// invest_* permit lines, decomp6.gov/rest_costs); the market-spend and
// production-investment lines are untouched.
function applyForwardPermitPricing(out, params) {
    if (!params.cap_trade_active) return;
    var startYear = params.cap_trade_start || 9999;
    var L_ai    = Math.max(1, Math.round(1.0 / params.delta_ai));
    var L_robot = Math.max(1, Math.round(1.0 / params.delta_robot));

    function discountedLifetimeSurplus(t, L, field) {
        var sum = 0, disc = 1;
        for (var k = 0; t + k < out.length && k < L; k++) {
            if (k > 0) {
                var r = out[t + k].r || 0;
                if (r > 0) disc *= (1 + r);
            }
            sum += (out[t + k][field] || 0) / disc;
        }
        return sum;
    }

    for (var t = 0; t < out.length; t++) {
        var row = out[t];
        var st = row.surplusTax;
        if (!st || row.year < startYear) continue;

        var eta_t    = auctionEfficiencyAt(row.year, params);
        var pp_ai    = eta_t * discountedLifetimeSurplus(t, L_ai,    'surplus_per_chip_yr');
        var pp_robot = eta_t * discountedLifetimeSurplus(t, L_robot, 'surplus_per_robot_yr');
        var new_rev  = pp_ai * (st.new_H100e || 0) + pp_robot * (st.new_Robot || 0);
        var delta    = new_rev - (st.cap_trade_revenue || 0);

        st.permit_price_ai    = pp_ai;
        st.permit_price_robot = pp_robot;
        st.cap_trade_revenue  = new_rev;
        st.total_revenue     += delta;
        st.active             = st.total_revenue > 0;
        st.permit_revenue_to_gdp = row.Y > 0 ? new_rev / row.Y : 0;  // window pass refines below

        row.invest_ai_permits    = pp_ai * (row.new_H100e_annual || 0);
        row.invest_robot_permits = pp_robot * (row.new_Robot_annual || 0);
        row.invest_permits       = new_rev;
        row.invest_total_aibot   = (row.invest_ai_production || 0)
                                 + (row.invest_robot_production || 0) + new_rev;
        if (row.decomp6) {
            row.decomp6.gov += delta;
            row.decomp6.rest_costs = Math.max(0, row.Y
                - row.decomp6.chain_mc - row.decomp6.chain_markup
                - row.decomp6.ai_robot_surplus - row.decomp6.rest_markup
                - row.decomp6.gov);
        }
    }
}

// FORWARD-booking lookahead (see the note in solveCostSideOneYear): year i's
// production is booked as S(i+1) − S(i)·(1−δ), so the solver needs next
// year's stocks. The final row has no next year — extrapolate the stock's
// last log-slope one more year, the same convention
// impliedInvestmentModel.ts uses for its 2040 additions. Returns null when
// no lookahead is possible (single-row input), which makes the solver fall
// back to backward booking.
//
// Shared by runCostSide (batch/chart path) and app.js's incremental per-year
// cap-trade dividend runs, so BOTH exogenous paths book production on the
// same convention and surplusTax.total_revenue matches between them.
function costSideNextStocks(rows, i) {
    if (i + 1 < rows.length) return readChainStocks(rows[i + 1]);
    if (i > 0) {
        var sLast = readChainStocks(rows[i]);
        var sPrev = readChainStocks(rows[i - 1]);
        return {
            H100e:   sPrev.H100e   > 0 ? sLast.H100e   * (sLast.H100e   / sPrev.H100e)   : sLast.H100e,
            Q_robot: sPrev.Q_robot > 0 ? sLast.Q_robot * (sLast.Q_robot / sPrev.Q_robot) : sLast.Q_robot
        };
    }
    return null;
}
