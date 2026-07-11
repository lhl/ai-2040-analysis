// Numerical solvers: root-finding, capital allocation, price solving, and main equilibrium

function bisectRoot(func, lo, hi, maxIter = 20, tol = 1e-5) {
    let flo = func(lo);
    let fhi = func(hi);

    if (Math.abs(flo) < tol) return lo;
    if (Math.abs(fhi) < tol) return hi;

    if (flo * fhi > 0) {
        return Math.abs(flo) < Math.abs(fhi) ? lo : hi;
    }

    let a = lo, b = hi, fa = flo, fb = fhi;

    for (let i = 0; i < maxIter; i++) {
        const m = 0.5 * (a + b);
        const fm = func(m);

        if (Math.abs(fm) < tol || (b - a) < 1e-14) {
            return m;
        }

        if (fa * fm <= 0) {
            b = m;
            fb = fm;
        } else {
            a = m;
            fa = fm;
        }
    }

    return 0.5 * (a + b);
}

// Solve for interest rate from capital market clearing
// With CES (σ_K≠1): K_Y found by bisection where A × dQ/dK(K_Y, L_eff) = r
// With Cobb-Douglas (σ_K=1): K_Y = alpha*Y/r
function solveROneT(Kt, Yt, q_c, q_p, LAI, LR, params, L_eff, A_tfp) {
    const { alpha, delta_K, delta_C, delta_R, tau_k, tau_AI, tau_R } = params;
    const sigma_K = params.sigma_K || 1.0;
    const K0_base = params.K0_base || 0;
    const Leff0_base = params.Leff0_base || 0;
    const one_minus_tau_k = 1.0 - tau_k;

    // Helper: find K_Y given r
    function KY_from_r(r) {
        // CES (σ_K ≠ 1): bisect for K_Y where A * dQ/dK = r
        if (Math.abs(sigma_K - 1.0) >= 1e-10) {
            const K0 = (K0_base > 0) ? K0_base : 1.0;
            const L_norm = (Leff0_base > 0) ? L_eff / Leff0_base : L_eff;
            return bisectRoot(function(Ktest) {
                var K_norm = Ktest / K0;
                var Q = cesKL(K_norm, L_norm, alpha, sigma_K);
                return A_tfp * dCesKL_dx(Q, K_norm, alpha, sigma_K) / K0 - r;
            }, TINY, Kt * 10, 120, 1e-12);
        }
        // Cobb-Douglas: K_Y = alpha*Y/r
        return alpha * Yt / r;
    }

    // Minimum r to keep denominators positive
    const r_min_C = (delta_K - delta_C) / one_minus_tau_k + 1e-8;
    const r_min_R = (delta_K - delta_R) / one_minus_tau_k + 1e-8;
    const r_min = Math.max(1e-8, r_min_C, r_min_R);

    function RHS(r) {
        const termY = KY_from_r(r);
        let termC = 0.0;
        if (LAI > 0 && isFinite(q_c)) {
            const denom_C = one_minus_tau_k * r - delta_K + delta_C;
            if (denom_C > TINY) {
                termC = (1.0 - tau_AI) * q_c * LAI / denom_C;
            }
        }
        let termR = 0.0;
        if (LR > 0 && isFinite(q_p)) {
            const denom_R = one_minus_tau_k * r - delta_K + delta_R;
            if (denom_R > TINY) {
                termR = (1.0 - tau_R) * q_p * LR / denom_R;
            }
        }
        return termY + termC + termR;
    }

    function H(r) {
        return RHS(r) - Kt;
    }

    // Find upper bound where H(r_hi) < 0
    let r_hi = Math.max(1.0, r_min * 10);
    for (let i = 0; i < 80; i++) {
        if (H(r_hi) < 0) break;
        r_hi *= 2.0;
    }

    // Bisection
    let a = r_min, b = r_hi;
    let fa = H(a), fb = H(b);

    if (!isFinite(fa)) {
        a = r_min * 1.01;
        fa = H(a);
    }

    for (let i = 0; i < 150; i++) {
        const m = 0.5 * (a + b);
        const fm = H(m);
        if (Math.abs(fm) < 1e-12) {
            a = b = m;
            break;
        }
        if (fa * fm > 0) {
            a = m;
            fa = fm;
        } else {
            b = m;
            fb = fm;
        }
    }
    return 0.5 * (a + b);
}

