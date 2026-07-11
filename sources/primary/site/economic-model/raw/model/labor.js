// Labor supply, LFP model, UBI computation, and endogenous labor solvers

// Compute average wage: w̄ = w_c × ℓ_c + w_p × (1 - ℓ_c)
function computeAverageWage(wc, wp, ell_c) {
    return wc * ell_c + wp * (1.0 - ell_c);
}

// Legacy labor supply function (used when distribution mode is off)
function laborSupply(B, wbar, psi, workingAgePop) {
    const L_uncapped = B * Math.pow(Math.max(wbar, TINY), 1.0 / psi);
    return Math.min(L_uncapped, workingAgePop);
}

// Legacy calibration (used when distribution mode is off)
function calibrateLaborSupplyB(L_0, wbar_0, psi) {
    return L_0 / Math.pow(Math.max(wbar_0, TINY), 1.0 / psi);
}

// ---- LFP model: single logistic with wage and UBI shifts ----
//
// LFP = 1 / (1 + exp(-z))
// z = z_baseline + z_wage + z_ubi
//
// z_baseline: calibrated so LFP = lfp_target at base-year conditions
// z_wage: β_w × ln(best_wage / base_wage) — shifts left when wages drop
// z_ubi: -β_u × ln(1 + UBI / base_wage) — shifts left when UBI is generous
//
// Both wage and UBI effects are LOG in $: a doubling of either shifts LFP
// by the same amount regardless of absolute $ level. This avoids the
// pathological "LFP crashes to 0 at extreme UBI levels" behavior of the
// previous linear form, and matches the way labor-supply elasticities
// are typically expressed (% / log-point).
//
// At base year (wage = base, UBI = 0): z = z_baseline → LFP = lfp_target
// Wages crash to 1% of base: z_wage = β_w × ln(0.01) = -4.6 × β_w → LFP drops hard
// UBI = base_wage: z_ubi = -β_u × ln(2) ≈ -0.69 × β_u → modest LFP drop
// UBI = 100× base_wage: z_ubi = -β_u × ln(101) ≈ -4.6 × β_u → bigger but bounded

function computeLFP(wbar, wbar0, ubi_per_person, params) {
    var lfp_target = params.lfp_target || 0.62;
    var beta_w = params.beta_w || 0.4;   // wage sensitivity (log-elasticity)
    var beta_u = params.beta_u || 1.5;   // UBI sensitivity (log-elasticity)

    // z_baseline: solve 1/(1+exp(-z)) = lfp_target → z = ln(lfp_target/(1-lfp_target))
    var z_baseline = Math.log(lfp_target / (1 - lfp_target));

    // z_wage: based on best available wage vs base-year wage
    var wage_ratio = Math.max(wbar, 1) / Math.max(wbar0, 1);
    var z_wage = beta_w * Math.log(Math.max(wage_ratio, 1e-10));

    // z_ubi: log of UBI generosity relative to base-year wage (+1 so UBI=0 → 0).
    var z_ubi = 0;
    if (ubi_per_person > 0 && wbar0 > 0) {
        z_ubi = -beta_u * Math.log(1 + ubi_per_person / wbar0);
    }

    var z = z_baseline + z_wage + z_ubi;
    return 1.0 / (1.0 + Math.exp(-z));
}

// Legacy wrappers (keep for backward compatibility)
function lfpBaselineCurve(w_multiple, lfp_target, logistic_s) {
    var shift = Math.log(1.0 / lfp_target - 1.0) / logistic_s;
    var z = logistic_s * (Math.log(Math.max(w_multiple, TINY)) - shift);
    return 1.0 / (1.0 + Math.exp(-z));
}
function lfpUBIDampener(ubi_per_person, wbar, k_ubi) {
    if (ubi_per_person <= 0 || wbar <= 0) return 1.0;
    return Math.exp(-k_ubi * ubi_per_person / wbar);
}

