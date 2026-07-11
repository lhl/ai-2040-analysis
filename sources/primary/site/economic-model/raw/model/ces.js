// CES (Constant Elasticity of Substitution) functions
// 2-input land CES, K-L CES, and task-level CES

// Two-input CES: Z = [s × X1^ρ + (1-s) × X2^ρ]^(1/ρ)
// X1 = land input, X2 = upstream aggregate
function ces2(X_land, X_agg, s, sigma) {
    X_land = Math.max(X_land, TINY);
    X_agg = Math.max(X_agg, TINY);
    s = Math.max(TINY, Math.min(s, 1.0 - TINY));
    if (Math.abs(sigma - 1.0) < 1e-10) {
        return Math.pow(X_land, s) * Math.pow(X_agg, 1.0 - s);
    }
    var rho = (sigma - 1.0) / sigma;
    var term1 = s * Math.pow(X_land, rho);
    var term2 = (1.0 - s) * Math.pow(X_agg, rho);
    return Math.pow(term1 + term2, 1.0 / rho);
}

// Marginal product of land input in a 2-input CES: dZ/dX_land = s × (X_land)^(ρ-1) × Z^(1-ρ)
function ces2_dZ_dXland(Z, X_land, s, sigma) {
    Z = Math.max(Z, TINY);
    X_land = Math.max(X_land, TINY);
    s = Math.max(TINY, Math.min(s, 1.0 - TINY));
    if (Math.abs(sigma - 1.0) < 1e-10) {
        return s * Z / X_land;
    }
    var rho = (sigma - 1.0) / sigma;
    return s * Math.pow(X_land, rho - 1.0) * Math.pow(Z, 1.0 - rho);
}

// Marginal product of upstream aggregate: dZ/dX_agg = (1-s) × (X_agg)^(ρ-1) × Z^(1-ρ)
function ces2_dZ_dXagg(Z, X_agg, s, sigma) {
    Z = Math.max(Z, TINY);
    X_agg = Math.max(X_agg, TINY);
    s = Math.max(TINY, Math.min(s, 1.0 - TINY));
    if (Math.abs(sigma - 1.0) < 1e-10) {
        return (1.0 - s) * Z / X_agg;
    }
    var rho = (sigma - 1.0) / sigma;
    return (1.0 - s) * Math.pow(X_agg, rho - 1.0) * Math.pow(Z, 1.0 - rho);
}

function cesKL(x, y, alpha, sigma) {
    x = Math.max(x, TINY);
    y = Math.max(y, TINY);
    alpha = Math.max(TINY, Math.min(alpha, 1.0 - TINY));

    if (Math.abs(sigma - 1.0) < 1e-10) {
        return Math.pow(x, alpha) * Math.pow(y, 1.0 - alpha);
    }

    const rho = (sigma - 1.0) / sigma;
    const term1 = alpha * Math.pow(x, rho);
    const term2 = (1.0 - alpha) * Math.pow(y, rho);
    return Math.pow(term1 + term2, 1.0 / rho);
}

// Derivative of cesKL wrt first input x (weight α)
// dQ/dx = Q^(1-ρ) × α × x^(ρ-1)
function dCesKL_dx(Q, x, alpha, sigma) {
    x = Math.max(x, TINY);
    Q = Math.max(Q, TINY);

    if (Math.abs(sigma - 1.0) < 1e-10) {
        return alpha * Q / x;
    }

    const rho = (sigma - 1.0) / sigma;
    return Math.pow(Q, 1.0 - rho) * alpha * Math.pow(x, rho - 1.0);
}

// Derivative of cesKL wrt second input y (weight 1-α)
// dQ/dy = Q^(1-ρ) × (1-α) × y^(ρ-1)
function dCesKL_dy(Q, y, alpha, sigma) {
    y = Math.max(y, TINY);
    Q = Math.max(Q, TINY);

    if (Math.abs(sigma - 1.0) < 1e-10) {
        return (1.0 - alpha) * Q / y;
    }

    const rho = (sigma - 1.0) / sigma;
    return Math.pow(Q, 1.0 - rho) * (1.0 - alpha) * Math.pow(y, rho - 1.0);
}

