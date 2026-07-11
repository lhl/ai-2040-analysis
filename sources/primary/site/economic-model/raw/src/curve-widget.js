/**
 * CurveWidget — Reusable curve-fitting widget with SVG sparkline + anchor points + interpolation selector.
 * Used by AI tab and Robotics Capability section.
 * Depends on: interpolatePath() from model/interpolation.js, TEMPLATE_ROWS & TEMPLATE_YEARS from index.html
 */
const CurveWidget = {
    instances: {},
    _nextId: 0,

    // Options for the per-segment interpolation dropdown shown on every anchor
    // pill except the last. Empty value = use the global state.method.
    _SEG_OPTIONS: [
        ['', '↗ default'],
        ['linear', '→ Linear'],
        ['exponential', '→ Exp'],
        ['logarithmic', '→ Log'],
        ['smooth', '→ Smooth'],
        ['sigmoid', '→ Sigmoid']
    ],

    /**
     * Create a curve-fitting widget inside a container element.
     * @param {Object} config
     * @param {string} config.containerId - DOM id of the container div
     * @param {string} config.label - Row label in TEMPLATE_ROWS (e.g. "AI Copies")
     * @param {number[]} config.defaultAnchorYears - Default anchor years [2025, 2030, 2035, 2040]
     * @param {string} config.defaultMethod - 'linear' | 'exponential' | 'sigmoid'
     * @param {number} [config.minVal] - Y-axis minimum (null = auto)
     * @param {number} [config.maxVal] - Y-axis maximum (null = auto)
     * @param {boolean} [config.logScale] - Use log scale for Y axis
     * @param {boolean} [config.isPercent] - Format values as percentage
     * @param {function} [config.onChange] - Callback when values change
     * @returns {Object} Widget instance with refresh() method
     */
    create(config) {
        const id = 'cw-' + (this._nextId++);
        const container = document.getElementById(config.containerId);
        if (!container) return null;

        const state = {
            id: id,
            label: config.label,
            subtitle: config.subtitle || null,
            method: config.defaultMethod || 'linear',
            steepness: (config.defaultSteepness != null ? config.defaultSteepness : 1.0),
            // Per-segment method overrides, keyed by the STARTING anchor year of
            // the segment. e.g. { 2025: 'logarithmic', 2030: 'linear' } means the
            // segment 2025→(next anchor) uses logarithmic and 2030→(next anchor)
            // uses linear. Anchors not listed fall back to state.method.
            // Initial overrides may be supplied via config.defaultSegmentOverrides.
            segmentOverrides: config.defaultSegmentOverrides
                ? Object.assign({}, config.defaultSegmentOverrides)
                : {},
            logScale: config.logScale || false,
            isPercent: config.isPercent || false,
            minVal: config.minVal != null ? config.minVal : null,
            maxVal: config.maxVal != null ? config.maxVal : null,
            anchors: [], // [{year, value}]
            onChange: config.onChange || null,
            container: container
        };

        // Read initial anchor values from TEMPLATE_ROWS or ALL_SHARE_ROWS
        var row = null;
        if (typeof TEMPLATE_ROWS !== 'undefined') row = TEMPLATE_ROWS.find(function(r) { return r.label === config.label; });
        if (!row && typeof ALL_SHARE_ROWS !== 'undefined') row = ALL_SHARE_ROWS.find(function(r) { return r.label === config.label; });
        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [2025,2026,2027,2028,2029,2030,2031,2032,2033,2034,2035,2036,2037,2038,2039,2040];
        var anchorYears = config.defaultAnchorYears || [2025, 2030, 2035, 2040];

        if (row && row.values) {
            anchorYears.forEach(function(yr) {
                var idx = years.indexOf(yr);
                if (idx >= 0 && row.values[idx] != null) {
                    var raw = row.values[idx];
                    var val = CurveWidget._parseValue(raw);
                    state.anchors.push({ year: yr, value: val });
                }
            });
        } else {
            // Fallback: just zeros at anchor years
            anchorYears.forEach(function(yr) {
                state.anchors.push({ year: yr, value: 0 });
            });
        }

        // Build DOM
        this._buildDOM(state);
        this._bindEvents(state);
        // Write interpolated values back to TEMPLATE_ROWS immediately on creation
        this._onUpdate(state);

        var instance = {
            id: id,
            state: state,
            _label: state.label,
            refresh: function() { CurveWidget._render(state); },
            getValues: function() { return CurveWidget._interpolateAll(state); },
            setAnchors: function(anchorMap) {
                // anchorMap: {2025: value, 2030: value, ...}
                // Replace all anchors with the ones in anchorMap
                var newAnchors = [];
                Object.keys(anchorMap).forEach(function(yr) {
                    newAnchors.push({ year: parseInt(yr), value: anchorMap[yr] });
                });
                newAnchors.sort(function(a, b) { return a.year - b.year; });
                state.anchors = newAnchors;
                // Drop any segment overrides whose anchor no longer exists.
                if (state.segmentOverrides) {
                    var liveYears = {};
                    newAnchors.forEach(function(a) { liveYears[a.year] = true; });
                    Object.keys(state.segmentOverrides).forEach(function(yr) {
                        if (!liveYears[yr]) delete state.segmentOverrides[yr];
                    });
                }
                CurveWidget._onUpdate(state);
                CurveWidget._buildAnchorInputs(state);
                CurveWidget._render(state);
            },
            destroy: function() { state.container.innerHTML = ''; delete CurveWidget.instances[id]; }
        };

        this.instances[id] = instance;
        return instance;
    },

    _parseValue(raw) {
        if (typeof raw === 'number') return raw;
        if (typeof raw !== 'string') return 0;
        var s = raw.trim().replace(/,/g, '');
        // Handle percentage
        if (s.endsWith('%')) return parseFloat(s) || 0;
        // Handle suffixes
        var multipliers = { 'K': 1e3, 'M': 1e6, 'B': 1e9, 'T': 1e12 };
        var lastChar = s.charAt(s.length - 1).toUpperCase();
        if (multipliers[lastChar]) {
            return (parseFloat(s.slice(0, -1)) || 0) * multipliers[lastChar];
        }
        return parseFloat(s) || 0;
    },

    _formatValue(n, isPercent, logScale) {
        if (!isFinite(n)) return '--';
        if (isPercent) {
            // Show 2dp for values near 100% so 99.90% is distinguishable from 100%
            if (n > 99 && n < 100) return n.toFixed(2) + '%';
            if (n <= -99 || (n >= 100)) return n.toFixed(0) + '%';
            return n.toFixed(0) + '%';
        }
        var abs = Math.abs(n);
        var sign = n < 0 ? '-' : '';
        function fmt(v, div, suf) {
            var r = v / div;
            if (r >= 100) return sign + Math.round(r) + suf;
            if (r >= 10)  return sign + r.toFixed(1).replace(/\.0$/, '') + suf;
            return sign + r.toFixed(2).replace(/0$/, '').replace(/\.$/, '') + suf;
        }
        if (abs >= 9.95e11) return fmt(abs, 1e12, 'T');
        if (abs >= 9.95e8)  return fmt(abs, 1e9,  'B');
        if (abs >= 9.95e5)  return fmt(abs, 1e6,  'M');
        if (abs >= 9.95e2)  return fmt(abs, 1e3,  'K');
        if (abs < 0.001 && n !== 0) return n.toExponential(2);
        if (abs < 1) return sign + abs.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
        return sign + abs.toFixed(1).replace(/\.0$/, '');
    },

    _formatInputValue(n, isPercent) {
        if (!isFinite(n)) return '0';
        if (isPercent) return String(n);
        // Keep full precision for inputs
        return String(n);
    },

    _buildDOM(state) {
        var container = state.container;
        container.innerHTML = '';
        container.className = 'curve-widget-container';

        // Title
        var title = document.createElement('h4');
        title.textContent = state.label;
        container.appendChild(title);

        // Optional subtitle / clarifier line shown below the title
        if (state.subtitle) {
            var sub = document.createElement('div');
            sub.className = 'curve-widget-subtitle';
            sub.textContent = state.subtitle;
            sub.style.cssText = 'font-size:11px; color:#888; margin:-4px 0 8px; font-weight:normal; font-style:italic;';
            container.appendChild(sub);
        }

        // SVG chart area
        var chartWrap = document.createElement('div');
        chartWrap.className = 'curve-widget-chart';
        chartWrap.id = state.id + '-chart';
        container.appendChild(chartWrap);

        // Controls row
        var controls = document.createElement('div');
        controls.className = 'curve-widget-controls';

        var interpLabel = document.createElement('label');
        interpLabel.textContent = 'Interpolation: ';
        var interpSel = document.createElement('select');
        interpSel.id = state.id + '-method';
        [['linear', 'Linear'], ['exponential', 'Exponential'], ['logarithmic', 'Logarithmic'], ['smooth', 'Smooth (PCHIP)'], ['sigmoid', 'Sigmoid']].forEach(function(pair) {
            var opt = document.createElement('option');
            opt.value = pair[0];
            opt.textContent = pair[1];
            if (pair[0] === state.method) opt.selected = true;
            interpSel.appendChild(opt);
        });
        interpLabel.appendChild(interpSel);
        controls.appendChild(interpLabel);

        var steepWrap = document.createElement('label');
        steepWrap.id = state.id + '-steepness-wrap';
        steepWrap.textContent = 'Steepness: ';
        steepWrap.style.display = CurveWidget._needsSteepness(state) ? '' : 'none';
        var steepInput = document.createElement('input');
        steepInput.type = 'number';
        steepInput.id = state.id + '-steepness';
        steepInput.value = state.steepness;
        steepInput.step = '0.1';
        steepInput.style.width = '60px';
        steepWrap.appendChild(steepInput);
        controls.appendChild(steepWrap);

        container.appendChild(controls);

        // Anchor points area
        var anchorsDiv = document.createElement('div');
        anchorsDiv.className = 'curve-widget-anchors';
        anchorsDiv.id = state.id + '-anchors';
        container.appendChild(anchorsDiv);

        // Add anchor button
        var addBtn = document.createElement('button');
        addBtn.className = 'curve-widget-add-btn';
        addBtn.textContent = '+ Add Anchor';
        addBtn.id = state.id + '-add';
        container.appendChild(addBtn);

        // Build anchor inputs
        this._buildAnchorInputs(state);
    },

    _buildAnchorInputs(state) {
        var anchorsDiv = document.getElementById(state.id + '-anchors');
        if (!anchorsDiv) return;
        anchorsDiv.innerHTML = '';

        state.anchors.sort(function(a, b) { return a.year - b.year; });

        state.anchors.forEach(function(anchor, idx) {
            var pill = document.createElement('div');
            pill.className = 'curve-widget-anchor';

            var yearInput = document.createElement('input');
            yearInput.type = 'number';
            yearInput.className = 'cw-anchor-year';
            yearInput.value = anchor.year;
            yearInput.min = 2025;
            yearInput.max = 2040;
            yearInput.step = 1;
            yearInput.style.width = '65px';
            yearInput.dataset.idx = idx;

            var sep = document.createElement('span');
            sep.textContent = ': ';
            sep.style.margin = '0 2px';

            var valInput = document.createElement('input');
            valInput.type = 'text';
            valInput.className = 'cw-anchor-value';
            valInput.value = CurveWidget._formatInputValue(anchor.value, state.isPercent);
            valInput.dataset.idx = idx;

            pill.appendChild(yearInput);
            pill.appendChild(sep);
            pill.appendChild(valInput);

            // Per-segment method dropdown — applies to the segment from THIS
            // anchor to the NEXT anchor. Hidden on the last anchor.
            if (idx < state.anchors.length - 1) {
                var segSel = document.createElement('select');
                segSel.className = 'cw-anchor-segmethod';
                segSel.dataset.idx = idx;
                segSel.dataset.year = anchor.year;
                segSel.title = 'Interpolation method for segment from year ' + anchor.year + ' to next anchor';
                var current = (state.segmentOverrides && state.segmentOverrides[anchor.year]) || '';
                CurveWidget._SEG_OPTIONS.forEach(function(pair) {
                    var opt = document.createElement('option');
                    opt.value = pair[0];
                    opt.textContent = pair[1];
                    if (pair[0] === current) opt.selected = true;
                    segSel.appendChild(opt);
                });
                pill.appendChild(segSel);
            }

            // Remove button (don't allow fewer than 2 anchors)
            if (state.anchors.length > 2) {
                var removeBtn = document.createElement('span');
                removeBtn.className = 'remove-anchor';
                removeBtn.textContent = '\u00D7';
                removeBtn.dataset.idx = idx;
                pill.appendChild(removeBtn);
            }

            anchorsDiv.appendChild(pill);
        });
    },

    _bindEvents(state) {
        var container = state.container;

        // Method change
        var methodSel = document.getElementById(state.id + '-method');
        if (methodSel) {
            methodSel.addEventListener('change', function() {
                state.method = this.value;
                var steepWrap = document.getElementById(state.id + '-steepness-wrap');
                if (steepWrap) steepWrap.style.display = CurveWidget._needsSteepness(state) ? '' : 'none';
                // Rebuild pills so each segment dropdown's "↗ default" reflects
                // the new global method visually.
                CurveWidget._buildAnchorInputs(state);
                CurveWidget._onUpdate(state);
            });
        }

        // Steepness change
        var steepInput = document.getElementById(state.id + '-steepness');
        if (steepInput) {
            steepInput.addEventListener('input', function() {
                state.steepness = parseFloat(this.value) || 1.0;
                CurveWidget._onUpdate(state);
            });
        }

        // Anchor inputs (delegated)
        var anchorsDiv = document.getElementById(state.id + '-anchors');
        if (anchorsDiv) {
            anchorsDiv.addEventListener('input', function(e) {
                var idx = parseInt(e.target.dataset.idx);
                if (isNaN(idx)) return;
                if (e.target.classList.contains('cw-anchor-year')) {
                    var yr = parseInt(e.target.value);
                    if (yr >= 2025 && yr <= 2040) {
                        var oldYr = state.anchors[idx].year;
                        state.anchors[idx].year = yr;
                        // If this anchor had a per-segment override, move it to
                        // the new year so the override stays attached to the
                        // user-edited anchor (otherwise it'd be orphaned).
                        if (state.segmentOverrides &&
                            state.segmentOverrides[oldYr] != null &&
                            oldYr !== yr) {
                            state.segmentOverrides[yr] = state.segmentOverrides[oldYr];
                            delete state.segmentOverrides[oldYr];
                        }
                        CurveWidget._onUpdate(state);
                    }
                } else if (e.target.classList.contains('cw-anchor-value')) {
                    var val = CurveWidget._parseValue(e.target.value);
                    state.anchors[idx].value = val;
                    CurveWidget._onUpdate(state);
                }
            });

            // Per-segment method dropdown change (delegated)
            anchorsDiv.addEventListener('change', function(e) {
                if (!e.target.classList.contains('cw-anchor-segmethod')) return;
                var year = parseInt(e.target.dataset.year);
                if (isNaN(year)) return;
                var v = e.target.value;
                if (!state.segmentOverrides) state.segmentOverrides = {};
                if (v) {
                    state.segmentOverrides[year] = v;
                } else {
                    delete state.segmentOverrides[year];
                }
                // Show/hide steepness if needed
                var steepWrap = document.getElementById(state.id + '-steepness-wrap');
                if (steepWrap) steepWrap.style.display = CurveWidget._needsSteepness(state) ? '' : 'none';
                CurveWidget._onUpdate(state);
            });

            // Remove anchor (delegated click)
            anchorsDiv.addEventListener('click', function(e) {
                if (e.target.classList.contains('remove-anchor')) {
                    var idx = parseInt(e.target.dataset.idx);
                    if (!isNaN(idx) && state.anchors.length > 2) {
                        var removedYear = state.anchors[idx].year;
                        state.anchors.splice(idx, 1);
                        // Clean up the override that was keyed to this anchor.
                        if (state.segmentOverrides) {
                            delete state.segmentOverrides[removedYear];
                        }
                        // Refresh steepness visibility (the override may have
                        // been the only logarithmic/sigmoid segment).
                        var steepWrap = document.getElementById(state.id + '-steepness-wrap');
                        if (steepWrap) steepWrap.style.display = CurveWidget._needsSteepness(state) ? '' : 'none';
                        CurveWidget._buildAnchorInputs(state);
                        CurveWidget._onUpdate(state);
                    }
                }
            });
        }

        // Add anchor
        var addBtn = document.getElementById(state.id + '-add');
        if (addBtn) {
            addBtn.addEventListener('click', function() {
                // Find a year not already used
                var usedYears = state.anchors.map(function(a) { return a.year; });
                var newYear = 2032;
                for (var y = 2025; y <= 2040; y++) {
                    if (usedYears.indexOf(y) === -1) { newYear = y; break; }
                }
                // Interpolate value at new year
                var interpVals = CurveWidget._interpolateAll(state);
                var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [];
                var yIdx = years.indexOf(newYear);
                var val = yIdx >= 0 && interpVals[yIdx] != null ? interpVals[yIdx] : 0;

                state.anchors.push({ year: newYear, value: val });
                state.anchors.sort(function(a, b) { return a.year - b.year; });
                CurveWidget._buildAnchorInputs(state);
                CurveWidget._onUpdate(state);
            });
        }
    },

    // Returns true if the steepness input should be shown — i.e. the global
    // method OR any per-segment override needs a steepness parameter.
    _needsSteepness(state) {
        if (state.method === 'sigmoid' || state.method === 'logarithmic') return true;
        if (state.segmentOverrides) {
            for (var year in state.segmentOverrides) {
                var m = state.segmentOverrides[year];
                if (m === 'sigmoid' || m === 'logarithmic') return true;
            }
        }
        return false;
    },

    _interpolateAll(state) {
        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [2025,2026,2027,2028,2029,2030,2031,2032,2033,2034,2035,2036,2037,2038,2039,2040];
        var anchors = state.anchors.slice().sort(function(a, b) { return a.year - b.year; });
        if (anchors.length === 0) return years.map(function() { return 0; });
        if (anchors.length === 1) return years.map(function() { return anchors[0].value; });

        var globalOpts = {};
        globalOpts.steepness = state.steepness;
        if (state.logScale) globalOpts.logScale = true;

        // Step 1: compute the global default with ALL anchors in one call.
        // This is essential for methods like 'smooth' (PCHIP) where the tangent
        // at each anchor depends on its neighbours — calling per-segment with
        // only 2 anchors collapses PCHIP to linear.
        var result = interpolatePath(anchors, years, state.method, globalOpts);

        // Step 2: for any segment that has an explicit override, recompute
        // ONLY that segment's years with the override method on [a_i, a_{i+1}].
        if (state.segmentOverrides) {
            for (var i = 0; i < anchors.length - 1; i++) {
                var a0 = anchors[i], a1 = anchors[i + 1];
                var override = state.segmentOverrides[a0.year];
                if (!override) continue;

                var segYears = [], segIdx = [];
                for (var j = 0; j < years.length; j++) {
                    if (years[j] >= a0.year && years[j] <= a1.year) {
                        segYears.push(years[j]);
                        segIdx.push(j);
                    }
                }
                if (segYears.length === 0) continue;

                var segVals = interpolatePath([a0, a1], segYears, override, globalOpts);
                for (var k = 0; k < segVals.length; k++) {
                    result[segIdx[k]] = segVals[k];
                }
            }
        }

        return result;
    },

    _onUpdate(state) {
        // Interpolate and write back to TEMPLATE_ROWS
        var values = this._interpolateAll(state);
        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [];
        var row = null;
        if (typeof TEMPLATE_ROWS !== 'undefined') row = TEMPLATE_ROWS.find(function(r) { return r.label === state.label; });
        if (!row && typeof ALL_SHARE_ROWS !== 'undefined') row = ALL_SHARE_ROWS.find(function(r) { return r.label === state.label; });
        if (row && row.values) {
            values.forEach(function(v, i) {
                if (state.isPercent) {
                    // Always store 2dp for smooth derived calculations
                    row.values[i] = v.toFixed(2) + '%';
                } else {
                    row.values[i] = CurveWidget._formatValue(v, false, false);
                }
            });
        }
        this._render(state);
        if (state.onChange) state.onChange(values);
        // Auto-sync: edits to widgets inside the AI / Robotics input tabs flow to
        // the growth-model scenario table automatically (no manual "Sync" button).
        if (typeof window !== 'undefined' && window.autoSyncInputsToGrowthModel &&
            state.container && state.container.closest &&
            state.container.closest('#tab-ai, #tab-robotics')) {
            window.autoSyncInputsToGrowthModel();
        }
    },

    _render(state) {
        var chartEl = document.getElementById(state.id + '-chart');
        if (!chartEl) return;

        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [2025,2026,2027,2028,2029,2030,2031,2032,2033,2034,2035,2036,2037,2038,2039,2040];
        var values = this._interpolateAll(state);

        // Chart dimensions
        var W = chartEl.clientWidth || 600;
        var H = chartEl.clientHeight || 200;
        var pad = { top: 20, right: 20, bottom: 30, left: 60 };
        var plotW = W - pad.left - pad.right;
        var plotH = H - pad.top - pad.bottom;

        // Y range
        var yVals = values.concat(state.anchors.map(function(a) { return a.value; }));
        var yMin, yMax;
        if (state.minVal != null) yMin = state.minVal;
        else yMin = Math.min.apply(null, yVals);
        if (state.maxVal != null) yMax = state.maxVal;
        else yMax = Math.max.apply(null, yVals);

        if (state.logScale && yMin > 0) {
            // Log scale
            var logMin = Math.log10(Math.max(yMin, 1e-10));
            var logMax = Math.log10(Math.max(yMax, 1e-10));
            if (logMax - logMin < 1) { logMin -= 0.5; logMax += 0.5; }
            var yScale = function(v) {
                var lv = Math.log10(Math.max(v, 1e-10));
                return pad.top + plotH * (1 - (lv - logMin) / (logMax - logMin));
            };
        } else {
            // Add padding
            var range = yMax - yMin;
            if (range === 0) range = 1;
            yMin = yMin - range * 0.05;
            yMax = yMax + range * 0.05;
            if (state.minVal != null) yMin = state.minVal;
            if (state.maxVal != null) yMax = state.maxVal;
            var yScale = function(v) {
                return pad.top + plotH * (1 - (v - yMin) / (yMax - yMin));
            };
        }

        var xScale = function(yr) {
            return pad.left + plotW * (yr - years[0]) / (years[years.length - 1] - years[0]);
        };

        // Build SVG
        var svg = '<svg width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" style="font-family:\'Courier New\',Courier,monospace;">';

        // Grid lines (horizontal)
        var nGridLines = 5;
        for (var g = 0; g <= nGridLines; g++) {
            var gy;
            if (state.logScale && yMin > 0) {
                var logMin2 = Math.log10(Math.max(state.minVal != null ? state.minVal : Math.min.apply(null, yVals), 1e-10));
                var logMax2 = Math.log10(Math.max(state.maxVal != null ? state.maxVal : Math.max.apply(null, yVals), 1e-10));
                gy = Math.pow(10, logMin2 + (logMax2 - logMin2) * g / nGridLines);
            } else {
                gy = yMin + (yMax - yMin) * g / nGridLines;
            }
            var gpy = yScale(gy);
            svg += '<line x1="' + pad.left + '" y1="' + gpy + '" x2="' + (W - pad.right) + '" y2="' + gpy + '" stroke="rgba(17,17,17,0.13)" stroke-width="1"/>';
            svg += '<text x="' + (pad.left - 6) + '" y="' + (gpy + 4) + '" text-anchor="end" font-size="10" fill="#666666">' + CurveWidget._formatValue(gy, state.isPercent, state.logScale) + '</text>';
        }

        // X axis labels
        var xLabelYears = [2025, 2030, 2035, 2040];
        xLabelYears.forEach(function(yr) {
            var xp = xScale(yr);
            svg += '<text x="' + xp + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="#666666">' + yr + '</text>';
            svg += '<line x1="' + xp + '" y1="' + pad.top + '" x2="' + xp + '" y2="' + (H - pad.bottom) + '" stroke="rgba(17,17,17,0.13)" stroke-width="1" stroke-dasharray="3,3"/>';
        });

        // Area fill
        var pathD = 'M' + xScale(years[0]) + ',' + yScale(values[0]);
        for (var i = 1; i < values.length; i++) {
            pathD += 'L' + xScale(years[i]) + ',' + yScale(values[i]);
        }
        var areaD = pathD + 'L' + xScale(years[years.length - 1]) + ',' + (H - pad.bottom) + 'L' + xScale(years[0]) + ',' + (H - pad.bottom) + 'Z';
        svg += '<path d="' + areaD + '" fill="rgba(85,85,85,0.1)" />';

        // Line
        svg += '<path d="' + pathD + '" fill="none" stroke="#8b0000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';

        // Data point dots (small, for all interpolated years)
        values.forEach(function(v, i) {
            var cx = xScale(years[i]);
            var cy = yScale(v);
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="2" fill="#888888"/>';
        });

        // Anchor circles — drawn at the INTERPOLATED value for the anchor year
        // so they sit exactly on the curve (fixes sigmoid offset issue)
        state.anchors.forEach(function(a) {
            var cx = xScale(a.year);
            var yearIdx = years.indexOf(a.year);
            var interpVal = yearIdx >= 0 ? values[yearIdx] : a.value;
            var cy = yScale(interpVal);
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#8b0000" stroke="#fffff8" stroke-width="2"/>';
        });

        // Hover overlay (invisible rect that captures mouse events)
        svg += '<rect class="cw-hover-zone" x="' + pad.left + '" y="' + pad.top + '" width="' + plotW + '" height="' + plotH + '" fill="transparent" style="cursor:crosshair;"/>';

        // Hover elements (hidden by default)
        svg += '<line class="cw-hover-line" x1="0" y1="' + pad.top + '" x2="0" y2="' + (H - pad.bottom) + '" stroke="#8b0000" stroke-width="1" stroke-dasharray="4,3" opacity="0" pointer-events="none"/>';
        svg += '<circle class="cw-hover-dot" cx="0" cy="0" r="4" fill="#8b0000" stroke="#fffff8" stroke-width="1.5" opacity="0" pointer-events="none"/>';
        svg += '<rect class="cw-hover-bg" x="0" y="0" width="1" height="1" rx="4" fill="rgba(50,50,50,0.88)" opacity="0" pointer-events="none"/>';
        svg += '<text class="cw-hover-text" x="0" y="0" fill="white" font-size="11" font-weight="600" opacity="0" pointer-events="none"></text>';

        svg += '</svg>';
        chartEl.innerHTML = svg;

        // Bind hover events
        this._bindHover(state, chartEl, years, values, xScale, yScale, pad, W, H, plotW);
    },

    _bindHover(state, chartEl, years, values, xScale, yScale, pad, W, H, plotW) {
        var svgEl = chartEl.querySelector('svg');
        if (!svgEl) return;
        var hoverZone = svgEl.querySelector('.cw-hover-zone');
        var hoverLine = svgEl.querySelector('.cw-hover-line');
        var hoverDot = svgEl.querySelector('.cw-hover-dot');
        var hoverBg = svgEl.querySelector('.cw-hover-bg');
        var hoverText = svgEl.querySelector('.cw-hover-text');
        if (!hoverZone || !hoverLine || !hoverDot || !hoverBg || !hoverText) return;

        var self = this;

        function showHover(mouseX) {
            // Convert mouse X to year
            var rect = svgEl.getBoundingClientRect();
            var svgX = (mouseX - rect.left) * (W / rect.width);
            var yearFrac = years[0] + (svgX - pad.left) / plotW * (years[years.length - 1] - years[0]);

            // Snap to nearest year
            var nearestIdx = 0;
            var minDist = Infinity;
            for (var i = 0; i < years.length; i++) {
                var d = Math.abs(years[i] - yearFrac);
                if (d < minDist) { minDist = d; nearestIdx = i; }
            }

            var yr = years[nearestIdx];
            var val = values[nearestIdx];
            var cx = xScale(yr);
            var cy = yScale(val);

            hoverLine.setAttribute('x1', cx);
            hoverLine.setAttribute('x2', cx);
            hoverLine.setAttribute('opacity', '1');

            hoverDot.setAttribute('cx', cx);
            hoverDot.setAttribute('cy', cy);
            hoverDot.setAttribute('opacity', '1');

            var label = yr + ': ' + CurveWidget._formatValue(val, state.isPercent, state.logScale);
            hoverText.textContent = label;

            // Measure text width (approximate: ~7px per char)
            var textW = label.length * 7 + 16;
            var textH = 22;
            var tx = cx + 10;
            var ty = cy - 12;
            // Flip to left side if near right edge
            if (tx + textW > W - pad.right) tx = cx - textW - 6;
            // Keep above top edge
            if (ty - textH / 2 < pad.top) ty = pad.top + textH / 2 + 2;

            hoverBg.setAttribute('x', tx - 4);
            hoverBg.setAttribute('y', ty - textH / 2 - 2);
            hoverBg.setAttribute('width', textW);
            hoverBg.setAttribute('height', textH);
            hoverBg.setAttribute('opacity', '1');

            hoverText.setAttribute('x', tx + 4);
            hoverText.setAttribute('y', ty + 4);
            hoverText.setAttribute('opacity', '1');
        }

        function hideHover() {
            hoverLine.setAttribute('opacity', '0');
            hoverDot.setAttribute('opacity', '0');
            hoverBg.setAttribute('opacity', '0');
            hoverText.setAttribute('opacity', '0');
        }

        hoverZone.addEventListener('mousemove', function(e) { showHover(e.clientX); });
        hoverZone.addEventListener('mouseleave', hideHover);
    },

    /**
     * Render a read-only chart (no controls, no editable anchors) matching CurveWidget style.
     * @param {HTMLElement} container - DOM element to render into
     * @param {string} title - Chart title
     * @param {number[]} years - Array of years (e.g. TEMPLATE_YEARS)
     * @param {number[]} values - Array of values, one per year
     * @param {Object} [opts] - Options: isPercent, minVal, maxVal, logScale
     */
    renderReadOnly(container, title, years, values, opts) {
        if (!container) return;
        opts = opts || {};
        var isPercent = opts.isPercent || false;
        var logScale = opts.logScale || false;

        container.innerHTML = '';

        var titleEl = document.createElement('h4');
        titleEl.textContent = title;
        container.appendChild(titleEl);

        if (opts.subtitle) {
            var subtitleEl = document.createElement('div');
            subtitleEl.textContent = opts.subtitle;
            subtitleEl.style.cssText = 'font-size:11px; color:#888; margin:-6px 0 6px; font-weight:normal; font-style:italic;';
            container.appendChild(subtitleEl);
        }

        var chartWrap = document.createElement('div');
        chartWrap.className = 'curve-widget-chart';
        container.appendChild(chartWrap);

        var W = chartWrap.clientWidth || 600;
        var H = chartWrap.clientHeight || 200;
        var pad = { top: 20, right: 20, bottom: 30, left: 60 };
        var plotW = W - pad.left - pad.right;
        var plotH = H - pad.top - pad.bottom;

        var yVals = values.slice();
        var yMin = opts.minVal != null ? opts.minVal : Math.min.apply(null, yVals);
        var yMax = opts.maxVal != null ? opts.maxVal : Math.max.apply(null, yVals);

        var yScale;
        if (logScale && yMin > 0) {
            var logMin = Math.log10(Math.max(yMin, 1e-10));
            var logMax = Math.log10(Math.max(yMax, 1e-10));
            if (logMax - logMin < 1) { logMin -= 0.5; logMax += 0.5; }
            yScale = function(v) {
                var lv = Math.log10(Math.max(v, 1e-10));
                return pad.top + plotH * (1 - (lv - logMin) / (logMax - logMin));
            };
        } else {
            var range = yMax - yMin;
            if (range === 0) range = 1;
            var effMin = opts.minVal != null ? yMin : yMin - range * 0.05;
            var effMax = opts.maxVal != null ? yMax : yMax + range * 0.05;
            yScale = function(v) {
                return pad.top + plotH * (1 - (v - effMin) / (effMax - effMin));
            };
        }

        var xScale = function(yr) {
            return pad.left + plotW * (yr - years[0]) / (years[years.length - 1] - years[0]);
        };

        var svg = '<svg width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" style="font-family:\'Courier New\',Courier,monospace;">';

        // Grid lines
        var nGridLines = 5;
        for (var g = 0; g <= nGridLines; g++) {
            var gy;
            if (logScale && yMin > 0) {
                gy = Math.pow(10, logMin + (logMax - logMin) * g / nGridLines);
            } else {
                gy = (opts.minVal != null ? yMin : effMin) + ((opts.maxVal != null ? yMax : effMax) - (opts.minVal != null ? yMin : effMin)) * g / nGridLines;
            }
            var gpy = yScale(gy);
            svg += '<line x1="' + pad.left + '" y1="' + gpy + '" x2="' + (W - pad.right) + '" y2="' + gpy + '" stroke="rgba(17,17,17,0.13)" stroke-width="1"/>';
            svg += '<text x="' + (pad.left - 6) + '" y="' + (gpy + 4) + '" text-anchor="end" font-size="10" fill="#666666">' + CurveWidget._formatValue(gy, isPercent, logScale) + '</text>';
        }

        // X axis labels
        [2025, 2030, 2035, 2040].forEach(function(yr) {
            var xp = xScale(yr);
            svg += '<text x="' + xp + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="#666666">' + yr + '</text>';
            svg += '<line x1="' + xp + '" y1="' + pad.top + '" x2="' + xp + '" y2="' + (H - pad.bottom) + '" stroke="rgba(17,17,17,0.13)" stroke-width="1" stroke-dasharray="3,3"/>';
        });

        // Area fill
        var pathD = 'M' + xScale(years[0]) + ',' + yScale(values[0]);
        for (var i = 1; i < values.length; i++) {
            pathD += 'L' + xScale(years[i]) + ',' + yScale(values[i]);
        }
        var areaD = pathD + 'L' + xScale(years[years.length - 1]) + ',' + (H - pad.bottom) + 'L' + xScale(years[0]) + ',' + (H - pad.bottom) + 'Z';
        svg += '<path d="' + areaD + '" fill="rgba(85,85,85,0.1)" />';

        // Line
        svg += '<path d="' + pathD + '" fill="none" stroke="#8b0000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';

        // Dots
        values.forEach(function(v, i) {
            svg += '<circle cx="' + xScale(years[i]) + '" cy="' + yScale(v) + '" r="2" fill="#888888"/>';
        });

        // Hover elements
        svg += '<rect class="cw-hover-zone" x="' + pad.left + '" y="' + pad.top + '" width="' + plotW + '" height="' + plotH + '" fill="transparent" style="cursor:crosshair;"/>';
        svg += '<line class="cw-hover-line" x1="0" y1="' + pad.top + '" x2="0" y2="' + (H - pad.bottom) + '" stroke="#8b0000" stroke-width="1" stroke-dasharray="4,3" opacity="0" pointer-events="none"/>';
        svg += '<circle class="cw-hover-dot" cx="0" cy="0" r="4" fill="#8b0000" stroke="#fffff8" stroke-width="1.5" opacity="0" pointer-events="none"/>';
        svg += '<rect class="cw-hover-bg" x="0" y="0" width="1" height="1" rx="4" fill="rgba(50,50,50,0.88)" opacity="0" pointer-events="none"/>';
        svg += '<text class="cw-hover-text" x="0" y="0" fill="white" font-size="11" font-weight="600" opacity="0" pointer-events="none"></text>';

        svg += '</svg>';
        chartWrap.innerHTML = svg;

        // Bind hover
        var state = { isPercent: isPercent, logScale: logScale };
        this._bindHover(state, chartWrap, years, values, xScale, yScale, pad, W, H, plotW);
    }
};
