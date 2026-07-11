// Shared energy-model math used by both energyIntensityChart and energyChart.
//
// TOTAL PRIMARY ENERGY (top-down, GDP-anchored):
//   E(t) = E_2025 × (Y(t)/Y_2025)^ε
//   ε = energy growth ÷ GDP growth (energy/GDP elasticity).
//   ε = 1  → no decoupling (energy ∝ GDP)
//   ε = 0  → full decoupling (energy flat regardless of GDP)
//   ε > 1  → re-coupling (energy grows faster than GDP)
// Defaults: E_2025 = 19 TW (≈ IEA primary energy), ε = 0.40.
// Historical reference (Bercegol-Benisty 2020 + IEA):
//   1820-1920 ε≈1.07 (re-coupling)
//   1920-2024 ε≈0.70 (post-decoupling era average)
//   1980-2024 ε≈0.60 (modern long-run)
//   2000-2024 ε≈0.59
//   2010-2019 ε≈0.41 (peak decoupling)
// At ε=0.40, GDP doubles → energy ×1.32 (intensity drops 24% per doubling).
//
// AI-COMPUTE ENERGY (bottom-up, vintage-tracked):
//   stock × W_avg(t) — same Jones design improvement + vintage averaging as
//   before, so the intensity chart (W per H100e new vs avg) still shows real
//   trajectories.
//
// ROBOT ENERGY (bottom-up, vintage-tracked): same structure as AI compute.
//
// "OTHER" = max(0, Total − AI − Robots): residual covering everything else
// (industry, transport, buildings, residential…).
//
// Each per-unit intensity has its OWN Jones design improvement (separate from
// the cost-model indices), with three editable params per intensity: r_base,
// λ, φ. These are the ENERGY module's own defaults and are set independently
// of the cost-model design indices (they do not necessarily match them).
//
// Jones (1995) recurrence:
//   rate(t)    = r_base × (L_design(t) / L_design(0))^λ × D(t-1)^(1-φ)
//   L_design   = L_eff × rd_alloc       (fraction of effective labor on R&D)
//   D(t)       = D(t-1) × (1 - rate(t))
//
// rd_alloc series per intensity:
//   W/H100e  = r.rd_alloc_ai     (same chip designers as cost-model AI)
//   W/Robot  = r.rd_alloc_robot  (same robot designers as cost-model Robot)
//
// Vintage averaging recurrence (each stock independently):
//   surviving(t) = (1 − δ) × stock(t−1)
//   new_units(t) = max(0, stock(t) − surviving(t))
//   W_avg(t)     = (surviving·W_avg(t−1) + new_units·W_new(t)) / stock(t)
//   W_avg(0)     = W_2025