// Post-hoc capital allocation: compute K_C, K_R from no-arbitrage at production-function r
// K_total is the total accumulated capital. K_Y = K_total - K_C - K_R (residual).
// K_C/K_R represent capital tied up in AI/robot infrastructure (accounting only).
function computeCapitalAllocationsPostHoc(K_total, r, q_c, q_p, LAI, LR, params) {
    const delta_K = params.delta_K || 0.053;
    const delta_C = params.delta_C || 0.30;
    const delta_R = params.delta_R || 0.10;
    const tau_k = params.tau_k || 0;
    const tau_AI = params.tau_AI || 0;
    const tau_R = params.tau_R || 0;
    const one_minus_tau_k = 1.0 - tau_k;
    let K_C = 0.0;
    if (LAI > 0 && isFinite(q_c)) {
        const denom_C = one_minus_tau_k * r - delta_K + delta_C;
        if (denom_C > TINY) {
            K_C = (1.0 - tau_AI) * q_c * LAI / denom_C;
        }
    }
    let K_R = 0.0;
    if (LR > 0 && isFinite(q_p)) {
        const denom_R = one_minus_tau_k * r - delta_K + delta_R;
        if (denom_R > TINY) {
            K_R = (1.0 - tau_R) * q_p * LR / denom_R;
        }
    }
    // K_Y is the residual: total capital minus what's tied up in AI/robot infrastructure
    // Floor at TINY to prevent negative values if K_C + K_R > K_total
    const K_Y = Math.max(K_total - K_C - K_R, TINY);
    return {
        K_Y,
        K_C,
        K_R,
        share_KY: K_total > 0 ? K_Y / K_total : 1.0,
        share_KC: K_total > 0 ? K_C / K_total : 0,
        share_KR: K_total > 0 ? K_R / K_total : 0
    };
}

// Compute capital allocations given r (legacy clearing-condition path)
// CES or Cobb-Douglas paths for K_Y
function computeCapitalAllocations(Kt, Yt, r, q_c, q_p, LAI, LR, params, L_eff, A_tfp) {
    const { alpha, delta_K, delta_C, delta_R, tau_k, tau_AI, tau_R } = params;
    const sigma_K = params.sigma_K || 1.0;
    const K0_base = params.K0_base || 0;
    const Leff0_base = params.Leff0_base || 0;
    const one_minus_tau_k = 1.0 - tau_k;

    // Find K_Y given r
    let K_Y;
    if (Math.abs(sigma_K - 1.0) >= 1e-10) {
        // CES: bisect for K_Y
        const K0 = (K0_base > 0) ? K0_base : 1.0;
        const L_norm = (Leff0_base > 0) ? L_eff / Leff0_base : L_eff;
        K_Y = bisectRoot(function(Ktest) {
            var K_norm = Ktest / K0;
            var Q = cesKL(K_norm, L_norm, alpha, sigma_K);
            return A_tfp * dCesKL_dx(Q, K_norm, alpha, sigma_K) / K0 - r;
        }, TINY, Kt * 10, 120, 1e-12);
    } else {
        // Cobb-Douglas
        K_Y = alpha * Yt / r;
    }
    let K_C = 0.0;
    if (LAI > 0 && isFinite(q_c)) {
        const denom_C = one_minus_tau_k * r - delta_K + delta_C;
        if (denom_C > TINY) {
            K_C = (1.0 - tau_AI) * q_c * LAI / denom_C;
        }
    }
    let K_R = 0.0;
    if (LR > 0 && isFinite(q_p)) {
        const denom_R = one_minus_tau_k * r - delta_K + delta_R;
        if (denom_R > TINY) {
            K_R = (1.0 - tau_R) * q_p * LR / denom_R;
        }
    }
    return {
        K_Y,
        K_C,
        K_R,
        share_KY: K_Y / Kt,
        share_KC: K_C / Kt,
        share_KR: K_R / Kt
    };
}

// Human split given wage ratio z = wc/wp
// L_c/L_p = kappa * z^omega => ell_c = kappa*z^omega / (kappa*z^omega + 1)
function humanSplit(L, z, kappa, omega) {
    z = Math.max(z, TINY);
    const x = kappa * Math.pow(z, omega);
    const ell = x / (x + 1.0);
    const Hc = ell * L;
    const Hp = (1.0 - ell) * L;
    return { Hc: Math.max(Hc, TINY), Hp: Math.max(Hp, TINY), ell_c: ell };
}