// ========================================
// TASK-BASED CES (continuum-of-tasks)
// ========================================
// Two-bucket approximation of the continuum: automated tasks [0, f] and non-automated tasks (f, 1]
// Within automated tasks: humans and AI/robots are perfect substitutes (additive)
// Across task types: CES with elasticity sigma_task
//
// L = (f · L_auto^ρ + (1-f) · L_non_auto^ρ)^(1/ρ)
// where L_auto = h_auto + M  (humans on auto tasks + machines)
//       L_non_auto = h_non   (humans only on non-auto tasks)
//       h_auto + h_non = H   (human labor constraint)
//
// The solver finds the human split that equalizes marginal products across buckets.

// Compute task-based CES given human allocation
// h_non = humans on non-automatable tasks
// H = total humans, M = total machine HEs, f = frontier (fraction automatable), sigma = across-task elasticity
function taskCES(h_non, H, M, f, sigma) {
    // Full automation: no non-auto bucket, just L = L_auto
    if (f >= 1.0 - 1e-6) {
        return Math.max(TINY, H + M);
    }
    f = Math.max(1e-9, Math.min(f, 1.0 - 1e-6));
    h_non = Math.max(TINY, Math.min(h_non, H - TINY));
    var h_auto = H - h_non;
    var L_auto = Math.max(TINY, h_auto + M);
    var L_non = Math.max(TINY, h_non);

    if (Math.abs(sigma - 1.0) < 1e-10) {
        // Cobb-Douglas limit
        return Math.pow(L_auto, f) * Math.pow(L_non, 1.0 - f);
    }

    var rho = (sigma - 1.0) / sigma;
    var term_auto = f * Math.pow(L_auto, rho);
    var term_non = (1.0 - f) * Math.pow(L_non, rho);
    return Math.pow(Math.max(TINY, term_auto + term_non), 1.0 / rho);
}

// Solve for optimal human allocation across task buckets
// Returns { h_non, h_auto, L_auto, L_non, L_total }
function solveTaskAllocation(H, M, f, sigma) {
    // Full automation: all tasks automatable, all humans go to auto bucket
    if (f >= 1.0 - 1e-6) {
        var L_all = Math.max(TINY, H + M);
        return { h_non: 0, h_auto: H, L_auto: L_all, L_non: 0, L_total: L_all };
    }
    f = Math.max(1e-9, Math.min(f, 1.0 - 1e-6));
    if (H <= 0) {
        return { h_non: TINY, h_auto: 0, L_auto: Math.max(TINY, M), L_non: TINY, L_total: taskCES(TINY, TINY * 2, M, f, sigma) };
    }

    var rho = (sigma - 1.0) / sigma;

    // FOC: f · (h_auto + M)^(ρ-1) = (1-f) · h_non^(ρ-1)
    // With h_auto = H - h_non:
    // f · (H - h_non + M)^(ρ-1) = (1-f) · h_non^(ρ-1)

    if (Math.abs(sigma - 1.0) < 1e-10) {
        // Cobb-Douglas: FOC gives f/L_auto = (1-f)/L_non
        // => h_non = (1-f) * (H + M) / 1  ... but need to solve properly
        // f/(H - h_non + M) = (1-f)/h_non
        // f * h_non = (1-f) * (H - h_non + M)
        // h_non * (f + 1 - f) = (1-f) * (H + M)
        // h_non = (1-f) * (H + M)
        var h_non_opt = Math.max(TINY, Math.min(H - TINY, (1.0 - f) * (H + M)));
        var h_auto_opt = H - h_non_opt;
        var L_a = Math.max(TINY, h_auto_opt + M);
        var L_n = Math.max(TINY, h_non_opt);
        return { h_non: h_non_opt, h_auto: h_auto_opt, L_auto: L_a, L_non: L_n, L_total: taskCES(h_non_opt, H, M, f, sigma) };
    }

    // General case: bisect on h_non ∈ (TINY, H - TINY)
    function foc(h_n) {
        var h_a = H - h_n;
        var L_a = h_a + M;
        // f · L_auto^(ρ-1) - (1-f) · h_non^(ρ-1) = 0
        var lhs = f * Math.pow(Math.max(TINY, L_a), rho - 1.0);
        var rhs = (1.0 - f) * Math.pow(Math.max(TINY, h_n), rho - 1.0);
        return lhs - rhs;
    }

    var h_non_opt;
    var foc_lo = foc(TINY);
    var foc_hi = foc(H - TINY);

    if (foc_lo * foc_hi < 0) {
        // Use relative tolerance bisection — absolute FOC values span many orders of magnitude
        var _lo = TINY, _hi = H - TINY;
        for (var _bi = 0; _bi < 80; _bi++) {
            var _mid = (_lo + _hi) / 2;
            if (foc(_mid) * foc(_lo) <= 0) _hi = _mid; else _lo = _mid;
            if ((_hi - _lo) / Math.max(1, _lo) < 1e-10) break;
        }
        h_non_opt = (_lo + _hi) / 2;
    } else {
        // No interior solution — corner case
        // If foc(TINY) > 0: marginal product of non-auto > auto even at minimum allocation → put everyone on non-auto
        // If foc(TINY) < 0: opposite
        h_non_opt = Math.abs(foc_lo) < Math.abs(foc_hi) ? TINY : H - TINY;
    }

    h_non_opt = Math.max(TINY, Math.min(H - TINY, h_non_opt));
    var h_auto_final = H - h_non_opt;
    var L_auto_final = Math.max(TINY, h_auto_final + M);
    var L_non_final = Math.max(TINY, h_non_opt);

    return {
        h_non: h_non_opt,
        h_auto: h_auto_final,
        L_auto: L_auto_final,
        L_non: L_non_final,
        L_total: taskCES(h_non_opt, H, M, f, sigma)
    };
}

