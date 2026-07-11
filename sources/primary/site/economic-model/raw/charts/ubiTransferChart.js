// Chart 11: Citizen-dividend transfers (conditional)
// Shows per-adult (or region-total) annual transfers and wage income.
//
// Per-adult convention: the dividend lines divide by the region's adult
// (16+ / working-age) population for EACH YEAR — the same WorkingAgePop
// series computeUBIPerPerson (model/labor.js) divides by, e.g. US 270.7M in
// 2025 growing to 314.3M in 2040. The story's "$14.6M per US adult in 2040"
// is this convention. (An earlier version re-normalized to a constant 2024
// US 16+ pop of 275M, which overstated the 2040 dividend by ~14%.)
//   Wage Income line is per worker, not per adult.
//   Foreign-aid lines in donor views are per recipient (constant pool below).
//
// Two regimes on the same axes:
//   * Pre-policy years (year < dist_ubi_start_year, default 2032):
//     In US view, show US 2024 baselines for context:
//       - "US Transfers (2024 baseline)"    ~$11,300/16+ person  (≈$3.1T/275M)
//       - "US Foreign Aid (2024 baseline)"  ~$13/recipient       (≈$60B/4.65B)
//   * Policy years (year >= dist_ubi_start_year):
//       - "Citizen Dividend" — per adult (16+) in the region, that year.
//       - "Foreign Aid" — per recipient (world 16+ ex US ex China).
//     Wage Income spans all years (per worker).
//
// Display modes:
//   'perPerson' (default): y is $ per appropriate denominator (adult 16+,
//                          recipient, or worker). Shown as "Per adult".
//   'total'             : y is region-wide / global $ per year for that flow.

// US 16+ pop in 2024 — used only for the pre-policy US baseline lines.
var UBI_TRANSFER_US_16PLUS_POP = 275e6;

// Recipient pool for both donor regions' outgoing foreign aid: world 16+
// minus US 16+ minus China 16+ ≈ 4.65B (2024, constant — the RoW adult
// series is not available in donor-region views). In the RoW view the
// incoming-aid lines use RoW's own per-year WorkingAgePop instead.
var UBI_TRANSFER_FOREIGN_AID_RECIPIENT_POP = 4.65e9;

// US 2024 baselines for the pre-policy years.
//   Foreign aid: ~$60B federal aid budget ÷ ~4.65B recipient pool ≈ $13/recipient
//   Domestic transfers: ~$3.1T federal transfers ÷ ~275M US 16+ ≈ $11,300/person
var UBI_TRANSFER_US_BASELINE_FOREIGN_AID_PER_RECIPIENT = 13;
var UBI_TRANSFER_US_BASELINE_DOMESTIC_PER_PERSON       = 11300;