// Prices given frontier and wage ratio z (which determines Hc, Hp via human split)
// Uses task-based CES: within automated tasks humans+machines are perfect subs,
// across task types they're CES with sig_c/sig_p.
// All robots go to physical labor channel.
function pricesGivenMuAndZ(Y, K, L, AIc, Rp, mu_h_c, mu_h_p, z, params) {
    const { alpha, theta, eps, sig_c, sig_p, kappa, omega } = params;
    const sigma_K = params.sigma_K || 1.0;

    // Frontier: mu_h_c/mu_h_p are the min human shares (= 1 - frontier)
    // So frontier_c = 1 - mu_h_c, frontier_p = 1 - mu_h_p
    const frontier_c = 1.0 - mu_h_c;
    const frontier_p = 1.0 - mu_h_p;

    // Compute human split from wage ratio
    const split = humanSplit(L, z, kappa, omega);
    const Hc = split.Hc;
    const Hp = split.Hp;

    // Task-based CES for cognitive and physical labor
    const cog_alloc = solveTaskAllocation(Hc, AIc, frontier_c, sig_c);
    const phys_alloc = solveTaskAllocation(Hp, Rp, frontier_p, sig_p);
    const L_cog = cog_alloc.L_total;
    const L_phys = phys_alloc.L_total;
    const L_eff = cesTaskAgg(L_cog, L_phys, theta, eps);

    // Compute A, r, mp_Leff depending on production function mode
    const K0_base = params.K0_base || 0;
    const Leff0_base = params.Leff0_base || 0;
    let A, r, mp_Leff;

    if (Math.abs(sigma_K - 1.0) < 1e-10) {
        // Cobb-Douglas: Y = A * K^alpha * L_eff^(1-alpha)
        A = Y / (Math.pow(K, alpha) * Math.pow(L_eff, 1.0 - alpha));
        r = alpha * Y / K;
        mp_Leff = (1.0 - alpha) * Y / L_eff;
    } else {
        // CES: Y = A * CES(K, L_eff; alpha, sigma_K)
        var K0_val = (K0_base > 0) ? K0_base : 1.0;
        var L0_val = (Leff0_base > 0) ? Leff0_base : 1.0;
        var K_norm_ces = K / K0_val;
        var L_norm_ces = L_eff / L0_val;
        var Q_ces = cesKL(K_norm_ces, L_norm_ces, alpha, sigma_K);
        A = Y / Q_ces;
        r = A * dCesKL_dx(Q_ces, K_norm_ces, alpha, sigma_K) / K0_val;
        mp_Leff = A * dCesKL_dy(Q_ces, L_norm_ces, alpha, sigma_K) / L0_val;
    }

    // Chain rule derivatives through labor nests
    // L_eff level: standard CES(L_cog, L_phys; theta, eps)
    const dLeff_dLcog = dQdxFirst(L_eff, L_cog, theta, eps);
    const dLeff_dLphys = dQdySecond(L_eff, L_phys, theta, eps);

    // Task-based CES marginal products:
    // AI/robots only enter the auto bucket, so their MP = dL/dL_auto
    // Humans are split across both buckets. Their MP depends on where the marginal human goes.
    // With σ < 1 and auto bucket abundant: MP_non >> MP_auto, so marginal human goes to non-auto.
    // Human wage = max(dL/dL_auto, dL/dL_non) — humans flow to the higher-MP bucket.

    const dLcog_dLauto_c = taskCES_dL_dLauto(L_cog, cog_alloc.L_auto, frontier_c, sig_c);
    // At full automation (no non-auto bucket), dL/dL_non is 0 — humans earn auto rate
    const dLcog_dLnon_c = (cog_alloc.L_non > TINY * 10) ? taskCES_dL_dLnon(L_cog, cog_alloc.L_non, frontier_c, sig_c) : 0;
    const dLcog_dAIc = dLcog_dLauto_c;

    const dLphys_dLauto_p = taskCES_dL_dLauto(L_phys, phys_alloc.L_auto, frontier_p, sig_p);
    const dLphys_dLnon_p = (phys_alloc.L_non > TINY * 10) ? taskCES_dL_dLnon(L_phys, phys_alloc.L_non, frontier_p, sig_p) : 0;
    const dLphys_dRp = dLphys_dLauto_p;

    // Wage signal for occupational choice (marginal human goes to highest-MP bucket)
    const dLcog_dHc = Math.max(dLcog_dLauto_c, dLcog_dLnon_c);
    const dLphys_dHp = Math.max(dLphys_dLauto_p, dLphys_dLnon_p);

    const wc = mp_Leff * dLeff_dLcog * dLcog_dHc;
    const qc = mp_Leff * dLeff_dLcog * dLcog_dAIc;
    const wp = mp_Leff * dLeff_dLphys * dLphys_dHp;
    const qr = mp_Leff * dLeff_dLphys * dLphys_dRp;

    // Bucket-level wages for income accounting (humans in auto bucket earn less than non-auto)
    const wc_auto = mp_Leff * dLeff_dLcog * dLcog_dLauto_c;
    const wc_non = mp_Leff * dLeff_dLcog * dLcog_dLnon_c;
    const wp_auto = mp_Leff * dLeff_dLphys * dLphys_dLauto_p;
    const wp_non = mp_Leff * dLeff_dLphys * dLphys_dLnon_p;

    // Total human income uses actual bucket wages, not the max wage signal
    const human_cog_income = wc_non * cog_alloc.h_non + wc_auto * cog_alloc.h_auto;
    const human_phys_income = wp_non * phys_alloc.h_non + wp_auto * phys_alloc.h_auto;

    const profit = Y - (r * K + human_cog_income + human_phys_income + qc * AIc + qr * Rp);

    return {
        A, r, wc, wp, qc, qr, Hc, Hp, ell_c: split.ell_c, profit, L_eff, L_cog, L_phys,
        // Bucket-level wages and incomes for accounting
        wc_auto, wc_non, wp_auto, wp_non,
        human_cog_income, human_phys_income,
        // Task allocation details
        cog_h_non: cog_alloc.h_non, cog_h_auto: cog_alloc.h_auto,
        phys_h_non: phys_alloc.h_non, phys_h_auto: phys_alloc.h_auto,
        cog_L_auto: cog_alloc.L_auto, cog_L_non: cog_alloc.L_non,
        phys_L_auto: phys_alloc.L_auto, phys_L_non: phys_alloc.L_non,
        // Effective automation: fraction of task output from auto bucket
        mu_h_c: 1.0 - frontier_c, mu_h_p: 1.0 - frontier_p
    };
}