// Compute the citizen dividend PER ADULT from the equilibrium result
// (region-aware). The denominator workingAgePop is the region's adult (16+ /
// working-age) population series for that year (e.g. US 270.7M in 2025 →
// 314.3M in 2040), so ubi_per_person is "$ per adult" in the story's
// convention — the transfers chart plots it directly.
// When ubi_use_cap_trade is true, the dividend pool is the region's treaty
// share of the WORLD cap-and-trade permit revenue (PERMIT_REVENUE_SPLIT ×
// world revenue, fed through from assets/app.js; lagged by one year during
// growth model simulation, current year for distribution). The WHOLE pool
// (AI + robot permits) pays out the region's single domestic dividend
// fraction — ubi_share, the editable per-region "Citizen-dividend allocation
// shares" series (story: 25% → 50% → 65% at 2032/2035/2040 for all three
// regions). This replaced the earlier split where AI permits paid ubi_share
// and robot permits paid a separate fixed 10%→20% schedule (the old
// UBI_FRACTION_ROBOT in this file).
// RoW additionally receives the US + China foreign-aid contributions
// (_current_foreign_aid_in / _lagged_foreign_aid_in, computed in app.js as
// donor treaty share × donor foreign-aid fraction) on top of its own
// domestic pool. Donor pools are NOT reduced here — their domestic and
// foreign-aid fractions are separate slices of the same treaty share, so as
// long as domestic + foreign-aid ≤ 1 there is no double-count.
// When false, uses naive flat taxes on capital/AI/robot income.
function computeUBIPerPerson(year, eqResult, params, workingAgePop) {
    var d_ubi_start = params.dist_ubi_start_year || 9999;
    if (year < d_ubi_start) return 0;

    var isUS = typeof isUSMode === 'function' && isUSMode();
    var isChina = typeof isChinaMode === 'function' && isChinaMode();
    // Pick the 16-year share series for this region; fall back to the legacy
    // scalar (params.dist_ubi_share_world) or zero if a series isn't present.
    var _series = isUS ? params.dist_ubi_share_us :
                  isChina ? params.dist_ubi_share_china :
                  (params.dist_ubi_share_row || params.dist_ubi_share_world);
    var ubi_share;
    if (Array.isArray(_series)) {
        var _idx = Math.max(0, Math.min(_series.length - 1, (year || 2025) - 2025));
        ubi_share = _series[_idx] || 0;
    } else {
        ubi_share = (typeof _series === 'number') ? _series : 0;
    }

    var T_total;
    if (params.dist_ubi_use_cap_trade || params.ubi_use_cap_trade) {
        // Cap-and-trade citizen dividend: region's treaty share of the WORLD
        // permit revenue × the region's domestic dividend fraction, plus (RoW
        // only) the incoming US + China foreign aid.
        // During growth model: _lagged_* (t-1 values)
        // During distribution: _current_* (current year)
        var permit_total = params._current_cap_trade_tax != null ? params._current_cap_trade_tax : (params._lagged_cap_trade_tax || 0);
        var aid_in       = params._current_foreign_aid_in != null ? params._current_foreign_aid_in : (params._lagged_foreign_aid_in || 0);
        var pool = permit_total * ubi_share + aid_in;
        return pool / Math.max(workingAgePop, 1);
    } else {
        // Naive flat taxes on factor incomes
        var d_tau_k = params.dist_tau_k || 0;
        var d_tau_AI = params.dist_tau_AI || 0;
        var d_tau_R = params.dist_tau_R || 0;
        T_total = d_tau_k * eqResult.r * eqResult.K_Y +
                  d_tau_AI * eqResult.qc * eqResult.AI_cog +
                  d_tau_R * eqResult.qr * eqResult.R_phys;
    }
    return T_total * ubi_share / Math.max(workingAgePop, 1);
}

