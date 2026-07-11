// Production functions, TFP calibration, and predicted output solver

// ========================================
// OUTPUT PREDICTION FUNCTIONS
// ========================================

// Production function: CES or Cobb-Douglas at top level
// When σ_K ≈ 1: Cobb-Douglas Y = A × K^α × L_eff^(1-α)
// When σ_K ≠ 1: CES Y = A × cesKL(K/K₀, L_eff/L₀, α, σ_K)
function productionFunction(A, K_input, L_eff, alpha, sigma_K, K0_base, Leff0_base) {
    sigma_K = sigma_K || 1.0;
    if (Math.abs(sigma_K - 1.0) < 1e-10) {
        return A * Math.pow(K_input, alpha) * Math.pow(L_eff, 1.0 - alpha);
    }
    // Normalize by base-year values so CES share = α at base year
    const K_norm = (K0_base > 0) ? K_input / K0_base : K_input;
    const L_norm = (Leff0_base > 0) ? L_eff / Leff0_base : L_eff;
    return A * cesKL(K_norm, L_norm, alpha, sigma_K);
}

// Full production function (trust layer removed — sub-100% automation frontier
// now handles residual human labor via the CES labor nest directly).
// Land is consumption-side, not in the production function.
function productionFunctionFull(A, K_input, L_eff, alpha, sigma_K, K0_base, Leff0_base) {
    return productionFunction(A, K_input, L_eff, alpha, sigma_K, K0_base, Leff0_base);
}

// Calibrate TFP (A) from base year data
// CES with normalization: A = Y / cesKL(K/K₀, L_eff/L₀, α, σ_K)
// Cobb-Douglas: A = Y / (K^α × L_eff^(1-α))
function calibrateTFP(Y, K_input, L_eff, alpha, sigma_K, K0_base, Leff0_base) {
    sigma_K = sigma_K || 1.0;
    if (Math.abs(sigma_K - 1.0) < 1e-10) {
        return Y / (Math.pow(K_input, alpha) * Math.pow(L_eff, 1.0 - alpha));
    }
    const K_norm = (K0_base > 0) ? K_input / K0_base : K_input;
    const L_norm = (Leff0_base > 0) ? L_eff / Leff0_base : L_eff;
    return Y / cesKL(K_norm, L_norm, alpha, sigma_K);
}

// Helper: evaluate Y_pred for a given Y guess
function _evalYpred(Y, row, params, A) {
    var rowWithY = Object.assign({}, row, { Y: Y });
    var result = solveMuOneYear(rowWithY, params);
    var K = row.K;
    var L_eff = result.L_eff;

    return {
        Y_pred: productionFunction(A, K, L_eff, params.alpha, params.sigma_K, params.K0_base, params.Leff0_base),
        result: result
    };
}

// Solve for predicted output in one year using fixed-point iteration
// Falls back to bisection if fixed-point doesn't converge
function solveYearWithPredictedOutput(row, params, A, Y_guess, _unused, maxIter, tol) {
    maxIter = maxIter || 60;
    tol = tol || 1e-4;
    var Y = Y_guess;

    // Phase 1: damped fixed-point iteration
    for (var iter = 0; iter < 30; iter++) {
        var ev = _evalYpred(Y, row, params, A);
        var Y_pred = ev.Y_pred;

        var relError = Math.abs(Y_pred - Y) / Math.max(Y, TINY);
        if (relError < tol) {
            var finalRow = Object.assign({}, row, { Y: Y_pred });
            var finalResult = solveMuOneYear(finalRow, params);
            finalResult.Y_predicted = Y_pred;
            finalResult.Y_forecast = row.Y;
            return finalResult;
        }

        // Gentle damping to avoid overshooting
        var damp = relError > 1.0 ? 0.2 : (relError > 0.3 ? 0.3 : 0.5);
        Y = (1.0 - damp) * Y + damp * Y_pred;
    }

    // Phase 2: bisection on f(Y) = Y_pred(Y) - Y
    // Find bracket [lo, hi] where f changes sign
    var lo = Y_guess * 0.01;
    var hi = Y_guess * 100;
    var f_lo = _evalYpred(lo, row, params, A).Y_pred - lo;
    var f_hi = _evalYpred(hi, row, params, A).Y_pred - hi;

    // Expand bracket if needed
    for (var b = 0; b < 10 && f_lo * f_hi > 0; b++) {
        lo *= 0.1;
        hi *= 10;
        f_lo = _evalYpred(lo, row, params, A).Y_pred - lo;
        f_hi = _evalYpred(hi, row, params, A).Y_pred - hi;
    }

    if (f_lo * f_hi <= 0) {
        // Bisection
        for (var bi = 0; bi < 60; bi++) {
            var mid = Math.sqrt(lo * hi); // geometric midpoint (better for log-scale)
            var f_mid = _evalYpred(mid, row, params, A).Y_pred - mid;
            if (Math.abs(f_mid) / Math.max(mid, TINY) < tol) {
                Y = mid;
                break;
            }
            if (f_lo * f_mid <= 0) {
                hi = mid;
                f_hi = f_mid;
            } else {
                lo = mid;
                f_lo = f_mid;
            }
        }
        Y = Math.sqrt(lo * hi);
    }

    var finalRow2 = Object.assign({}, row, { Y: Y });
    var finalResult2 = solveMuOneYear(finalRow2, params);
    var ev2 = _evalYpred(Y, row, params, A);
    finalResult2.Y_predicted = ev2.Y_pred;
    finalResult2.Y_forecast = row.Y;
    // Mark as converged if bisection got close
    if (Math.abs(ev2.Y_pred - Y) / Math.max(Y, TINY) > tol * 10) {
        finalResult2.Y_converged = false;
    }
    return finalResult2;
}
