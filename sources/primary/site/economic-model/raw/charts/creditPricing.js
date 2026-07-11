// CO2 credit pricing — DAC-anchored.
//
// CO2 credit price ($/tCO2): 2025 ≈ $600 (Climeworks Mammoth, IEA), declining
// via DOE Carbon Negative Shot trajectory to ~$30/tCO2 by 2040 (BOTEC floor:
// 0.5 MWh/tCO2 × ~$13/MWh singularity-cheap energy + ~$25/tCO2 plant capex,
// storage, O&M).
//
// Why not tree planting? Trees cap at ~5 GtCO2/yr (peak) using ~4 % of
// Earth's land — only 13 % of current emissions. They saturate to ~0 net
// after ~30 years. For permanent drawdown of ~500 GtCO2 of legacy CO2 in
// any meaningful timeframe, only DAC (or BECCS, similar economics) can scale.
// Compliance markets (EU ETS, CA, China) are NOT priced by removal cost —
// they're cap-and-trade allowance markets at the marginal-abatement price,
// which is decoupled from physical removal.
//
// Heat / albedo externalities: removed entirely. Even at the most aggressive
// MCB-anchored pricing (~$10M/TW/yr) waste heat externality is 5,000-50,000×
// smaller than CO2 ($66/MWh fossil hit) at any plausible 2025-2040 scale.
//
// Computed by log-linear interpolation between user-set anchor years.

var CreditPricing = (function() {

    function readNum(id, fallback) {
        var el = document.getElementById(id);
        if (!el) return fallback;
        var v = parseFloat(el.value);
        return isFinite(v) ? v : fallback;
    }

    function getCO2Anchors() {
        return [
            [2025, readNum('credit_co2_2025', 600)],
            [2030, readNum('credit_co2_2030', 250)],
            [2035, readNum('credit_co2_2035', 100)],
            [2040, readNum('credit_co2_2040',  30)]
        ];
    }

    function logLerp(year, anchors) {
        if (year <= anchors[0][0]) return anchors[0][1];
        if (year >= anchors[anchors.length - 1][0]) return anchors[anchors.length - 1][1];
        for (var i = 0; i < anchors.length - 1; i++) {
            var y1 = anchors[i][0], c1 = anchors[i][1];
            var y2 = anchors[i+1][0], c2 = anchors[i+1][1];
            if (year >= y1 && year <= y2) {
                var t = (year - y1) / (y2 - y1);
                if (c1 <= 0 || c2 <= 0) return c1 + t * (c2 - c1);
                return c1 * Math.pow(c2 / c1, t);
            }
        }
        return anchors[anchors.length - 1][1];
    }

    return {
        // $/tCO2 — DAC trajectory (anchors interpolated log-linearly).
        co2PriceForYear: function(year) {
            return logLerp(year, getCO2Anchors());
        },
        getCO2Anchors: getCO2Anchors
    };
})();

if (typeof window !== 'undefined') window.CreditPricing = CreditPricing;