// Solve for predicted output WITH endogenous labor supply
// Outer loop: iterate on Y until production function holds
// Inner loop: iterate on L until labor supply converges
function solveYearWithPredictedOutputAndEndogenousLabor(row, params, A, B, workingAgePop, Y_guess, _unused, maxOuterIter, maxInnerIter, tol) {
    maxOuterIter = maxOuterIter || 10;
    maxInnerIter = maxInnerIter || 8;
    tol = tol || 1e-3;
    var useLFP = params.wbar0 != null;
    var damp = params.labor_damp || 0.5;
    var Y = Y_guess;

    for (var outerIter = 0; outerIter < maxOuterIter; outerIter++) {
        var L = row.H_data || workingAgePop * 0.6;

        for (var innerIter = 0; innerIter < maxInnerIter; innerIter++) {
            var rowWithYL = Object.assign({}, row, { Y: Y, H_cog: L, H_phys: L });
            var result = solveMuOneYear(rowWithYL, params);
            var wbar = computeAverageWage(result.wc, result.wp, result.ell_c);

            var L_new;
            if (useLFP) {
                var merged = Object.assign({}, row, result);
                var ubi = computeUBIPerPerson(row.year, merged, params, workingAgePop);
                var lfp = Math.max(0, computeLFP(wbar, params.wbar0, ubi, params));
                L_new = Math.min(lfp * workingAgePop, workingAgePop);
            } else {
                L_new = laborSupply(B, wbar, params.psi, workingAgePop);
            }

            if (Math.abs(L_new - L) / Math.max(L, TINY) < tol) {
                L = L_new;
                break;
            }
            L = (1 - damp) * L + damp * L_new;
        }

        var rowWithYL2 = Object.assign({}, row, { Y: Y, H_cog: L, H_phys: L });
        var result2 = solveMuOneYear(rowWithYL2, params);
        var K = row.K;  // Use total capital, consistent with pricesGivenMuAndZ
        var L_eff = result2.L_eff;
        var Y_pred = productionFunction(A, K, L_eff, params.alpha, params.sigma_K, params.K0_base, params.Leff0_base);

        var relError = Math.abs(Y_pred - Y) / Math.max(Y, TINY);
        if (relError < tol) {
            var finalRow = Object.assign({}, row, { Y: Y_pred, H_cog: L, H_phys: L });
            var finalResult = solveMuOneYear(finalRow, params);
            finalResult.Y_predicted = Y_pred;
            finalResult.Y_forecast = row.Y;
            finalResult.L_endogenous = L;
            finalResult.wbar = computeAverageWage(finalResult.wc, finalResult.wp, finalResult.ell_c);
            finalResult.effective_wage = finalResult.wbar;
            finalResult.participation_rate = L / workingAgePop;
            if (useLFP) {
                var mergedFinal = Object.assign({}, row, finalResult);
                finalResult.ubi_per_person = computeUBIPerPerson(row.year, mergedFinal, params, workingAgePop);
            }
            return finalResult;
        }
        Y = 0.5 * Y + 0.5 * Y_pred;
    }

    var finalRow2 = Object.assign({}, row, { Y: Y, H_cog: L, H_phys: L });
    var finalResult2 = solveMuOneYear(finalRow2, params);
    finalResult2.Y_predicted = Y;
    finalResult2.Y_forecast = row.Y;
    finalResult2.L_endogenous = L;
    finalResult2.wbar = computeAverageWage(finalResult2.wc, finalResult2.wp, finalResult2.ell_c);
    finalResult2.effective_wage = finalResult2.wbar;
    finalResult2.participation_rate = L / workingAgePop;
    finalResult2.Y_converged = false;
    if (useLFP) {
        var mergedFinal2 = Object.assign({}, row, finalResult2);
        finalResult2.ubi_per_person = computeUBIPerPerson(row.year, mergedFinal2, params, workingAgePop);
    }
    return finalResult2;
}

function solveWithEndogenousLabor(row, params, B, workingAgePop, _unused, maxIter, tol) {
    maxIter = maxIter || 10;
    tol = tol || 1e-3;
    var useLFP = params.wbar0 != null;
    var damp = params.labor_damp || 0.5;

    var L = row.H_data || workingAgePop * 0.6;

    for (var iter = 0; iter < maxIter; iter++) {
        var rowWithL = Object.assign({}, row, { H_cog: L, H_phys: L });
        var result = solveMuOneYear(rowWithL, params);
        var wbar = computeAverageWage(result.wc, result.wp, result.ell_c);

        var L_new;
        if (useLFP) {
            var merged = Object.assign({}, row, result);
            var ubi = computeUBIPerPerson(row.year, merged, params, workingAgePop);
            var lfp = Math.max(0, computeLFP(wbar, params.wbar0, ubi, params));
            L_new = Math.min(lfp * workingAgePop, workingAgePop);
        } else {
            L_new = laborSupply(B, wbar, params.psi, workingAgePop);
        }

        if (Math.abs(L_new - L) / Math.max(L, TINY) < tol) {
            L = L_new;
            break;
        }
        L = (1 - damp) * L + damp * L_new;
    }

    // Final solve with converged L
    var finalRow = Object.assign({}, row, { H_cog: L, H_phys: L });
    var finalResult = solveMuOneYear(finalRow, params);
    finalResult.L_endogenous = L;
    finalResult.wbar = computeAverageWage(finalResult.wc, finalResult.wp, finalResult.ell_c);
    finalResult.effective_wage = finalResult.wbar;
    finalResult.participation_rate = L / workingAgePop;
    if (useLFP) {
        var mergedFinal = Object.assign({}, row, finalResult);
        finalResult.ubi_per_person = computeUBIPerPerson(row.year, mergedFinal, params, workingAgePop);
    }
    return finalResult;
}
