// Interpolation functions for scenario widget
// Supports linear, exponential, sigmoid, and smooth (PCHIP) interpolation between anchor points

/**
 * Linear interpolation between anchor points
 * @param {Array} anchors - [{year: number, value: number}, ...]
 * @param {Array} targetYears - [2025, 2026, ..., 2040]
 * @returns {Array} - Interpolated values for each target year
 */
function interpolateLinear(anchors, targetYears) {
    if (!anchors || anchors.length === 0) return targetYears.map(function() { return 0; });
    if (anchors.length === 1) return targetYears.map(function() { return anchors[0].value; });

    // Sort anchors by year
    anchors = anchors.slice().sort(function(a, b) { return a.year - b.year; });

    return targetYears.map(function(year) {
        // Clamp to bounds
        if (year <= anchors[0].year) return anchors[0].value;
        if (year >= anchors[anchors.length - 1].year) return anchors[anchors.length - 1].value;

        // Find surrounding anchors
        for (var i = 0; i < anchors.length - 1; i++) {
            if (year >= anchors[i].year && year <= anchors[i + 1].year) {
                var t = (year - anchors[i].year) / (anchors[i + 1].year - anchors[i].year);
                return anchors[i].value + t * (anchors[i + 1].value - anchors[i].value);
            }
        }
        return anchors[anchors.length - 1].value;
    });
}

/**
 * Exponential interpolation (constant growth rate between anchors)
 * @param {Array} anchors - [{year: number, value: number}, ...]
 * @param {Array} targetYears - [2025, 2026, ..., 2040]
 * @returns {Array} - Interpolated values for each target year
 */
function interpolateExponential(anchors, targetYears) {
    if (!anchors || anchors.length === 0) return targetYears.map(function() { return 0; });
    if (anchors.length === 1) return targetYears.map(function() { return anchors[0].value; });

    anchors = anchors.slice().sort(function(a, b) { return a.year - b.year; });

    return targetYears.map(function(year) {
        if (year <= anchors[0].year) return anchors[0].value;
        if (year >= anchors[anchors.length - 1].year) return anchors[anchors.length - 1].value;

        for (var i = 0; i < anchors.length - 1; i++) {
            if (year >= anchors[i].year && year <= anchors[i + 1].year) {
                var v0 = anchors[i].value;
                var v1 = anchors[i + 1].value;
                var y0 = anchors[i].year;
                var y1 = anchors[i + 1].year;

                // Handle zero/negative values gracefully - fall back to linear
                if (v0 <= 0 || v1 <= 0) {
                    var t = (year - y0) / (y1 - y0);
                    return v0 + t * (v1 - v0);
                }

                // Exponential: v(t) = v0 * (v1/v0)^((year-y0)/(y1-y0))
                var t = (year - y0) / (y1 - y0);
                return v0 * Math.pow(v1 / v0, t);
            }
        }
        return anchors[anchors.length - 1].value;
    });
}

/**
 * Logarithmic interpolation: saturating curve that passes through endpoints.
 * General shape: v(τ) = v0 + (v1 - v0) · ln(1 + τ·k) / ln(1 + k),
 *   τ = (year-y0)/(y1-y0),  k = (e - 1) · steepness.
 * Properties:
 *   - τ=0 → v0, τ=1 → v1 (passes through anchors exactly for any k > 0).
 *   - For v1 > v0: concave growth (fast at start, plateau at end).
 *   - For v1 < v0: convex decay (fast initial drop, plateau at end).
 *   - steepness=1 (default) → k=e-1, denominator simplifies to 1.
 *   - steepness↓ → curve approaches linear.
 *   - steepness↑ → much steeper at start, flatter tail.
 * @param {Array} anchors - [{year: number, value: number}, ...]
 * @param {Array} targetYears - [2025, 2026, ..., 2040]
 * @param {number} steepness - Shape parameter (default 1.0, > 0)
 * @returns {Array} - Interpolated values for each target year
 */