var EnergyHelpers = (function() {

    function readNum(id, fallback) {
        var el = document.getElementById(id);
        if (!el) return fallback;
        var v = parseFloat(el.value);
        return isFinite(v) ? v : fallback;
    }

    function readInputs() {
        return {
            // 2025 anchors for per-unit energy intensity (W per actual unit).
            anchors: {
                h100e: readNum('energy_w_h100e_2025', 1000),
                robot: readNum('energy_w_robot_2025', 4000)
            },
            jones: {
                h100e: {
                    r_base: readNum('energy_h100e_base',   0.26),
                    lambda: readNum('energy_h100e_lambda', 0.2),
                    phi:    readNum('energy_h100e_phi',    0.85)
                },
                robot: {
                    r_base: readNum('energy_robot_base',   0.05),
                    lambda: readNum('energy_robot_lambda', 0.7),
                    phi:    readNum('energy_robot_phi',    0.95)
                }
            },
            // Top-down total-energy parameters.
            // ε = energy growth ÷ GDP growth. E(t) = E_2025 × (Y/Y_2025)^ε.
            total_2025_TW:        readNum('energy_total_2025_TW',     19),
            elasticity_eps:       readNum('energy_gdp_elasticity',    0.40),
            // Depreciation rates from existing side-panel inputs.
            deprec: {
                C: readNum('delta_C', 0.30),
                R: readNum('delta_R', 0.10)
            }
        };
    }

    // Compute design_idx series via Jones recurrence using L_design scaling.
    // (cost-model style: REF = L_eff(0) × rd_alloc(0); a constant rd_alloc
    // cancels in the ratio, so only the time-shape matters.)
    function computeDesignIdx(growthResults, jonesParams, rdAllocSeries) {
        var n = growthResults.length;
        var idx = new Array(n);
        idx[0] = 1.0;
        if (n === 0) return idx;
        var L_eff_0_raw = growthResults[0].L_eff || growthResults[0].L_cog || 1;
        var L_eff_0 = (isFinite(L_eff_0_raw) && L_eff_0_raw > 0) ? Math.max(1, L_eff_0_raw) : 1;
        var rd_ref_raw = rdAllocSeries[0];
        var rd_ref  = (isFinite(rd_ref_raw) && rd_ref_raw > 0) ? Math.max(1e-12, rd_ref_raw) : 1e-12;
        var L_design_0 = L_eff_0 * rd_ref;

        var r_base = jonesParams.r_base;
        var lambda = jonesParams.lambda;
        var phi    = jonesParams.phi;
        var lastRatio = 1;
        for (var t = 1; t < n; t++) {
            var L_eff_t_raw = growthResults[t].L_eff || growthResults[t].L_cog || L_eff_0;
            var rd_t_raw    = rdAllocSeries[t];
            var ratio;
            if (isFinite(L_eff_t_raw) && L_eff_t_raw > 0 &&
                isFinite(rd_t_raw)    && rd_t_raw    > 0) {
                var L_design_t = L_eff_t_raw * Math.max(1e-12, rd_t_raw);
                ratio = Math.max(1, L_design_t / L_design_0);
                lastRatio = ratio;
            } else {
                ratio = lastRatio;   // forward-fill if inputs broken
            }
            var fishing = Math.pow(Math.max(1e-12, idx[t-1]), 1 - phi);
            var rate = r_base * Math.pow(ratio, lambda) * fishing;
            if (!isFinite(rate)) rate = 0;
            idx[t] = idx[t-1] * Math.max(0, 1 - Math.min(rate, 0.95));
            if (!isFinite(idx[t]) || idx[t] <= 0) idx[t] = idx[t-1];
        }
        return idx;
    }

    // Vintage-averaged W per unit: { W_new, W_avg }.
    // All operations guarded — forward-fills if a year has bad inputs.
    function vintageAvg(stocks, W_2025, delta, designIdx) {
        var n = stocks.length;
        var W_new = new Array(n);
        var W_avg = new Array(n);
        for (var t = 0; t < n; t++) {
            var d = designIdx[t];
            if (!isFinite(d) || d <= 0) d = (t > 0 ? designIdx[t-1] : 1.0);
            W_new[t] = W_2025 * (isFinite(d) && d > 0 ? d : 1.0);
            if (!isFinite(W_new[t]) || W_new[t] < 0) W_new[t] = (t > 0 ? W_new[t-1] : W_2025);
        }
        W_avg[0] = W_2025;
        for (var t = 1; t < n; t++) {
            var prev = (isFinite(stocks[t-1]) && stocks[t-1] > 0) ? stocks[t-1] : 0;
            var cur  = (isFinite(stocks[t])   && stocks[t]   > 0) ? stocks[t]   : 0;
            if (cur <= 0) { W_avg[t] = W_avg[t-1]; continue; }
            var surviving = (1 - delta) * prev;
            var new_units = Math.max(0, cur - surviving);
            if (new_units <= 0) { W_avg[t] = W_avg[t-1]; continue; }
            var v = (surviving * W_avg[t-1] + new_units * W_new[t]) / cur;
            W_avg[t] = isFinite(v) ? v : W_avg[t-1];
        }
        return { W_new: W_new, W_avg: W_avg };
    }

    // Get GDP series from growth results. We use Y (real GDP) from the model;
    // it is region-specific but the SHAPE drives total energy, not the level
    // (we only use Y(t)/Y(0)). So this is region-invariant in growth-rate.
    function getGdpSeries(growthResults) {
        return growthResults.map(function(r) {
            return r.Y_predicted || r.Y || 0;
        });
    }

    // Single source of truth for both charts. Returns:
    //   {
    //     years,
    //     total_TW: [...]     // top-down GDP-anchored total
    //     h100e: {W_new, W_avg, energy_TW},
    //     robot: {...},
    //     other_TW: [...]     // residual = max(0, total − h100e − robot)
    //   }
    function computeAll(growthResults, costResults, years) {
        if (!growthResults || growthResults.length === 0) {
            return { years: [], h100e: null, robot: null, total_TW: null, other_TW: null };
        }
        var inputs = readInputs();
        var n = growthResults.length;

        // R&D allocations from cost-model curve (same designers).
        var rd_ai = growthResults.map(function(r) { return r.rd_alloc_ai || 0.00025; });
        var rd_rb = growthResults.map(function(r) { return r.rd_alloc_robot || 0.0001; });

        var d_h100e = computeDesignIdx(growthResults, inputs.jones.h100e, rd_ai);
        var d_robot = computeDesignIdx(growthResults, inputs.jones.robot, rd_rb);

        // Stocks per year — always GLOBAL, region-invariant where possible.
        // sanitizeStockSeries pads / fills to TARGET length n. Two failure
        // modes it handles:
        //   1. raw series is shorter than n (TEMPLATE_ROWS has fewer entries
        //      than growthResults — the cause of charts "stopping early").
        //   2. raw series has NaN / Infinity / negative values mid-stream
        //      (endogenous-mode r.total_compute_h100e in singularity takeoff).
        // Both → forward-fill from last valid value.
        function sanitizeStockSeries(rawSeries, fallbackSeed, targetLength) {
            var lastValid = (isFinite(fallbackSeed) && fallbackSeed > 0) ? fallbackSeed : 0;
            var out = new Array(targetLength);
            for (var i = 0; i < targetLength; i++) {
                var v = (i < rawSeries.length) ? rawSeries[i] : NaN;
                if (isFinite(v) && v >= 0) {
                    lastValid = v;
                    out[i] = v;
                } else {
                    out[i] = lastValid;
                }
            }
            return out;
        }

        // AI compute and robot stocks come straight from the model's
        // per-year growthResults. r.total_compute_h100e and r.R_phys are
        // the canonical model outputs in both exogenous and endogenous
        // modes; the input data table is only an INPUT and is wrong to
        // read directly when the model is in endogenous mode.
        var H_raw = growthResults.map(function(r) {
            var v = r.total_compute_h100e;
            return (typeof v === 'number' && isFinite(v) && v >= 0) ? v : 0;
        });
        // Robots in HUMAN-EQUIVALENTS (R_phys directly). The energy intensity
        // anchor (W per HE-robot) thus already accounts for capability — a
        // future HE-robot might be 4× more capable than today's industrial
        // robot and use ~4× more power. This matches the model's accounting
        // where labor is in HE units throughout.
        var R_raw = growthResults.map(function(r) {
            var rp = r.R_phys;
            return (typeof rp === 'number' && isFinite(rp) && rp >= 0) ? rp : 0;
        });
        var H = sanitizeStockSeries(H_raw, H_raw[0], n);
        var R = sanitizeStockSeries(R_raw, R_raw[0], n);

        var h100e = vintageAvg(H, inputs.anchors.h100e, inputs.deprec.C, d_h100e);
        var robot = vintageAvg(R, inputs.anchors.robot, inputs.deprec.R, d_robot);

        // STEP 1: TOTAL energy from GDP-anchored elasticity (top-down).
        // Pure function of GDP. E(t) = E_2025 × (Y(t)/Y_2025)^ε,
        // where ε = energy growth ÷ GDP growth.
        var Y = getGdpSeries(growthResults);
        var Y0_raw = Y[0];
        var Y0 = (isFinite(Y0_raw) && Y0_raw > 0) ? Y0_raw : 1e12;
        var eps = Math.min(2, Math.max(0, inputs.elasticity_eps));
        var lastTotal = inputs.total_2025_TW;
        var total_TW = Y.map(function(yt) {
            if (!isFinite(yt) || yt <= 0) return lastTotal;
            var ratio = Math.max(1e-12, yt / Y0);
            var v = inputs.total_2025_TW * Math.pow(ratio, eps);
            if (!isFinite(v) || v <= 0) return lastTotal;
            lastTotal = v;
            return v;
        });

        // STEP 2: AI/robot energy bottom-up (stock × per-unit W).
        // Plain calculation — what the model says these consume.
        // If AI + robot exceeds total, "Other" goes to 0 (handled below).
        function energy(stocks, W_avg) {
            return stocks.map(function(s, i) {
                var raw = s * W_avg[i] / 1e12;
                return (isFinite(raw) && raw >= 0) ? raw : 0;
            });
        }
        h100e.energy_TW = energy(H, h100e.W_avg);
        robot.energy_TW = energy(R, robot.W_avg);

        // STEP 3: RESIDUAL "Other" = max(0, total − h100e − robot).
        var other_TW = total_TW.map(function(tot, i) {
            var ai = h100e.energy_TW[i] || 0;
            var rb = robot.energy_TW[i] || 0;
            return Math.max(0, tot - ai - rb);
        });

        return {
            years:    years,
            h100e:    h100e,
            robot:    robot,
            total_TW: total_TW,
            other_TW: other_TW
        };
    }

    return { computeAll: computeAll, readInputs: readInputs };
})();