// Inner solver: fixed-point iteration for z = wc/wp
function solveZForMu(Y, K, L_total, AIc, Rp, mu_h_c, mu_h_p, params, z0, damp, maxIter, tol) {
    z0 = z0 || 1.0;
    damp = damp || 0.6;
    maxIter = maxIter || 20;
    tol = tol || 1e-3;

    let logz = Math.log(z0);

    for (let i = 0; i < maxIter; i++) {
        const z = Math.exp(logz);
        const out = pricesGivenMuAndZ(Y, K, L_total, AIc, Rp, mu_h_c, mu_h_p, z, params);

        const z_hat = out.wc / out.wp;
        const logz_hat = Math.log(z_hat);

        if (Math.abs(logz_hat - logz) < tol) {
            out.z = Math.exp(logz_hat);
            return out;
        }

        logz = (1.0 - damp) * logz + damp * logz_hat;
    }

    // Return last result even if not fully converged
    const z = Math.exp(logz);
    const out = pricesGivenMuAndZ(Y, K, L_total, AIc, Rp, mu_h_c, mu_h_p, z, params);
    out.z = z;
    out.z_converged = false;
    return out;
}

// Main solver for one year
// With task-based CES, μ bisection is no longer needed — task allocation is solved
// internally by solveTaskAllocation. We just pass the frontier and solve for z (wage ratio).
function solveMuOneYear(row, params) {
    // Gate taxes on start year: zero tax rates before ubi_start_year
    var ubi_start = params.ubi_start_year || 9999;
    var year = row.year || 0;
    if (year < ubi_start) {
        params = Object.assign({}, params, { tau_k: 0, tau_AI: 0, tau_R: 0 });
    }

    const { Y, K, H_cog, AI_cog, R_phys, bar_auto_c, bar_auto_p } = row;
    const AIc = AI_cog;
    const Rp = R_phys;

    // Pass frontier as min human share (for compatibility with pricesGivenMuAndZ interface)
    const mu_h_c_min = Math.max(1e-9, Math.min(1.0 - 1e-9, 1.0 - Math.max(0, Math.min(bar_auto_c, 1.0 - 1e-12))));
    const mu_h_p_min = Math.max(1e-9, Math.min(1.0 - 1e-9, 1.0 - Math.max(0, Math.min(bar_auto_p, 1.0 - 1e-12))));

    // With task-based CES, just solve for z (wage ratio) at the frontier
    // No μ bisection needed — human allocation across task buckets is solved internally
    var out = solveZForMu(Y, K, H_cog, AIc, Rp, mu_h_c_min, mu_h_p_min, params, 1.0, 0.6, 20, 1e-3);
    var mu_c_cur = mu_h_c_min;
    var mu_p_cur = mu_h_p_min;

    var final = out;

    const r = final.r;

    // Factor income shares
    const alpha = params.alpha;
    const ces_capital_share = alpha;  // Cobb-Douglas default; CES variant below
    const sigma_K_share = params.sigma_K || 1.0;
    let actual_capital_share;
    if (Math.abs(sigma_K_share - 1.0) < 1e-10) {
        actual_capital_share = alpha;
    } else {
        const K0_base_share = params.K0_base || 0;
        const Leff0_base_share = params.Leff0_base || 0;
        const rho = (sigma_K_share - 1.0) / sigma_K_share;
        const K_n = (K0_base_share > 0) ? K / K0_base_share : K;
        const L_n = (Leff0_base_share > 0) ? final.L_eff / Leff0_base_share : final.L_eff;
        const termK = alpha * Math.pow(K_n, rho);
        const termL = (1.0 - alpha) * Math.pow(L_n, rho);
        actual_capital_share = termK / (termK + termL);
    }
    const ces_labor_share = 1.0 - actual_capital_share;
    // Use bucket-level incomes for accounting (not max wage × total humans)
    const human_cog_val = final.human_cog_income;
    const human_phys_val = final.human_phys_income;
    const ai_val = final.qc * AIc;
    const robot_val = final.qr * Rp;
    const total_labor_val = human_cog_val + human_phys_val + ai_val + robot_val;

    // Capital income shares (single K — no decomposition)
    var capital_KY_share = actual_capital_share;
    var capital_KC_share = 0;
    var capital_KR_share = 0;

    // Capital decomposition (post-hoc accounting, used by distribution/tax model)
    var capAlloc = computeCapitalAllocationsPostHoc(K, r, final.qc, final.qr, AIc, Rp, params);

    const tau_k = params.tau_k || 0;
    const tau_AI = params.tau_AI || 0;
    const tau_R = params.tau_R || 0;
    const T_capital = tau_k * r * capAlloc.K_Y;
    const T_AI = tau_AI * final.qc * AIc;
    const T_robot = tau_R * final.qr * Rp;

    const WAP = row.WorkingAgePop || H_cog;
    const wage_per_worker = (human_cog_val + human_phys_val) / WAP;
    const T_capital_per_worker = T_capital / WAP;
    const T_AI_per_worker = T_AI / WAP;
    const T_robot_per_worker = T_robot / WAP;

    const labor_frac = (total_labor_val > TINY) ? 1.0 / total_labor_val : 0;

    const result = {
        ...final,
        r,
        ...capAlloc,
        mu_h_c: mu_c_cur,
        mu_h_p: mu_p_cur,
        mu_h_c_min,
        mu_h_p_min,
        H_cog_allocated: final.Hc,
        H_phys_allocated: final.Hp,
        regime_c: "task-based",
        regime_p: "task-based",
        capital_share: actual_capital_share,
        human_cog_share: ces_labor_share * human_cog_val * labor_frac,
        human_phys_share: ces_labor_share * human_phys_val * labor_frac,
        ai_share: ces_labor_share * ai_val * labor_frac,
        robot_share: ces_labor_share * robot_val * labor_frac,
        wage_per_worker,
        T_capital_per_worker,
        T_AI_per_worker,
        T_robot_per_worker,
        T_total_per_worker: T_capital_per_worker + T_AI_per_worker + T_robot_per_worker
    };

    return result;
}