function interpolateLogarithmic(anchors, targetYears, steepness) {
    if (!anchors || anchors.length === 0) return targetYears.map(function() { return 0; });
    if (anchors.length === 1) return targetYears.map(function() { return anchors[0].value; });

    anchors = anchors.slice().sort(function(a, b) { return a.year - b.year; });
    steepness = (steepness == null || steepness <= 0) ? 1.0 : steepness;
    var k = (Math.E - 1) * steepness;
    var denom = Math.log(1 + k);
    if (denom <= 1e-12) denom = 1e-12;  // safety for k → 0

    return targetYears.map(function(year) {
        if (year <= anchors[0].year) return anchors[0].value;
        if (year >= anchors[anchors.length - 1].year) return anchors[anchors.length - 1].value;

        for (var i = 0; i < anchors.length - 1; i++) {
            if (year >= anchors[i].year && year <= anchors[i + 1].year) {
                var v0 = anchors[i].value;
                var v1 = anchors[i + 1].value;
                var y0 = anchors[i].year;
                var y1 = anchors[i + 1].year;
                var t = (year - y0) / (y1 - y0);
                return v0 + (v1 - v0) * Math.log(1 + t * k) / denom;
            }
        }
        return anchors[anchors.length - 1].value;
    });
}

/**
 * Sigmoid (logistic) interpolation between anchor points.
 * S-curve transition that ALWAYS passes through anchor points exactly.
 * Uses a normalized sigmoid remapped so that f(y0)=v0 and f(y1)=v1.
 * When logScale is true, the S-curve operates in log-space (log-sigmoid).
 * @param {Array} anchors - [{year: number, value: number}, ...]
 * @param {Array} targetYears - [2025, 2026, ..., 2040]
 * @param {number} midpointYear - (unused, kept for API compat)
 * @param {number} steepness - Controls sharpness of S-curve (default 1.0, higher = sharper)
 * @param {boolean} logScale - If true, sigmoid in log-space
 * @returns {Array} - Interpolated values for each target year
 */
function interpolateSigmoid(anchors, targetYears, midpointYear, steepness, logScale) {
    if (!anchors || anchors.length === 0) return targetYears.map(function() { return 0; });
    if (anchors.length === 1) return targetYears.map(function() { return anchors[0].value; });

    anchors = anchors.slice().sort(function(a, b) { return a.year - b.year; });
    steepness = steepness || 1.0;

    // Detect if log-space is appropriate (all values positive)
    var useLog = logScale && anchors.every(function(a) { return a.value > 0; });

    return targetYears.map(function(year) {
        if (year <= anchors[0].year) return anchors[0].value;
        if (year >= anchors[anchors.length - 1].year) return anchors[anchors.length - 1].value;

        for (var i = 0; i < anchors.length - 1; i++) {
            if (year >= anchors[i].year && year <= anchors[i + 1].year) {
                var v0 = anchors[i].value;
                var v1 = anchors[i + 1].value;
                var y0 = anchors[i].year;
                var y1 = anchors[i + 1].year;

                // Normalized sigmoid that passes through endpoints exactly
                var segmentWidth = y1 - y0;
                var k = steepness * (6 / segmentWidth);
                var mid = (y0 + y1) / 2;

                var s0 = 1 / (1 + Math.exp(-k * (y0 - mid)));
                var s1 = 1 / (1 + Math.exp(-k * (y1 - mid)));
                var sRange = s1 - s0;
                var sRaw = 1 / (1 + Math.exp(-k * (year - mid)));
                var t = sRange > 1e-12 ? (sRaw - s0) / sRange : (year - y0) / segmentWidth;

                if (useLog && v0 > 0 && v1 > 0) {
                    // S-curve in log-space
                    var lv0 = Math.log(v0), lv1 = Math.log(v1);
                    return Math.exp(lv0 + (lv1 - lv0) * t);
                }
                return v0 + (v1 - v0) * t;
            }
        }
        return anchors[anchors.length - 1].value;
    });
}

/**
 * Core PCHIP evaluator — builds and evaluates a monotone cubic Hermite spline.
 * @param {number[]} xs - Sorted x values (anchor years)
 * @param {number[]} ys - Y values at each x
 * @param {number[]} targetXs - X values to evaluate at
 * @returns {number[]} - Interpolated values
 */