// Marginal products for task-based CES
// dL/dH_non = ∂L/∂L_non × 1 (human on non-auto task)
// dL/dH_auto = ∂L/∂L_auto × 1 (human on auto task)
// dL/dM = ∂L/∂L_auto × 1 (machine on auto task)
// At optimum, dL/dH_non = dL/dH_auto (that's what we solved for)
function taskCES_dL_dLauto(L_total, L_auto, f, sigma) {
    L_total = Math.max(TINY, L_total);
    L_auto = Math.max(TINY, L_auto);
    if (Math.abs(sigma - 1.0) < 1e-10) {
        return f * L_total / L_auto;
    }
    var rho = (sigma - 1.0) / sigma;
    return f * Math.pow(L_auto, rho - 1.0) * Math.pow(L_total, 1.0 - rho);
}

function taskCES_dL_dLnon(L_total, L_non, f, sigma) {
    L_total = Math.max(TINY, L_total);
    L_non = Math.max(TINY, L_non);
    if (Math.abs(sigma - 1.0) < 1e-10) {
        return (1.0 - f) * L_total / L_non;
    }
    var rho = (sigma - 1.0) / sigma;
    return (1.0 - f) * Math.pow(L_non, rho - 1.0) * Math.pow(L_total, 1.0 - rho);
}

// ========================================
// ORIGINAL CES TASK AGGREGATOR (kept for L_eff level which still uses share-weighted CES)
// ========================================

// CES task aggregator (used for labor nests — uses μ^(1/σ) weights)
function cesTaskAgg(x, y, mu, sigma) {
    x = Math.max(x, TINY);
    y = Math.max(y, TINY);
    mu = Math.max(TINY, Math.min(mu, 1.0 - TINY));

    if (Math.abs(sigma - 1.0) < 1e-10) {
        // Cobb-Douglas limit
        return Math.pow(x, mu) * Math.pow(y, 1.0 - mu);
    }

    const rho = (sigma - 1.0) / sigma;
    const term1 = Math.pow(mu, 1.0 / sigma) * Math.pow(x, rho);
    const term2 = Math.pow(1.0 - mu, 1.0 / sigma) * Math.pow(y, rho);
    return Math.pow(term1 + term2, 1.0 / rho);
}

// Derivative wrt first input (weight mu)
function dQdxFirst(Q, x, mu, sigma) {
    x = Math.max(x, TINY);
    Q = Math.max(Q, TINY);
    mu = Math.max(TINY, Math.min(mu, 1.0 - TINY));

    if (Math.abs(sigma - 1.0) < 1e-10) {
        return mu * Q / x;
    }

    const rho = (sigma - 1.0) / sigma;
    return Math.pow(Q, 1.0 - rho) * Math.pow(mu, 1.0 / sigma) * Math.pow(x, rho - 1.0);
}

// Derivative wrt second input (weight 1-mu)
function dQdySecond(Q, y, mu, sigma) {
    y = Math.max(y, TINY);
    Q = Math.max(Q, TINY);
    mu = Math.max(TINY, Math.min(mu, 1.0 - TINY));

    if (Math.abs(sigma - 1.0) < 1e-10) {
        return (1.0 - mu) * Q / y;
    }

    const rho = (sigma - 1.0) / sigma;
    return Math.pow(Q, 1.0 - rho) * Math.pow(1.0 - mu, 1.0 / sigma) * Math.pow(y, rho - 1.0);
}