function createUbiTransferChart(results, years, params, mode, gwpBreakdown) {
    mode = (mode === 'total') ? 'total' : 'perPerson';
    var T = CHART_THEME.colors;

    var regionMode = (typeof getRegionMode === 'function') ? getRegionMode() : 'us';
    var isUS    = (regionMode === 'us');
    var isChina = (regionMode === 'china');
    var isRoW   = (regionMode === 'row');
    // World view needs no special-casing: ubi_per_person is already the world
    // pool / world adult (16+) pop, so per-adult numbers are global-blended.

    var foreignShareSeries = isUS    ? params.dist_ubi_share_us_foreign :
                             isChina ? params.dist_ubi_share_china_foreign :
                             null;

    var policyStart = params.dist_ubi_start_year || 9999;

    function totalTaxAt(i) {
        var r = results[i];
        if (!r) return 0;
        if (params.ubi_use_cap_trade || params.dist_ubi_use_cap_trade) {
            // Cap-trade mode: the region's treaty share of the WORLD permit
            // revenue (PERMIT_REVENUE_SPLIT × world cap-and-trade revenue —
            // set on the result rows in assets/app.js). Feeds the outgoing
            // foreign-aid lines; the Citizen Dividend line uses
            // ubi_per_person, which already applies the region's domestic
            // dividend fraction (and, for RoW, includes the incoming aid).
            return r._cap_trade_tax || 0;
        }
        var tk = params.dist_tau_k || 0, tA = params.dist_tau_AI || 0, tR = params.dist_tau_R || 0;
        return tk * (r.r || 0) * (r.K_Y || 0) +
               tA * (r.qc || 0) * (r.AI_cog || 0) +
               tR * (r.qr || 0) * (r.R_phys || 0);
    }

    // --- Per-line values: per-adult and total ---
    // Citizen Dividend. ubi_per_person (computeUBIPerPerson) is already the
    // region's dividend pool divided by that year's adult (16+) population,
    // so it is plotted directly — no re-normalization.
    var cdPerPerson = results.map(function(r) {
        if (!r) return 0;
        if ((r.year || 2025) < policyStart) return null;
        return r.ubi_per_person || 0;
    });
    var cdTotal = results.map(function(r, i) {
        if (!r) return 0;
        if ((r.year || 2025) < policyStart) return null;
        return (r.ubi_per_person || 0) * (r.WorkingAgePop || 0);
    });

    // Foreign Aid (per recipient = world 16+ ex US ex China;
    //              total = T × foreign_share)
    function faTotalAt(i) {
        if (!foreignShareSeries) return 0;
        var r = results[i]; if (!r) return 0;
        if ((r.year || 2025) < policyStart) return 0;
        var idx = Math.max(0, Math.min(foreignShareSeries.length - 1, (r.year || 2025) - 2025));
        return totalTaxAt(i) * (foreignShareSeries[idx] || 0);
    }
    var faPerPerson = results.map(function(r, i) {
        if (!r) return 0;
        if ((r.year || 2025) < policyStart) return null;
        return faTotalAt(i) / UBI_TRANSFER_FOREIGN_AID_RECIPIENT_POP;
    });
    var faTotal = results.map(function(r, i) {
        if (!r) return 0;
        if ((r.year || 2025) < policyStart) return null;
        return faTotalAt(i);
    });

    // Wage Income (per worker; total ≈ wage_per_worker × WAP)
    var wagePerPerson = results.map(function(r) { return r.wage_per_worker || 0; });
    var wageTotal = results.map(function(r) {
        return (r.wage_per_worker || 0) * (r.WorkingAgePop || 0);
    });

    var datasets = [];

    // --- Pre-policy US baselines (only in US view) ---
    if (isUS) {
        var preMask = results.map(function(r, i) {
            var year = (r && r.year) || (2025 + i);
            return (year < policyStart) ? 1 : null;
        });
        var baselineDomesticPP = preMask.map(function(m) {
            return (m == null) ? null : UBI_TRANSFER_US_BASELINE_DOMESTIC_PER_PERSON;
        });
        var baselineDomesticTotal = preMask.map(function(m) {
            return (m == null) ? null : UBI_TRANSFER_US_BASELINE_DOMESTIC_PER_PERSON * UBI_TRANSFER_US_16PLUS_POP;
        });
        var baselineForeignPP = preMask.map(function(m) {
            return (m == null) ? null : UBI_TRANSFER_US_BASELINE_FOREIGN_AID_PER_RECIPIENT;
        });
        var baselineForeignTotal = preMask.map(function(m) {
            return (m == null) ? null : UBI_TRANSFER_US_BASELINE_FOREIGN_AID_PER_RECIPIENT * UBI_TRANSFER_FOREIGN_AID_RECIPIENT_POP;
        });
        datasets.push(ds('US Transfers (2024 baseline)',
            (mode === 'total') ? baselineDomesticTotal : baselineDomesticPP,
            '#D97706', { dash: [2, 3] }));
        datasets.push(ds('US Foreign Aid (2024 baseline)',
            (mode === 'total') ? baselineForeignTotal : baselineForeignPP,
            '#3B82F6', { dash: [2, 3] }));
    }

    // --- Policy-era model lines ---
    if (params.ubi_use_cap_trade) {
        datasets.push(ds('Citizen Dividend',
            (mode === 'total') ? cdTotal : cdPerPerson,
            '#D97706'));
    } else {
        // Naive-tax mode: split CD across factor taxes. The T_*_per_worker
        // fields (model/solvers.js) are already tax revenue / WAP, i.e. per
        // adult under the same convention — plot directly.
        function cdFactorPerPerson(field) {
            return results.map(function(r) {
                if (!r) return 0;
                if ((r.year || 2025) < policyStart) return null;
                return r[field] || 0;
            });
        }
        function cdFactorTotal(field) {
            return results.map(function(r, i) {
                if (!r) return 0;
                if ((r.year || 2025) < policyStart) return null;
                return (r[field] || 0) * (r.WorkingAgePop || 0);
            });
        }
        if (params.tau_R > 0) {
            datasets.push(ds('Citizen Dividend (Robot Tax)',
                (mode === 'total') ? cdFactorTotal('T_robot_per_worker') : cdFactorPerPerson('T_robot_per_worker'),
                T.physical));
        }
        if (params.tau_AI > 0) {
            datasets.push(ds('Citizen Dividend (AI Tax)',
                (mode === 'total') ? cdFactorTotal('T_AI_per_worker') : cdFactorPerPerson('T_AI_per_worker'),
                T.purple));
        }
        if (params.tau_k > 0) {
            datasets.push(ds('Citizen Dividend (Capital Tax)',
                (mode === 'total') ? cdFactorTotal('T_capital_per_worker') : cdFactorPerPerson('T_capital_per_worker'),
                T.gray));
        }
    }

    // Foreign Aid line (only meaningful in donor regions).
    var anyFA = false;
    for (var k = 0; k < faTotal.length; k++) if ((faTotal[k] || 0) > 0) { anyFA = true; break; }
    if (anyFA) {
        datasets.push(ds('Foreign Aid',
            (mode === 'total') ? faTotal : faPerPerson,
            '#3B82F6'));
    }

    // --- Foreign Aid INCOMING (RoW view only) ---
    // Exact: each donor's contribution = donor treaty share of the world
    // permit revenue × donor foreign-aid fraction, computed in assets/app.js
    // (regionPermitFeedForYear) and stashed per year on the RoW result rows as
    // _foreign_aid_in_us / _foreign_aid_in_china. Per-adult = total / RoW
    // adult (16+) pop for that year (WorkingAgePop — same denominator as the
    // Citizen Dividend line). NOTE: the Citizen Dividend line (ubi_per_person)
    // already INCLUDES the incoming aid for RoW — these lines break out its
    // donor components, they are not additional income on top of it.
    if (isRoW) {
        function donorAidSeries(field, perPerson) {
            return results.map(function(r) {
                if (!r) return 0;
                if ((r.year || 2025) < policyStart) return null;
                var v = r[field] || 0;
                return perPerson ? v / Math.max(r.WorkingAgePop || 0, 1) : v;
            });
        }

        var usFAInTotal = donorAidSeries('_foreign_aid_in_us', false);
        var anyUSIn = false;
        for (var ku = 0; ku < usFAInTotal.length; ku++) if ((usFAInTotal[ku] || 0) > 0) { anyUSIn = true; break; }
        if (anyUSIn) {
            datasets.push(ds('US Foreign Aid (in)',
                (mode === 'total') ? usFAInTotal : donorAidSeries('_foreign_aid_in_us', true),
                '#3B82F6'));
        }

        var cnFAInTotal = donorAidSeries('_foreign_aid_in_china', false);
        var anyCNIn = false;
        for (var kc = 0; kc < cnFAInTotal.length; kc++) if ((cnFAInTotal[kc] || 0) > 0) { anyCNIn = true; break; }
        if (anyCNIn) {
            datasets.push(ds('China Foreign Aid (in)',
                (mode === 'total') ? cnFAInTotal : donorAidSeries('_foreign_aid_in_china', true),
                '#DC2626'));
        }
    }

    datasets.push(ds('Wage Income',
        (mode === 'total') ? wageTotal : wagePerPerson,
        T.cognitive, { dash: [6, 3] }));

    var yTitle = (mode === 'total') ? 'Total Annual $ (region-wide)' : 'Income / Transfer per Adult (16+)';
    var title  = (mode === 'total') ? 'Citizen-dividend Transfers (total, region-wide)'
                                    : 'Citizen-dividend Transfers per Adult';
    var yMin = (mode === 'total') ? 1e10 : 5;

    var ctx = document.getElementById('ubiTransferChart').getContext('2d');
    return new Chart(ctx, makeChartConfig(datasets, years,
        { yType: 'logarithmic', yTitle: yTitle, yMin: yMin, yFormat: '$' },
        { title: title }
    ));
}