function _pchipEval(xs, ys, targetXs) {
    var n = xs.length;
    if (n < 2) return targetXs.map(function() { return ys[0] || 0; });

    // Compute slopes and intervals
    var h = [], d = [];
    for (var i = 0; i < n - 1; i++) {
        h.push(xs[i + 1] - xs[i]);
        if (h[i] <= 0) h[i] = 1e-12;
        d.push((ys[i + 1] - ys[i]) / h[i]);
    }

    // Compute tangent slopes (Fritsch-Carlson method for monotonicity)
    var m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (var i = 1; i < n - 1; i++) {
        if (d[i - 1] === 0 || d[i] === 0 || (d[i - 1] > 0) !== (d[i] > 0)) {
            m[i] = 0;
        } else {
            var w1 = 2 * h[i] + h[i - 1];
            var w2 = h[i] + 2 * h[i - 1];
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
        }
    }

    // Evaluate at target points using cubic Hermite basis
    return targetXs.map(function(x) {
        if (x <= xs[0]) return ys[0];
        if (x >= xs[n - 1]) return ys[n - 1];

        // Binary search for interval
        var lo = 0, hi = n - 2;
        while (lo <= hi) {
            var mid2 = (lo + hi) >> 1;
            if (xs[mid2] <= x && x <= xs[mid2 + 1]) { lo = mid2; break; }
            if (x < xs[mid2]) hi = mid2 - 1; else lo = mid2 + 1;
        }
        var idx = lo;

        var t = (x - xs[idx]) / h[idx];
        var t2 = t * t, t3 = t2 * t;
        var h00 = 2 * t3 - 3 * t2 + 1;
        var h10 = t3 - 2 * t2 + t;
        var h01 = -2 * t3 + 3 * t2;
        var h11 = t3 - t2;
        return h00 * ys[idx] + h10 * h[idx] * m[idx] + h01 * ys[idx + 1] + h11 * h[idx] * m[idx + 1];
    });
}

/**
 * Smooth (PCHIP) interpolation — monotone cubic Hermite spline.
 * Passes through all anchor points with a smooth, shape-preserving curve.
 * No overshoot. When logScale is true, operates in log-space for
 * data spanning orders of magnitude.
 * @param {Array} anchors - [{year: number, value: number}, ...]
 * @param {Array} targetYears - [2025, 2026, ..., 2040]
 * @param {boolean} logScale - If true, PCHIP in log-space (values must be > 0)
 * @returns {Array} - Interpolated values for each target year
 */
function interpolateSmooth(anchors, targetYears, logScale) {
    if (!anchors || anchors.length === 0) return targetYears.map(function() { return 0; });
    if (anchors.length === 1) return targetYears.map(function() { return anchors[0].value; });

    anchors = anchors.slice().sort(function(a, b) { return a.year - b.year; });

    var xs = anchors.map(function(a) { return a.year; });
    var ys = anchors.map(function(a) { return a.value; });

    // Use log-space if requested and all values are positive
    var useLog = logScale && ys.every(function(v) { return v > 0; });

    if (useLog) {
        var logYs = ys.map(function(v) { return Math.log(v); });
        var logResult = _pchipEval(xs, logYs, targetYears);
        return logResult.map(function(v) { return Math.exp(v); });
    }

    return _pchipEval(xs, ys, targetYears);
}

/**
 * Master interpolation dispatcher
 * @param {Array} anchors - Anchor points [{year, value}, ...]
 * @param {Array} targetYears - Years to interpolate
 * @param {string} method - 'linear', 'exponential', 'sigmoid', 'smooth'
 * @param {Object} options - Additional options (steepness for sigmoid)
 * @returns {Array} - Interpolated values
 */
function interpolatePath(anchors, targetYears, method, options) {
    options = options || {};
    switch (method) {
        case 'exponential':
            return interpolateExponential(anchors, targetYears);
        case 'logarithmic':
            return interpolateLogarithmic(anchors, targetYears, options.steepness);
        case 'sigmoid':
            return interpolateSigmoid(anchors, targetYears, options.midpointYear, options.steepness, options.logScale);
        case 'smooth':
            return interpolateSmooth(anchors, targetYears, options.logScale);
        case 'linear':
        default:
            return interpolateLinear(anchors, targetYears);
    }
}
