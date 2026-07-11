/**
 * AI Tab Module
 * Uses CurveWidget for interactive curve-fitting of AI-specific parameters.
 * Organized into Quantity / Efficiency / Capability sections.
 * All values sync to TEMPLATE_ROWS.
 */
const AITab = {
    initialized: false,
    widgets: {},

    init() {
        if (this.initialized) {
            this.refresh();
            return;
        }
        this.buildWidgets();
        this.initialized = true;
        this._reassertEfficiencyAnchors();
    },

    // Re-assert the §2.5 efficiency anchors after startup async (loadDefaultCSV / preset apply)
    // settles — those can reset the curve-widget row during load. Runs a couple of delayed shots.
    _reassertEfficiencyAnchors() {
        var self = this;
        function apply() {
            if (self._effUserEdited) return;
            if (self.widgets && self.widgets.equivsPerCopy && self.widgets.equivsPerCopy.setAnchors
                && typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.efficiencyAnchors) {
                self.widgets.equivsPerCopy.setAnchors(window._copiesSpeedLabor.efficiencyAnchors);
            }
        }
        setTimeout(apply, 500);
        setTimeout(apply, 1500);
    },

    refresh() {
        var self = this;
        Object.keys(this.widgets).forEach(function(key) {
            if (self.widgets[key] && self.widgets[key].refresh) {
                self.widgets[key].refresh();
            }
        });
        this._updateDerived();
        this._updateOwnershipDerived();
    },

    buildWidgets() {
        // Seed the editable efficiency row ("Human-equivs per AI Copy") from the §2.5 schedule
        // BEFORE building its curve widget, so the widget's anchors start on the §2.5 efficiency
        // values (0.2 / 2 / 3 / 8 / 10) rather than the old HE-per-copy defaults.
        if (typeof TEMPLATE_ROWS !== 'undefined' && typeof TEMPLATE_YEARS !== 'undefined'
            && typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.byYear) {
            var _effRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human-equivs per AI Copy'; });
            if (_effRow) {
                _effRow.values = TEMPLATE_YEARS.map(function(yr, i) {
                    var s = window._copiesSpeedLabor.byYear[yr];
                    return s ? s.efficiency : (_effRow.values ? _effRow.values[i] : '');
                });
            }
        }

        // Quantity: Total Compute in H100e
        // Anchors year-by-year 2025-2035 (the §2.3 WORLD_M ground truth pins each
        // year of the ramp), then 2040. Exponential between anchors matches the
        // model's logInterp, so no sigmoid segment override is needed.
        this.widgets.totalCompute = CurveWidget.create({
            containerId: 'ai-widget-total-compute',
            label: 'Total Compute in H100e',
            defaultAnchorYears: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2040],
            defaultMethod: 'exponential',
            logScale: true,
            onChange: this._updateDerived.bind(this)
        });

        // Quantity: Public deployment % (fraction of total compute deployed
        // to public AI services, vs reserved for internal R&D / training).
        this.widgets.publicDeployPct = CurveWidget.create({
            containerId: 'ai-widget-public-deploy-pct',
            label: 'Public deployment %',
            defaultAnchorYears: [2025, 2026, 2029, 2030, 2040],
            defaultMethod: 'exponential',
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: this._updateDerived.bind(this)
        });

        // Quantity: AI Copies per H100e
        this.widgets.copiesPerH100 = CurveWidget.create({
            containerId: 'ai-widget-compute',
            label: 'AI Copies per H100e',
            defaultAnchorYears: [2025, 2030, 2035, 2040],
            defaultMethod: 'exponential',
            logScale: true,
            onChange: this._updateDerived.bind(this)
        });

        // Efficiency (HE per 1×-human-speed copy) — the ONE editable AI-labor knob.
        // Anchors at 2025 / 2029 / 2030 (deal jump) / 2035 / 2040; seeded from the
        // §2.5 efficiency anchors. Maps to the "Human-equivs per AI Copy" row, which
        // the model uses as `equivsPerAI` (HE = copies × speed × efficiency).
        this.widgets.equivsPerCopy = CurveWidget.create({
            containerId: 'ai-widget-equivs',
            label: 'Human-equivs per AI Copy',
            subtitle: 'Efficiency — human-equivalents per 1×-human-speed copy',
            defaultAnchorYears: [2025, 2029, 2030, 2035, 2040],
            defaultMethod: 'exponential',
            logScale: true,
            onChange: this._updateDerived.bind(this)
        });
        // Seed the editable anchors from the §2.5 efficiency anchors (window._copiesSpeedLabor).
        if (this.widgets.equivsPerCopy && this.widgets.equivsPerCopy.setAnchors
            && typeof window !== 'undefined' && window._copiesSpeedLabor && window._copiesSpeedLabor.efficiencyAnchors) {
            this.widgets.equivsPerCopy.setAnchors(window._copiesSpeedLabor.efficiencyAnchors);
        }

        // Capability: Cognitive Automation Frontier
        this.widgets.cogFrontier = CurveWidget.create({
            containerId: 'ai-widget-cog-frontier',
            label: 'Cognitive Automation Frontier',
            subtitle: '% of 2024 non-automated cognitive tasks AI can perform',
            defaultAnchorYears: [2025, 2029, 2030, 2035, 2040],
            defaultMethod: 'smooth',
            // First segment (2025 → 2029) uses exponential by default; later
            // segments fall back to the global 'smooth' method.
            defaultSegmentOverrides: { 2025: 'exponential' },
            minVal: 0,
            maxVal: 100,
            isPercent: true
        });

        // Ownership Share: US Share of Compute
        this.widgets.usComputeShare = CurveWidget.create({
            containerId: 'ai-widget-us-compute-share',
            label: 'US Share of Compute',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 30,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: this._updateOwnershipDerived.bind(this)
        });

        // Ownership Share: China Share of Compute
        this.widgets.chinaComputeShare = CurveWidget.create({
            containerId: 'ai-widget-china-compute-share',
            label: 'China Share of Compute',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 30,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: this._updateOwnershipDerived.bind(this)
        });

        this._updateDerived();
        this._updateOwnershipDerived();
    },

    // Render the copies × speed × efficiency factor charts + the HE headline
    // (driven by the §2.5 schedule in window._copiesSpeedLabor, not user curves).
    _renderCopiesSpeedUI() {
        var csl = (typeof window !== 'undefined') && window._copiesSpeedLabor;
        if (!csl || !csl.byYear || typeof TEMPLATE_YEARS === 'undefined' || typeof CurveWidget === 'undefined') return;
        var years = TEMPLATE_YEARS;
        // All three factors come from §2.5 (read-only). efficiency is the EXACT back-out the model
        // uses (old HE / (copies×speed)), so HE = copies×speed×efficiency reproduces the old calibration.
        var copies = [], speed = [], eff = [], he = [];
        years.forEach(function(yr, i) {
            var s = csl.byYear[yr];
            copies.push(s ? s.copies : null);
            speed.push(s ? s.speedXhuman : null);
            eff.push(s ? s.efficiency : null);
            he.push(s ? s.copies * s.speedXhuman * s.efficiency : null);
        });
        function render(id, label, vals, opts) {
            var el = document.getElementById(id);
            if (el) CurveWidget.renderReadOnly(el, label, years, vals, opts || { logScale: true });
        }
        render('ai-derived-workforce-headline', 'AI Cognitive Workforce (HE) = copies × speed × efficiency', he, { logScale: true });
        render('ai-factor-copies', 'AI copies  (compute-supplement, §2.5)', copies, { logScale: true });
        render('ai-factor-speed', 'AI speed (multiple of human speed, compute supplement §2.5)', speed, { logScale: true });
        render('ai-factor-efficiency', 'Efficiency — HE per 1× copy (back-out, compute supplement §2.5)', eff, { logScale: false });
    },

    _updateDerived() {
        if (typeof TEMPLATE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;
        this._renderCopiesSpeedUI();

        // Endogenous mode: derive quantities from model output, not input widgets
        var endogResults = (typeof window !== 'undefined' && window._lastOutputResults) ? window._lastOutputResults : null;
        var isEndogMode = endogResults && endogResults.length > 0 &&
            endogResults.some(function(r) { return r._endog_AI_stock != null || r._endog_ai_share != null; });

        if (isEndogMode) {
            this._renderEndogDerived(endogResults);
            return;
        }

        // Build row map from current TEMPLATE_ROWS values
        var map = {};
        TEMPLATE_ROWS.forEach(function(r) {
            if (r.values) {
                map[r.label] = r.values.map(function(v) { return parseCell(v); });
            }
        });

        // 0) Derived: Public deployment H100e = Total Compute × Public deployment %
        var pubDeployRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Public deployment H100e'; });
        if (pubDeployRow && pubDeployRow.compute) {
            var pubDeployComputed = pubDeployRow.compute(map);
            this._renderDerivedRow('ai-derived-total-h100e', 'Public deployment H100e', pubDeployComputed);
            if (pubDeployComputed) map['Public deployment H100e'] = pubDeployComputed;
        }

        // 1) Derived: AI Copies = Public deployment H100e × Copies per H100e
        var aiCopiesRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'AI Copies'; });
        if (aiCopiesRow && aiCopiesRow.compute) {
            var aiCopiesComputed = aiCopiesRow.compute(map);
            this._renderDerivedRow('ai-derived-copies', 'AI Copies', aiCopiesComputed);
        }

        // 2) Derived: Human Equiv. AI Cognitive Workforce = AI Copies × Equivs per Copy
        var workforceRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human Equiv. AI Cognitive Workforce'; });
        if (workforceRow && workforceRow.compute) {
            // Need AI Copies in the map for workforce compute — inject from derived
            if (aiCopiesRow && aiCopiesRow.compute) {
                var aiCopiesVals = aiCopiesRow.compute(map);
                if (aiCopiesVals) map['AI Copies'] = aiCopiesVals;
            }
            var workforceComputed = workforceRow.compute(map);
            this._renderDerivedRow('ai-derived-workforce', 'Human Equiv. AI Cognitive Workforce', workforceComputed);
        }

        // 3) Derived: Human-equivs per H100e = Copies per H100e × Equivs per Copy
        var equivsH100eRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human-equivs per H100e'; });
        if (equivsH100eRow && equivsH100eRow.compute) {
            var equivsH100eComputed = equivsH100eRow.compute(map);
            this._renderDerivedRow('ai-derived-equivs-per-h100e', 'Human-equivs per H100e', equivsH100eComputed);
        }
    },

    // Render derived charts from endogenous model results.
    // In Default World, ONLY total H100e (and the AI_cog workforce derived
    // from it) are decided endogenously by the model. The Public deployment %
    // and per-H100e efficiency anchors (Copies/H100e, HE/Copy) remain
    // user-set: we re-derive every other series from those anchors layered
    // on top of the endogenous total compute.
    // Truncate the chart to the years actually simulated — stops at singularity cutoff.
    _renderEndogDerived(results) {
        // Only include valid result years (singularity break → shorter array).
        var validResults = results.filter(function(r) { return r && r.year != null && r.AI_cog != null; });
        if (validResults.length === 0) return;
        var endogYears = validResults.map(function(r) { return r.year; });

        // Helper: read a TEMPLATE_ROWS anchor series indexed by year.
        function anchorByYear(label) {
            var row = TEMPLATE_ROWS.find(function(r) { return r.label === label; });
            var vals = row && row.values ? row.values.map(function(v) { return parseCell(v); }) : null;
            var byYear = {};
            if (vals) TEMPLATE_YEARS.forEach(function(yr, i) { byYear[yr] = vals[i]; });
            return byYear;
        }
        var epcByYear = anchorByYear('Human-equivs per AI Copy');
        var pdPctByYear = anchorByYear('Public deployment %');
        var copiesPerH100eByYear = anchorByYear('AI Copies per H100e');

        var totalCompute = validResults.map(function(r) { return r.total_compute_h100e || 0; });
        var workforce = validResults.map(function(r) { return r.AI_cog || 0; });

        // Public deployment H100e = total_compute_h100e × public_deployment_fraction
        // (total_compute_h100e is endogenous in Default; the % is exogenous).
        var publicDeployH100e = validResults.map(function(r, i) {
            var pdFrac = pdPctByYear[r.year];
            if (pdFrac == null) pdFrac = 0.5;
            return totalCompute[i] * pdFrac;
        });

        // HE per H100e — pure user-anchor product (Copies/H100e × HE/copy).
        // The model's effective efficiency may differ slightly when AI_cog is
        // also endogenous, but per the user's mental model these anchors ARE
        // the "Efficiency" input — no "(endogenous)" suffix needed.
        var equivsPerH100e = validResults.map(function(r) {
            var cph = copiesPerH100eByYear[r.year];
            var epc = epcByYear[r.year];
            return (cph != null && epc != null) ? cph * epc : 0;
        });

        // AI Copies = AI_cog / HE_per_copy — derived from endog workforce.
        var copies = validResults.map(function(r) {
            var epc = epcByYear[r.year];
            return (epc && epc > 0) ? (r.AI_cog || 0) / epc : 0;
        });

        // Headline charts — no "(endogenous)" suffix; the chart content speaks
        // for itself. Public deployment H100e is shown in the Quantity headline
        // slot in BOTH modes (in Plan A the same element is filled by
        // _renderDerivedRow above).
        this._renderEndogRow('ai-derived-total-h100e', 'Public deployment H100e', endogYears, publicDeployH100e);
        this._renderEndogRow('ai-derived-equivs-per-h100e', 'Human-equivs per H100e', endogYears, equivsPerH100e);

        // Stand-in for the hidden Total Compute input widget in Default World.
        this._renderEndogRow('ai-derived-total-compute-endog', 'Total Compute in H100e (model-decided)', endogYears, totalCompute);

        // Hidden helpers used by other parts of the app (table-mode etc.).
        this._renderEndogRow('ai-derived-copies', 'AI Copies', endogYears, copies);
        this._renderEndogRow('ai-derived-workforce', 'Human Equiv. AI Cognitive Workforce', endogYears, workforce);
    },

    _renderEndogRow(elId, label, years, values) {
        var el = document.getElementById(elId);
        if (!el) return;
        if (!values || values.length === 0) {
            el.innerHTML = '<div class="ai-derived-label">' + label + '</div><div class="ai-derived-values">--</div>';
            return;
        }
        CurveWidget.renderReadOnly(el, label, years, values, { logScale: true });
    },

    _renderDerivedRow(elId, label, computed, sparklineId) {
        var el = document.getElementById(elId);
        if (!el) return;
        if (!computed) {
            el.innerHTML = '<div class="ai-derived-label">' + label + '</div><div class="ai-derived-values">--</div>';
            return;
        }

        // Use CurveWidget.renderReadOnly for full chart with y-axis and hover
        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [];
        CurveWidget.renderReadOnly(el, label, years, computed, { logScale: true });
    },

    _updateOwnershipDerived() {
        var el = document.getElementById('ai-derived-world-compute-share');
        if (!el) return;
        if (typeof ALL_SHARE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;

        var usRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'US Share of Compute'; });
        var cnRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'China Share of Compute'; });
        if (!usRow || !cnRow || !usRow.values || !cnRow.values) return;

        var years = TEMPLATE_YEARS;
        var values = years.map(function(yr, i) {
            var us = parseFloat(String(usRow.values[i]).replace('%', '')) || 0;
            var cn = parseFloat(String(cnRow.values[i]).replace('%', '')) || 0;
            return Math.max(0, 100 - us - cn);
        });

        CurveWidget.renderReadOnly(el, 'World Share of Compute', years, values, { isPercent: true, minVal: 0, maxVal: 100 });
    },

    // Sync AI curve widget values to growth model TEMPLATE_ROWS and rebuild table
    syncToGrowthModel() {
        if (typeof TEMPLATE_ROWS === 'undefined') return;
        // CurveWidgets already write to TEMPLATE_ROWS on every change,
        // so just rebuild the growth model table to reflect current values.
        if (typeof buildScenarioTable === 'function' && typeof getTemplateRowsForMode === 'function' && typeof TEMPLATE_YEARS !== 'undefined' && typeof ALL_SHARE_ROWS !== 'undefined') {
            buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
            if (typeof updateShareRowVisibility === 'function') updateShareRowVisibility();
            if (typeof updateBaseYearInputs === 'function') updateBaseYearInputs();
        }
    },

    _formatNum(n) {
        if (!isFinite(n)) return '--';
        if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
        if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
        if (n < 0.01 && n > 0) return n.toExponential(2);
        return n.toFixed(2);
    }
};
