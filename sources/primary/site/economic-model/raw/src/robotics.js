/**
 * Robotics Production Forecast Module
 * Ported from robotics-widget/robotics-forecast-v3.html
 * All element IDs prefixed with 'r-' to avoid collisions with growth model.
 */
const Robotics = {
    initialized: false,
    mode: 'simple', // 'simple' or 'advanced'
    simpleInitialized: false,
    simpleWidgets: {},
    CATS: ['js', 'jm', 'jl', 'fs', 'fm', 'fl'],
    CAT_COLORS: { js: '#7cb342', jm: '#9e9e9e', jl: '#795548', fs: '#00897b', fm: '#2c5aa0', fl: '#4a148c' },
    CAT_NAMES: { js: 'Janky Small', jm: 'Janky Medium', jl: 'Janky Large', fs: 'Fancy Small', fm: 'Fancy Medium', fl: 'Fancy Large' },
    COMPONENTS: ['motors', 'hiReducers', 'loReducers', 'encoders', 'controllers', 'battery', 'chips', 'visionSensors', 'forceSensors', 'motionSensors', 'aluminum', 'wiring'],
    ROBOT_START_YEAR: 2024,

    TECH_RAMPS: {
        wwiiAircraft: {
            color: '#888888', label: 'WWII US Aircraft', startYear: 1939,
            data: [{y:0,c:5.9e3},{y:1,c:1.87e4},{y:2,c:4.5e4},{y:3,c:9.3e4},{y:4,c:1.79e5},{y:5,c:2.75e5},{y:6,c:3.06e5}]
        },
        modelT: {
            color: '#b46b00', label: 'Model T', startYear: 1908,
            data: [{y:0,c:1.1e4},{y:2,c:6.5e4},{y:4,c:3e5},{y:7,c:1.3e6},{y:10,c:3.2e6},{y:14,c:8.4e6},{y:18,c:1.47e7}]
        },
        evs: {
            color: '#31566f', label: 'Electric Vehicles', startYear: 2010,
            data: [{y:0,c:1.7e4},{y:2,c:1.8e5},{y:4,c:7e5},{y:6,c:2e6},{y:8,c:5e6},{y:10,c:1e7},{y:12,c:2.6e7},{y:14,c:6e7}]
        },
        pcs: {
            color: '#5b3a8b', label: 'Personal Computers', startYear: 1977,
            data: [{y:0,c:4.8e4},{y:3,c:2e6},{y:6,c:1e7},{y:9,c:6e7},{y:12,c:1.5e8},{y:15,c:3e8},{y:18,c:6e8}]
        },
        smartphones: {
            color: '#2a623d', label: 'Smartphones', startYear: 1996,
            data: [{y:0,c:1.5e5},{y:3,c:1e6},{y:6,c:5e6},{y:7,c:1.5e7},{y:9,c:8e7},{y:11,c:2.8e8},{y:14,c:9e8},{y:17,c:3.1e9},{y:19,c:5.8e9}]
        }
    },

    // Helper functions
    getVal(id) {
        const el = document.getElementById(id);
        return el ? parseFloat(el.value) || 0 : 0;
    },
    getInputVal(comp, cat) {
        const input = document.querySelector(`#tab-robotics input[data-comp="${comp}"][data-cat="${cat}"]`);
        return input ? parseFloat(input.value) || 0 : 0;
    },
    getCostVal(comp) {
        const input = document.querySelector(`#tab-robotics input[data-comp="${comp}"][data-field="cost"]`);
        return input ? parseFloat(input.value) || 0 : 0;
    },
    fmt(n) {
        if (!isFinite(n)) return '\u221e';
        if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
        if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
        return n.toFixed(0);
    },
    fmtDollar(n) {
        if (n >= 1e12) return '$' + (n / 1e12).toFixed(1) + 'T';
        if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
        if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
        return '$' + n.toFixed(0);
    },
    lerp(a, b, t) { return a + (b - a) * t; },

    // Core computation
    getDoublingTime(cat, year) {
        const dt2025 = this.getVal(`r-${cat}-dt-2025`), dt2030 = this.getVal(`r-${cat}-dt-2030`);
        const dt2032 = this.getVal(`r-${cat}-dt-2032`), dt2034 = this.getVal(`r-${cat}-dt-2034`), dt2040 = this.getVal(`r-${cat}-dt-2040`);
        if (year <= 2025) return dt2025;
        if (year <= 2030) return this.lerp(dt2025, dt2030, (year - 2025) / 5);
        if (year <= 2032) return this.lerp(dt2030, dt2032, (year - 2030) / 2);
        if (year <= 2034) return this.lerp(dt2032, dt2034, (year - 2032) / 2);
        if (year <= 2040) return this.lerp(dt2034, dt2040, (year - 2034) / 6);
        return dt2040;
    },

    computeProduction() {
        const results = {};
        this.CATS.forEach(cat => {
            results[cat] = [];
            const stock2025 = this.getVal(`r-${cat}-stock-2025`);
            let cumulative = stock2025, prevProd = this.getVal(`r-${cat}-prod-2025`);
            for (let year = 2025; year <= 2040; year++) {
                const dt = this.getDoublingTime(cat, year);
                const growthRate = Math.pow(2, 1 / dt);
                const prod = year === 2025 ? prevProd : prevProd * growthRate;
                cumulative += prod;
                results[cat].push({ year, prod, cumulative, dt });
                prevProd = prod;
            }
        });
        return results;
    },

    getBOMCost(cat) {
        let total = 0;
        this.COMPONENTS.forEach(comp => { total += this.getInputVal(comp, cat) * this.getCostVal(comp); });
        return total;
    },

    // FTE interpolation state (per category)
    fteInterpMethods: { js: 'smooth', jm: 'smooth', jl: 'smooth', fs: 'smooth', fm: 'smooth', fl: 'smooth' },

    getFTE(cat, year) {
        // Use interpolatePath if available, otherwise fallback
        if (typeof interpolatePath === 'function') {
            var anchors = this.getFTEAnchors(cat);
            var method = this.fteInterpMethods[cat] || 'linear';
            var result = interpolatePath(anchors, [year], method);
            return result[0] || 0;
        }
        // Fallback: hardcoded linear
        var fte2025 = this.getVal('r-fte-' + cat + '-2025') || 0.5;
        var fte2040 = this.getVal('r-fte-' + cat + '-2040') || 3;
        return this.lerp(fte2025, fte2040, (year - 2025) / 15);
    },

    getFTEAnchors(cat) {
        var anchors = [];
        var rows = document.querySelectorAll('#r-fte-body tr');
        rows.forEach(function(tr) {
            var yearEl = tr.querySelector('.r-fte-year');
            var valEl = tr.querySelector('input[data-cat="' + cat + '"]');
            if (yearEl && valEl) {
                var yr = parseInt(yearEl.value);
                var val = parseFloat(valEl.value) || 0;
                if (yr >= 2025 && yr <= 2040) {
                    anchors.push({ year: yr, value: val });
                }
            }
        });
        if (anchors.length === 0 && this.fteAnchorsData) {
            // Fallback to internal anchors data
            var self = this;
            this.fteAnchorsData.forEach(function(a) {
                anchors.push({ year: a.year, value: a[cat] || 0 });
            });
        }
        if (anchors.length === 0) {
            // Fallback to hardcoded defaults
            this.fteDefaultAnchors.forEach(function(a) {
                anchors.push({ year: a.year, value: a[cat] || 0 });
            });
        }
        return anchors.sort(function(a, b) { return a.year - b.year; });
    },

    // Get aggregate values for syncing to growth model
    getAggregates() {
        const data = this.computeProduction();
        const years = data.js.map(d => d.year);
        const result = { years: years, totalStock: [], totalFTE: [], avgFTEPerRobot: [] };
        years.forEach((yr, i) => {
            let totalStock = 0, totalFTE = 0;
            this.CATS.forEach(cat => {
                const stock = data[cat][i].cumulative;
                const fte = this.getFTE(cat, yr);
                totalStock += stock;
                totalFTE += stock * fte;
            });
            result.totalStock.push(totalStock);
            result.totalFTE.push(totalFTE);
            result.avgFTEPerRobot.push(totalStock > 0 ? totalFTE / totalStock : 0);
        });
        return result;
    },

    // SVG helpers
    svgEl(tag, attrs) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
    },
    buildChart(opts) {
        opts = opts || {};
        const width = opts.width || 1200, height = opts.height || 500;
        const margin = opts.margin || { top: 25, right: 120, bottom: 55, left: 80 };
        const svg = this.svgEl('svg', { viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'xMidYMid meet' });
        const plotW = width - margin.left - margin.right, plotH = height - margin.top - margin.bottom;
        const g = this.svgEl('g', { transform: `translate(${margin.left},${margin.top})` });
        svg.appendChild(g);
        return { svg, g, plotW, plotH, margin, width, height };
    },
    addGrid(g, plotW, plotH, xTicks, yTicks) {
        xTicks.forEach(x => g.appendChild(this.svgEl('line', { x1: x, y1: 0, x2: x, y2: plotH, stroke: '#ddd', 'stroke-width': 1 })));
        yTicks.forEach(y => g.appendChild(this.svgEl('line', { x1: 0, y1: y, x2: plotW, y2: y, stroke: '#ddd', 'stroke-width': 1 })));
    },
    drawLine(g, pts, color, dash, width) {
        width = width || 2.5;
        if (pts.length < 2) return;
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        const attrs = { d, fill: 'none', stroke: color, 'stroke-width': width };
        if (dash) attrs['stroke-dasharray'] = dash;
        g.appendChild(this.svgEl('path', attrs));
    },
    drawDots(g, pts, color, r) {
        r = r || 4;
        pts.forEach(p => g.appendChild(this.svgEl('circle', { cx: p[0], cy: p[1], r, fill: color, stroke: '#fff', 'stroke-width': 1.5 })));
    },

    // Chart renderers
    renderProductionChart(data) {
        const wrap = document.getElementById('r-production-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH, margin, width, height } = this.buildChart();
        const years = data.js.map(d => d.year);
        const allVals = [];
        this.CATS.forEach(cat => data[cat].forEach(d => allVals.push(d.prod)));
        let totalByYear = years.map((_, i) => this.CATS.reduce((s, c) => s + data[c][i].prod, 0));
        allVals.push(...totalByYear);
        const logMin = Math.floor(Math.log10(Math.min(...allVals))), logMax = Math.ceil(Math.log10(Math.max(...allVals)));
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => plotH - ((Math.log10(Math.max(v, 1)) - logMin) / (logMax - logMin)) * plotH;
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = this.fmt(v); g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        this.CATS.forEach(cat => {
            const pts = data[cat].map((d, i) => [xScale(i), yScale(d.prod)]);
            this.drawLine(g, pts, this.CAT_COLORS[cat], null, 2.5);
        });
        const totalPts = years.map((_, i) => [xScale(i), yScale(totalByYear[i])]);
        this.drawLine(g, totalPts, '#333', null, 3.5);
        this.drawDots(g, totalPts, '#333', 4);
        const lg = this.svgEl('g', { transform: `translate(${plotW + 10}, 0)` });
        [...this.CATS, 'total'].forEach((cat, i) => {
            const color = cat === 'total' ? '#333' : this.CAT_COLORS[cat];
            const label = cat === 'total' ? 'Total' : this.CAT_NAMES[cat];
            lg.appendChild(this.svgEl('rect', { x: 0, y: i * 18, width: 12, height: 12, fill: color, rx: 2 }));
            const txt = this.svgEl('text', { x: 18, y: i * 18 + 11, fill: '#333', 'font-size': 11, 'font-weight': '500' });
            txt.textContent = label; lg.appendChild(txt);
        });
        g.appendChild(lg);
        wrap.appendChild(svg);
    },

    renderDoublingChart(data) {
        const wrap = document.getElementById('r-doubling-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart();
        const years = data.js.map(d => d.year);
        const logMin = Math.log10(0.3), logMax = Math.log10(10);
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => plotH - ((Math.log10(Math.max(v, 0.3)) - logMin) / (logMax - logMin)) * plotH;
        const yTicks = [0.5, 1, 2, 5, 10];
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = v + 'yr'; g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        this.CATS.forEach(cat => {
            const pts = data[cat].map((d, i) => [xScale(i), yScale(d.dt)]);
            this.drawLine(g, pts, this.CAT_COLORS[cat], null, 2.5);
            this.drawDots(g, pts, this.CAT_COLORS[cat], 4);
        });
        const lg = this.svgEl('g', { transform: `translate(${plotW + 10}, 0)` });
        this.CATS.forEach((cat, i) => {
            lg.appendChild(this.svgEl('rect', { x: 0, y: i * 18, width: 12, height: 12, fill: this.CAT_COLORS[cat], rx: 2 }));
            const txt = this.svgEl('text', { x: 18, y: i * 18 + 11, fill: '#333', 'font-size': 11, 'font-weight': '500' });
            txt.textContent = this.CAT_NAMES[cat]; lg.appendChild(txt);
        });
        g.appendChild(lg);
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -55, 'text-anchor': 'middle', fill: '#333', 'font-size': 14, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'Doubling Time (log)'; g.appendChild(yLbl);
        wrap.appendChild(svg);
    },

    // Catmull-Rom spline → SVG cubic bezier path
    _smoothPath(pts) {
        if (pts.length < 2) return '';
        if (pts.length === 2) return `M${pts[0][0]},${pts[0][1]}L${pts[1][0]},${pts[1][1]}`;
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[Math.max(i - 1, 0)];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[Math.min(i + 2, pts.length - 1)];
            const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
            const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
            const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
            const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
            d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]}`;
        }
        return d;
    },

    renderComparisonChart(data) {
        const wrap = document.getElementById('r-comparison-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const font = "'SFMono-Regular', Menlo, Consolas, monospace";
        const robotColor = '#8b0000';
        const { svg, g, plotW, plotH } = this.buildChart({ width: 1100, height: 480, margin: { top: 20, right: 200, bottom: 50, left: 70 } });

        // Build robot cumulative production — start at yr=0 with 2025 production
        let robotCum = 0;
        const robotData = [];
        for (let year = 2025; year <= 2040; year++) {
            let yearProd = 0;
            this.CATS.forEach(cat => yearProd += data[cat][year - 2025].prod);
            robotCum += yearProd;
            robotData.push({ yr: year - 2025, cum: robotCum, year });
        }

        // Scales
        const allCum = [...robotData.map(d => d.cum)];
        Object.values(this.TECH_RAMPS).forEach(tr => tr.data.forEach(d => allCum.push(d.c)));
        const logMin = Math.floor(Math.log10(Math.min(...allCum.filter(v => v > 0))));
        const logMax = Math.ceil(Math.log10(Math.max(...allCum)));
        const xMax = 20;
        const xScale = yr => (yr / xMax) * plotW;
        const yScale = v => plotH - ((Math.log10(Math.max(v, 1)) - logMin) / (logMax - logMin)) * plotH;

        // Defs: gradient for robot fill
        const defs = this.svgEl('defs', {});
        const grad = this.svgEl('linearGradient', { id: 'rcGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
        grad.appendChild(this.svgEl('stop', { offset: '0%', 'stop-color': robotColor, 'stop-opacity': '0.18' }));
        grad.appendChild(this.svgEl('stop', { offset: '100%', 'stop-color': robotColor, 'stop-opacity': '0.01' }));
        defs.appendChild(grad);
        svg.insertBefore(defs, svg.firstChild);

        // Horizontal grid lines only (cleaner)
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        yTicks.forEach(v => {
            g.appendChild(this.svgEl('line', { x1: 0, y1: yScale(v), x2: plotW, y2: yScale(v), stroke: '#e5e7eb', 'stroke-width': 1 }));
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 4, 'text-anchor': 'end', fill: '#9ca3af', 'font-size': 11, 'font-family': font });
            txt.textContent = this.fmt(v);
            g.appendChild(txt);
        });

        // X-axis baseline + tick labels
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#d1d5db', 'stroke-width': 1 }));
        [0, 5, 10, 15, 20].forEach(yr => {
            const x = xScale(yr);
            g.appendChild(this.svgEl('line', { x1: x, y1: plotH, x2: x, y2: plotH + 5, stroke: '#d1d5db', 'stroke-width': 1 }));
            const txt = this.svgEl('text', { x, y: plotH + 20, 'text-anchor': 'middle', fill: '#9ca3af', 'font-size': 11, 'font-family': font });
            txt.textContent = yr;
            g.appendChild(txt);
        });

        // X-axis title
        const xLbl = this.svgEl('text', { x: plotW / 2, y: plotH + 42, 'text-anchor': 'middle', fill: '#6b7280', 'font-size': 12, 'font-family': font });
        xLbl.textContent = 'Years since launch';
        g.appendChild(xLbl);

        // Tech ramp smooth lines + direct end labels
        Object.values(this.TECH_RAMPS).forEach(tr => {
            const pts = tr.data.filter(d => d.y <= xMax).map(d => [xScale(d.y), yScale(d.c)]);
            if (pts.length < 2) return;
            const pathD = this._smoothPath(pts);
            g.appendChild(this.svgEl('path', { d: pathD, fill: 'none', stroke: tr.color, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }));
            // Direct end label
            const last = pts[pts.length - 1];
            const lbl = this.svgEl('text', { x: last[0] + 8, y: last[1] + 4, fill: tr.color, 'font-size': 11.5, 'font-weight': '600', 'font-family': font });
            lbl.textContent = tr.label;
            g.appendChild(lbl);
        });

        // Robot forecast: gradient fill + bold smooth line
        const rPts = robotData.filter(d => d.yr <= xMax).map(d => [xScale(d.yr), yScale(d.cum)]);
        if (rPts.length > 1) {
            const smoothD = this._smoothPath(rPts);
            const areaD = smoothD + ` L${rPts[rPts.length-1][0]},${plotH} L${rPts[0][0]},${plotH} Z`;
            g.appendChild(this.svgEl('path', { d: areaD, fill: 'url(#rcGrad)' }));
            g.appendChild(this.svgEl('path', { d: smoothD, fill: 'none', stroke: robotColor, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
            // Start & end dots only
            [rPts[0], rPts[rPts.length - 1]].forEach(p => {
                g.appendChild(this.svgEl('circle', { cx: p[0], cy: p[1], r: 4, fill: robotColor, stroke: '#fff', 'stroke-width': 2 }));
            });
            // Direct end label
            const last = rPts[rPts.length - 1];
            const lbl = this.svgEl('text', { x: last[0] + 8, y: last[1] + 5, fill: robotColor, 'font-size': 12, 'font-weight': '700', 'font-family': font });
            lbl.textContent = 'Robots (forecast)';
            g.appendChild(lbl);
        }

        wrap.appendChild(svg);
    },

    renderMarketChart(data) {
        const wrap = document.getElementById('r-market-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH, margin, width, height } = this.buildChart();
        const years = data.js.map(d => d.year);
        const wrights = this.getVal('r-wrights') / 100, asmMult = this.getVal('r-asm-mult'), laborMult = this.getVal('r-labor-mult');
        let cumulativeTotal = 0;
        const marketData = [];
        const firstYearTotal = this.CATS.reduce((s, c) => s + data[c][0].prod, 0);
        for (let i = 0; i < years.length; i++) {
            let yearProd = 0;
            this.CATS.forEach(cat => yearProd += data[cat][i].prod);
            cumulativeTotal += yearProd;
            const doublings = Math.log2(Math.max(cumulativeTotal, 1) / Math.max(firstYearTotal, 1));
            const costFactor = Math.pow(1 - wrights, doublings);
            let revenue = 0;
            this.CATS.forEach(cat => {
                const bom = this.getBOMCost(cat) * costFactor;
                revenue += data[cat][i].prod * bom * asmMult * laborMult;
            });
            marketData.push({ year: years[i], value: revenue / 1e9 });
        }
        const allVals = marketData.map(d => d.value).filter(v => v > 0);
        const logMin = Math.floor(Math.log10(Math.min(...allVals)));
        const logMax = Math.ceil(Math.log10(Math.max(...allVals)));
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => v > 0 ? plotH - ((Math.log10(v) - logMin) / (logMax - logMin)) * plotH : plotH;
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = '$' + (v >= 1000 ? (v / 1000).toFixed(0) + 'T' : v.toFixed(0) + 'B'); g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        const pts = marketData.map((d, i) => [xScale(i), yScale(d.value)]);
        let areaD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        areaD += ` L${pts[pts.length-1][0]},${plotH} L${pts[0][0]},${plotH} Z`;
        g.appendChild(this.svgEl('path', { d: areaD, fill: '#555', opacity: 0.15 }));
        this.drawLine(g, pts, '#555', null, 3.5);
        this.drawDots(g, pts, '#555', 4);
        [0, Math.floor(years.length / 2), years.length - 1].forEach(i => {
            const d = marketData[i];
            const lbl = this.svgEl('text', { x: xScale(i), y: yScale(d.value) - 12, 'text-anchor': 'middle', fill: '#555', 'font-size': 13, 'font-weight': 'bold' });
            lbl.textContent = '$' + (d.value >= 1000 ? (d.value / 1000).toFixed(1) + 'T' : d.value.toFixed(0) + 'B'); g.appendChild(lbl);
        });
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -60, 'text-anchor': 'middle', fill: '#333', 'font-size': 14, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'Market Size (log)'; g.appendChild(yLbl);
        const market2040El = document.getElementById('r-market-2040');
        if (market2040El) market2040El.textContent = this.fmtDollar(marketData[marketData.length - 1].value * 1e9);
        wrap.appendChild(svg);
    },

    renderStackedAreaChart(wrap, years, dataByYear, yLabel) {
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart({ margin: { top: 25, right: 120, bottom: 55, left: 60 } });
        const xScale = i => (i / (years.length - 1)) * plotW;
        const stackedData = years.map((yr, i) => {
            const total = this.CATS.reduce((s, c) => s + dataByYear[c][i], 0);
            let cumPct = 0;
            const row = { year: yr };
            this.CATS.forEach(c => {
                const pct = total > 0 ? (dataByYear[c][i] / total) * 100 : 0;
                row[c + '_start'] = cumPct;
                row[c + '_end'] = cumPct + pct;
                row[c + '_pct'] = pct;
                cumPct += pct;
            });
            return row;
        });
        const yScale = v => plotH - (v / 100) * plotH;
        const yTicks = [0, 25, 50, 75, 100];
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -8, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 12 });
            txt.textContent = v + '%'; g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 20, 'text-anchor': 'middle', fill: '#444', 'font-size': 12 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        this.CATS.slice().reverse().forEach(cat => {
            const pts = stackedData.map((d, i) => [xScale(i), yScale(d[cat + '_end'])]);
            const ptsBottom = stackedData.map((d, i) => [xScale(i), yScale(d[cat + '_start'])]).reverse();
            let areaD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
            areaD += ptsBottom.map(p => `L${p[0]},${p[1]}`).join(' ');
            areaD += ' Z';
            g.appendChild(this.svgEl('path', { d: areaD, fill: this.CAT_COLORS[cat], opacity: 0.75 }));
        });
        const lg = this.svgEl('g', { transform: `translate(${plotW + 12}, 10)` });
        this.CATS.forEach((cat, i) => {
            lg.appendChild(this.svgEl('rect', { x: 0, y: i * 18, width: 12, height: 12, fill: this.CAT_COLORS[cat], rx: 2 }));
            const txt = this.svgEl('text', { x: 18, y: i * 18 + 11, fill: '#333', 'font-size': 11, 'font-weight': '500' });
            txt.textContent = this.CAT_NAMES[cat]; lg.appendChild(txt);
        });
        g.appendChild(lg);
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -40, 'text-anchor': 'middle', fill: '#333', 'font-size': 13, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = yLabel; g.appendChild(yLbl);
        wrap.appendChild(svg);
    },

    renderStockTotalChart(data) {
        const wrap = document.getElementById('r-stock-total-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart();
        const years = data.js.map(d => d.year);
        const allVals = [];
        this.CATS.forEach(cat => data[cat].forEach(d => allVals.push(d.cumulative)));
        let totalByYear = years.map((_, i) => this.CATS.reduce((s, c) => s + data[c][i].cumulative, 0));
        allVals.push(...totalByYear);
        const posVals = allVals.filter(v => v > 0);
        const logMin = Math.floor(Math.log10(Math.min(...posVals))), logMax = Math.ceil(Math.log10(Math.max(...posVals)));
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => plotH - ((Math.log10(Math.max(v, 1)) - logMin) / (logMax - logMin)) * plotH;
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = this.fmt(v); g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        this.CATS.forEach(cat => {
            const pts = data[cat].map((d, i) => [xScale(i), yScale(d.cumulative)]);
            this.drawLine(g, pts, this.CAT_COLORS[cat], null, 2.5);
        });
        const totalPts = years.map((_, i) => [xScale(i), yScale(totalByYear[i])]);
        this.drawLine(g, totalPts, '#333', null, 3.5);
        this.drawDots(g, totalPts, '#333', 4);
        const lg = this.svgEl('g', { transform: `translate(${plotW + 10}, 0)` });
        [...this.CATS, 'total'].forEach((cat, i) => {
            const color = cat === 'total' ? '#333' : this.CAT_COLORS[cat];
            const label = cat === 'total' ? 'Total' : this.CAT_NAMES[cat];
            lg.appendChild(this.svgEl('rect', { x: 0, y: i * 18, width: 12, height: 12, fill: color, rx: 2 }));
            const txt = this.svgEl('text', { x: 18, y: i * 18 + 11, fill: '#333', 'font-size': 11, 'font-weight': '500' });
            txt.textContent = label; lg.appendChild(txt);
        });
        g.appendChild(lg);
        wrap.appendChild(svg);
    },

    renderStockShareChart(data) {
        const wrap = document.getElementById('r-stock-share-chart');
        if (!wrap) return;
        const years = data.js.map(d => d.year);
        const dataByYear = {};
        this.CATS.forEach(c => { dataByYear[c] = data[c].map(d => d.cumulative); });
        this.renderStackedAreaChart(wrap, years, dataByYear, 'Share of Installed Base');
    },

    renderLaborShareChart(data) {
        const wrap = document.getElementById('r-labor-share-chart');
        if (!wrap) return;
        const years = data.js.map(d => d.year);
        const dataByYear = {};
        this.CATS.forEach(c => {
            dataByYear[c] = data[c].map((d, i) => d.cumulative * this.getFTE(c, years[i]));
        });
        this.renderStackedAreaChart(wrap, years, dataByYear, 'Share of FTE Capacity');
    },

    renderWorkforceChart(data) {
        const wrap = document.getElementById('r-workforce-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart({ margin: { top: 25, right: 120, bottom: 55, left: 85 } });
        const years = data.js.map(d => d.year);
        const workforceData = years.map((yr, i) => {
            let total = 0;
            this.CATS.forEach(c => { total += data[c][i].cumulative * this.getFTE(c, yr); });
            return { year: yr, total };
        });
        const allVals = workforceData.map(d => d.total).filter(v => v > 0);
        const logMin = Math.floor(Math.log10(Math.min(...allVals)));
        const logMax = Math.ceil(Math.log10(Math.max(...allVals)));
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => v > 0 ? plotH - ((Math.log10(v) - logMin) / (logMax - logMin)) * plotH : plotH;
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = this.fmt(v); g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        const totalPts = workforceData.map((d, i) => [xScale(i), yScale(d.total)]);
        if (totalPts.length > 1) {
            let areaD = totalPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
            areaD += ` L${totalPts[totalPts.length-1][0]},${plotH} L${totalPts[0][0]},${plotH} Z`;
            g.appendChild(this.svgEl('path', { d: areaD, fill: '#8b0000', opacity: 0.12 }));
        }
        this.drawLine(g, totalPts, '#8b0000', null, 4);
        this.drawDots(g, totalPts, '#8b0000', 4);
        const lastD = workforceData[workforceData.length - 1];
        const lbl = this.svgEl('text', { x: xScale(years.length - 1) + 8, y: yScale(lastD.total), fill: '#8b0000', 'font-size': 12, 'font-weight': 'bold' });
        lbl.textContent = this.fmt(lastD.total) + ' FTE'; g.appendChild(lbl);
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -60, 'text-anchor': 'middle', fill: '#333', 'font-size': 14, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'Human-Equiv. FTEs (log)'; g.appendChild(yLbl);
        wrap.appendChild(svg);
    },

    renderComponentCostChart(data) {
        const wrap = document.getElementById('r-component-cost-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart({ margin: { top: 25, right: 80, bottom: 55, left: 70 } });
        const years = data.js.map(d => d.year);
        const wrights = this.getVal('r-wrights') / 100;
        let cumulativeTotal = 0;
        const firstYearTotal = this.CATS.reduce((s, c) => s + data[c][0].prod, 0);
        const costData = [];
        for (let i = 0; i < years.length; i++) {
            let yearProd = 0;
            this.CATS.forEach(cat => yearProd += data[cat][i].prod);
            cumulativeTotal += yearProd;
            const doublings = Math.log2(Math.max(cumulativeTotal, 1) / Math.max(firstYearTotal, 1));
            const costIndex = Math.pow(1 - wrights, doublings) * 100;
            costData.push({ year: years[i], index: costIndex, doublings });
        }
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => plotH - (v / 100) * plotH;
        const yTicks = [0, 20, 40, 60, 80, 100];
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -8, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 12 });
            txt.textContent = v + '%'; g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 12 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        const pts = costData.map((d, i) => [xScale(i), yScale(d.index)]);
        let areaD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        areaD += ` L${pts[pts.length-1][0]},${plotH} L${pts[0][0]},${plotH} Z`;
        g.appendChild(this.svgEl('path', { d: areaD, fill: '#555', opacity: 0.15 }));
        this.drawLine(g, pts, '#555', null, 3);
        this.drawDots(g, pts, '#555', 4);
        [0, years.length - 1].forEach(i => {
            const d = costData[i];
            const lbl = this.svgEl('text', { x: xScale(i), y: yScale(d.index) - 12, 'text-anchor': 'middle', fill: '#555', 'font-size': 12, 'font-weight': 'bold' });
            lbl.textContent = d.index.toFixed(0) + '%'; g.appendChild(lbl);
        });
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -50, 'text-anchor': 'middle', fill: '#333', 'font-size': 13, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'Cost Index (2025 = 100%)'; g.appendChild(yLbl);
        wrap.appendChild(svg);
    },

    renderRobotCostChart(data) {
        const wrap = document.getElementById('r-robot-cost-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart();
        const years = data.js.map(d => d.year);
        const wrights = this.getVal('r-wrights') / 100, asmMult = this.getVal('r-asm-mult'), laborMult = this.getVal('r-labor-mult');
        let cumulativeTotal = 0;
        const firstYearTotal = this.CATS.reduce((s, c) => s + data[c][0].prod, 0);
        const costFactors = [];
        for (let i = 0; i < years.length; i++) {
            let yearProd = 0;
            this.CATS.forEach(cat => yearProd += data[cat][i].prod);
            cumulativeTotal += yearProd;
            const doublings = Math.log2(Math.max(cumulativeTotal, 1) / Math.max(firstYearTotal, 1));
            costFactors.push(Math.pow(1 - wrights, doublings));
        }
        const costData = {};
        this.CATS.forEach(cat => {
            const baseBOM = this.getBOMCost(cat);
            costData[cat] = years.map((yr, i) => ({ year: yr, cost: baseBOM * costFactors[i] * asmMult * laborMult }));
        });
        const allCosts = [];
        this.CATS.forEach(cat => costData[cat].forEach(d => allCosts.push(d.cost)));
        const logMin = Math.floor(Math.log10(Math.min(...allCosts.filter(v => v > 0))));
        const logMax = Math.ceil(Math.log10(Math.max(...allCosts)));
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => v > 0 ? plotH - ((Math.log10(v) - logMin) / (logMax - logMin)) * plotH : plotH;
        const yTicks = [];
        for (let exp = logMin; exp <= logMax; exp++) yTicks.push(Math.pow(10, exp));
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = this.fmtDollar(v); g.appendChild(txt);
        });
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });
        this.CATS.forEach(cat => {
            const pts = costData[cat].map((d, i) => [xScale(i), yScale(d.cost)]);
            this.drawLine(g, pts, this.CAT_COLORS[cat], null, 2.5);
            this.drawDots(g, pts, this.CAT_COLORS[cat], 3);
        });
        const lg = this.svgEl('g', { transform: `translate(${plotW + 10}, 0)` });
        this.CATS.forEach((cat, i) => {
            lg.appendChild(this.svgEl('rect', { x: 0, y: i * 18, width: 12, height: 12, fill: this.CAT_COLORS[cat], rx: 2 }));
            const txt = this.svgEl('text', { x: 18, y: i * 18 + 11, fill: '#333', 'font-size': 11, 'font-weight': '500' });
            txt.textContent = this.CAT_NAMES[cat]; lg.appendChild(txt);
        });
        g.appendChild(lg);
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -60, 'text-anchor': 'middle', fill: '#333', 'font-size': 14, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'Unit Cost (log)'; g.appendChild(yLbl);
        wrap.appendChild(svg);
    },

    // BOM and summary updates
    updateBOMTable() {
        const asmMult = this.getVal('r-asm-mult'), laborMult = this.getVal('r-labor-mult');
        this.CATS.forEach(cat => {
            const bom = this.getBOMCost(cat);
            const bomEl = document.getElementById(`r-bom-${cat}`);
            const totalEl = document.getElementById(`r-total-cost-${cat}`);
            if (bomEl) bomEl.textContent = this.fmtDollar(bom);
            if (totalEl) totalEl.textContent = this.fmtDollar(bom * asmMult * laborMult);
        });
    },

    updateSummary(data) {
        let total2025 = 0, total2030 = 0, total2040 = 0, cum2040 = 0;
        this.CATS.forEach(cat => {
            total2025 += data[cat][0].prod;
            total2030 += data[cat][5].prod;
            total2040 += data[cat][15].prod;
            cum2040 += data[cat][15].cumulative;
        });
        const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setEl('r-total-2025', this.fmt(total2025));
        setEl('r-total-2030', this.fmt(total2030));
        setEl('r-total-2040', this.fmt(total2040));
        setEl('r-cum-2040', this.fmt(cum2040));
    },

    // Master update — all Robotics tab content (Quantity + Efficiency + Cost charts)
    update() {
        this.updateRoboticsTab();
        this.updateExtras();
        if (this.mode === 'advanced') this._renderAdvancedSummary();
    },

    // Init: route to simple or advanced mode (with visibility toggle)
    init() {
        this.setMode(this.mode, true);
    },

    async _autoLoadCSVs() {
        try {
            const catResp = await fetch('category_params.csv');
            if (catResp.ok) {
                const catText = await catResp.text();
                this._loadCSV(catText);
            }
        } catch (e) { /* ignore */ }
        try {
            const fteResp = await fetch('fte_params.csv');
            if (fteResp.ok) {
                const fteText = await fteResp.text();
                this._loadFTECSV(fteText);
            }
        } catch (e) { /* ignore */ }
    },

    _loadCSV(csvText) {
        const lines = csvText.trim().split('\n');
        if (lines.length < 2) return;
        const header = lines[0].split(',').map(s => s.trim());
        const catIdx = header.indexOf('Category');
        const prodIdx = header.indexOf('2025_Prod');
        const stockIdx = header.indexOf('2025_Stock');
        const dt25Idx = header.indexOf('2025_DT');
        const dt30Idx = header.indexOf('2030_DT');
        const dt32Idx = header.indexOf('2032_DT');
        const dt34Idx = header.indexOf('2034_DT');
        const dt40Idx = header.indexOf('2040_DT');
        const dt35Idx = header.indexOf('2035_DT');
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map(s => s.trim());
            const cat = (cols[catIdx] || '').toLowerCase();
            if (!this.CATS.includes(cat)) continue;
            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if (el && val && !isNaN(parseFloat(val))) el.value = parseFloat(val);
            };
            setVal(`r-${cat}-prod-2025`, cols[prodIdx]);
            if (stockIdx >= 0) setVal(`r-${cat}-stock-2025`, cols[stockIdx]);
            setVal(`r-${cat}-dt-2025`, cols[dt25Idx]);
            setVal(`r-${cat}-dt-2030`, cols[dt30Idx]);
            if (dt32Idx >= 0) setVal(`r-${cat}-dt-2032`, cols[dt32Idx]);
            if (dt34Idx >= 0) setVal(`r-${cat}-dt-2034`, cols[dt34Idx]);
            if (dt35Idx >= 0 && dt34Idx < 0) setVal(`r-${cat}-dt-2034`, cols[dt35Idx]);
            setVal(`r-${cat}-dt-2040`, cols[dt40Idx]);
        }
    },

    _loadFTECSV(csvText) {
        const lines = csvText.trim().split('\n');
        if (lines.length < 2) return;
        const header = lines[0].split(',').map(s => s.trim().toLowerCase());
        const yearIdx = header.indexOf('year');
        const catIdxs = {};
        this.CATS.forEach(c => { catIdxs[c] = header.indexOf(c); });
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map(s => s.trim());
            const yr = cols[yearIdx];
            if (!['2025', '2030', '2035', '2040'].includes(yr)) continue;
            this.CATS.forEach(c => {
                const idx = catIdxs[c];
                if (idx >= 0) {
                    const el = document.getElementById(`r-fte-${c}-${yr}`);
                    if (el) el.value = parseFloat(cols[idx]) || 0;
                }
            });
        }
    },

    // ========================================
    // Enhanced FTE table — dynamic anchor years + interpolation selector
    // ========================================
    fteDefaultAnchors: [
        { year: 2025, js: 0.05, jm: 0.1, jl: 2, fs: 0.05, fm: 0.2, fl: 0.4 },
        { year: 2030, js: 0.1, jm: 0.2, jl: 3, fs: 0.1, fm: 0.4, fl: 0.8 },
        { year: 2035, js: 1.0, jm: 3, jl: 8, fs: 1.5, fm: 6, fl: 25 },
        { year: 2040, js: 1.2, jm: 4, jl: 10, fs: 2, fm: 8, fl: 30 }
    ],
    fteAnchorsData: null, // Will be initialized from defaults

    buildFTETable() {
        if (!this.fteAnchorsData) {
            this.fteAnchorsData = JSON.parse(JSON.stringify(this.fteDefaultAnchors));
        }
        var self = this;
        var container = document.getElementById('r-fte-section-content');
        if (!container) return;
        container.innerHTML = '';

        // Interpolation selectors row
        var interpRow = document.createElement('div');
        interpRow.className = 'r-fte-interp-row';
        interpRow.innerHTML = '<span class="r-fte-interp-label">Interpolation method:</span>';
        this.CATS.forEach(function(cat) {
            var wrap = document.createElement('span');
            wrap.className = 'r-fte-interp-item';
            var label = document.createElement('span');
            label.className = 'r-fte-interp-cat-label';
            label.textContent = self.CAT_NAMES[cat] + ': ';
            label.style.color = self.CAT_COLORS[cat];
            var sel = document.createElement('select');
            sel.dataset.interpCat = cat;
            [['linear', 'Linear'], ['exponential', 'Exponential'], ['smooth', 'Smooth'], ['sigmoid', 'Sigmoid']].forEach(function(pair) {
                var opt = document.createElement('option');
                opt.value = pair[0];
                opt.textContent = pair[1];
                if (self.fteInterpMethods[cat] === pair[0]) opt.selected = true;
                sel.appendChild(opt);
            });
            sel.addEventListener('change', function() {
                self.fteInterpMethods[cat] = this.value;
                self.renderFTESparklines();
                self.update();
            });
            wrap.appendChild(label);
            wrap.appendChild(sel);
            interpRow.appendChild(wrap);
        });
        container.appendChild(interpRow);

        // Table
        var table = document.createElement('table');
        table.className = 'r-fte-table';
        var thead = document.createElement('thead');
        var hRow = document.createElement('tr');
        hRow.innerHTML = '<th style="width:60px;">Year</th>';
        this.CATS.forEach(function(cat) {
            hRow.innerHTML += '<th class="r-cat-col-' + cat + '">' + self.CAT_NAMES[cat] + '</th>';
        });
        hRow.innerHTML += '<th style="width:40px;"></th>';
        thead.appendChild(hRow);
        table.appendChild(thead);

        var tbody = document.createElement('tbody');
        tbody.id = 'r-fte-body';
        this.fteAnchorsData.forEach(function(anchor, idx) {
            var tr = self._buildFTERow(anchor, idx);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);

        var tfoot = document.createElement('tfoot');
        var tfRow = document.createElement('tr');
        tfRow.innerHTML = '<td colspan="' + (self.CATS.length + 2) + '"><button id="r-add-fte-year" class="curve-widget-add-btn">+ Add Anchor Year</button></td>';
        tfoot.appendChild(tfRow);
        table.appendChild(tfoot);
        container.appendChild(table);

        // Add year button
        var addBtn = container.querySelector('#r-add-fte-year');
        if (addBtn) {
            addBtn.addEventListener('click', function() {
                var usedYears = self.fteAnchorsData.map(function(a) { return a.year; });
                var newYear = 2032;
                for (var y = 2025; y <= 2040; y++) {
                    if (usedYears.indexOf(y) === -1) { newYear = y; break; }
                }
                var newRow = { year: newYear };
                self.CATS.forEach(function(cat) {
                    // Interpolate from existing anchors
                    var anchors = self.fteAnchorsData.map(function(a) { return { year: a.year, value: a[cat] }; });
                    var val = interpolatePath(anchors, [newYear], self.fteInterpMethods[cat] || 'linear');
                    newRow[cat] = parseFloat(val[0].toFixed(3));
                });
                self.fteAnchorsData.push(newRow);
                self.fteAnchorsData.sort(function(a, b) { return a.year - b.year; });
                self.buildFTETable();
                self.renderFTESparklines();
                self.update();
            });
        }

        // Sparklines container
        var sparkDiv = document.createElement('div');
        sparkDiv.id = 'r-fte-sparklines';
        sparkDiv.className = 'r-fte-sparklines';
        container.appendChild(sparkDiv);
        this.renderFTESparklines();
    },

    _buildFTERow(anchor, idx) {
        var self = this;
        var tr = document.createElement('tr');

        var yearTd = document.createElement('td');
        var yearInput = document.createElement('input');
        yearInput.type = 'number';
        yearInput.className = 'r-fte-year';
        yearInput.value = anchor.year;
        yearInput.min = 2025;
        yearInput.max = 2040;
        yearInput.step = 1;
        yearInput.style.width = '60px';
        yearInput.addEventListener('input', function() {
            var yr = parseInt(this.value);
            if (yr >= 2025 && yr <= 2040) {
                self.fteAnchorsData[idx].year = yr;
                self.renderFTESparklines();
                self.update();
            }
        });
        yearTd.appendChild(yearInput);
        tr.appendChild(yearTd);

        this.CATS.forEach(function(cat) {
            var td = document.createElement('td');
            td.className = 'r-cat-col-' + cat;
            var input = document.createElement('input');
            input.type = 'number';
            input.dataset.cat = cat;
            input.value = anchor[cat];
            input.step = '0.05';
            input.style.width = '70px';
            input.addEventListener('input', function() {
                self.fteAnchorsData[idx][cat] = parseFloat(this.value) || 0;
                self.renderFTESparklines();
                self.update();
            });
            td.appendChild(input);
            tr.appendChild(td);
        });

        // Remove button
        var removeTd = document.createElement('td');
        if (this.fteAnchorsData.length > 2) {
            var removeBtn = document.createElement('span');
            removeBtn.className = 'remove-anchor';
            removeBtn.textContent = '\u00D7';
            removeBtn.style.cursor = 'pointer';
            removeBtn.addEventListener('click', function() {
                self.fteAnchorsData.splice(idx, 1);
                self.buildFTETable();
                self.renderFTESparklines();
                self.update();
            });
            removeTd.appendChild(removeBtn);
        }
        tr.appendChild(removeTd);
        return tr;
    },

    renderFTESparklines() {
        var container = document.getElementById('r-fte-sparklines');
        if (!container) return;
        container.innerHTML = '';
        var self = this;
        var years = [];
        for (var y = 2025; y <= 2040; y++) years.push(y);

        var grid = document.createElement('div');
        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
        grid.style.gap = '12px';

        this.CATS.forEach(function(cat) {
            var anchors = self.fteAnchorsData.map(function(a) { return { year: a.year, value: a[cat] }; });
            var method = self.fteInterpMethods[cat] || 'linear';
            var values = interpolatePath(anchors, years, method);

            var box = document.createElement('div');
            box.className = 'r-fte-sparkline-box';
            box.style.borderColor = self.CAT_COLORS[cat];
            box.style.position = 'relative';
            var label = document.createElement('div');
            label.className = 'r-fte-sparkline-label';
            label.style.color = self.CAT_COLORS[cat];
            label.textContent = self.CAT_NAMES[cat] + ' (FTE/robot)';
            box.appendChild(label);

            var W = 320, H = 140;
            var pad = { top: 10, right: 12, bottom: 28, left: 42 };
            var plotW = W - pad.left - pad.right;
            var plotH = H - pad.top - pad.bottom;
            var maxV = Math.max.apply(null, values);
            var minV = Math.min.apply(null, values);
            if (maxV === minV) maxV = minV + 1;
            // Add 10% vertical padding
            var range = maxV - minV;
            var yMin = Math.max(0, minV - range * 0.1);
            var yMax = maxV + range * 0.1;
            var xS = function(i) { return pad.left + plotW * i / (years.length - 1); };
            var yS = function(v) { return pad.top + plotH * (1 - (v - yMin) / (yMax - yMin)); };

            var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;" xmlns="http://www.w3.org/2000/svg">';

            // Grid lines
            var yTickCount = 4;
            for (var t = 0; t <= yTickCount; t++) {
                var tickVal = yMin + (yMax - yMin) * t / yTickCount;
                var ty = yS(tickVal);
                svg += '<line x1="' + pad.left + '" y1="' + ty + '" x2="' + (W - pad.right) + '" y2="' + ty + '" stroke="#eee" stroke-width="1"/>';
                var tickLabel = tickVal >= 10 ? tickVal.toFixed(0) : tickVal >= 1 ? tickVal.toFixed(1) : tickVal.toFixed(2);
                svg += '<text x="' + (pad.left - 4) + '" y="' + (ty + 4) + '" text-anchor="end" fill="#999" font-size="9" font-family="inherit">' + tickLabel + '</text>';
            }

            // X-axis labels (show every 5 years)
            for (var xi = 0; xi < years.length; xi++) {
                if (years[xi] % 5 === 0) {
                    svg += '<text x="' + xS(xi) + '" y="' + (H - pad.bottom + 14) + '" text-anchor="middle" fill="#999" font-size="9" font-family="inherit">' + years[xi] + '</text>';
                    svg += '<line x1="' + xS(xi) + '" y1="' + pad.top + '" x2="' + xS(xi) + '" y2="' + (H - pad.bottom) + '" stroke="#eee" stroke-width="1"/>';
                }
            }

            // Axes
            svg += '<line x1="' + pad.left + '" y1="' + pad.top + '" x2="' + pad.left + '" y2="' + (H - pad.bottom) + '" stroke="#ccc" stroke-width="1"/>';
            svg += '<line x1="' + pad.left + '" y1="' + (H - pad.bottom) + '" x2="' + (W - pad.right) + '" y2="' + (H - pad.bottom) + '" stroke="#ccc" stroke-width="1"/>';

            // Area fill + line
            var pathD = '';
            values.forEach(function(v, i) {
                pathD += (i === 0 ? 'M' : 'L') + xS(i).toFixed(1) + ',' + yS(v).toFixed(1);
            });
            var areaD = pathD + 'L' + xS(years.length - 1).toFixed(1) + ',' + (H - pad.bottom) + 'L' + xS(0).toFixed(1) + ',' + (H - pad.bottom) + 'Z';
            svg += '<path d="' + areaD + '" fill="' + self.CAT_COLORS[cat] + '" opacity="0.12"/>';
            svg += '<path d="' + pathD + '" fill="none" stroke="' + self.CAT_COLORS[cat] + '" stroke-width="2.5" stroke-linejoin="round"/>';

            // Anchor dots — use interpolated values so dots sit on line
            anchors.forEach(function(a) {
                var ai = years.indexOf(a.year);
                if (ai >= 0) {
                    svg += '<circle cx="' + xS(ai).toFixed(1) + '" cy="' + yS(values[ai]).toFixed(1) + '" r="4" fill="' + self.CAT_COLORS[cat] + '" stroke="#fff" stroke-width="1.5"/>';
                }
            });

            // Hover elements
            svg += '<line class="spark-hover-line" x1="0" y1="' + pad.top + '" x2="0" y2="' + (H - pad.bottom) + '" stroke="' + self.CAT_COLORS[cat] + '" stroke-width="1" stroke-dasharray="3,2" opacity="0" pointer-events="none"/>';
            svg += '<circle class="spark-hover-dot" cx="0" cy="0" r="4" fill="' + self.CAT_COLORS[cat] + '" stroke="#fff" stroke-width="1.5" opacity="0" pointer-events="none"/>';
            svg += '<rect class="spark-hover-bg" x="0" y="0" width="1" height="1" rx="3" fill="rgba(50,50,50,0.88)" opacity="0" pointer-events="none"/>';
            svg += '<text class="spark-hover-text" x="0" y="0" fill="white" font-size="10" font-weight="600" font-family="inherit" opacity="0" pointer-events="none"></text>';

            // Invisible hover zone
            svg += '<rect class="spark-hover-zone" x="' + pad.left + '" y="' + pad.top + '" width="' + plotW + '" height="' + plotH + '" fill="transparent" style="cursor:crosshair;"/>';

            svg += '</svg>';

            var svgWrap = document.createElement('div');
            svgWrap.style.lineHeight = '0';
            svgWrap.innerHTML = svg;
            box.appendChild(svgWrap);

            // Bind hover for this sparkline
            (function(svgWrapEl, catValues, catColor) {
                var svgNode = svgWrapEl.querySelector('svg');
                if (!svgNode) return;
                var hLine = svgNode.querySelector('.spark-hover-line');
                var hDot = svgNode.querySelector('.spark-hover-dot');
                var hBg = svgNode.querySelector('.spark-hover-bg');
                var hText = svgNode.querySelector('.spark-hover-text');
                var hZone = svgNode.querySelector('.spark-hover-zone');
                if (!hZone) return;

                hZone.addEventListener('mousemove', function(e) {
                    var rect = svgNode.getBoundingClientRect();
                    var svgX = (e.clientX - rect.left) * (W / rect.width);
                    var frac = (svgX - pad.left) / plotW;
                    var nearIdx = Math.round(frac * (years.length - 1));
                    if (nearIdx < 0) nearIdx = 0;
                    if (nearIdx >= years.length) nearIdx = years.length - 1;

                    var cx = xS(nearIdx);
                    var cy = yS(catValues[nearIdx]);

                    hLine.setAttribute('x1', cx.toFixed(1));
                    hLine.setAttribute('x2', cx.toFixed(1));
                    hLine.setAttribute('opacity', '1');
                    hDot.setAttribute('cx', cx.toFixed(1));
                    hDot.setAttribute('cy', cy.toFixed(1));
                    hDot.setAttribute('opacity', '1');

                    var txt = years[nearIdx] + ': ' + catValues[nearIdx].toFixed(2);
                    hText.textContent = txt;
                    var tw = txt.length * 6.5 + 12;
                    var th = 18;
                    var tx = cx + 8;
                    if (tx + tw > W - pad.right) tx = cx - tw - 4;
                    var tty = cy - 8;
                    if (tty - th / 2 < pad.top) tty = pad.top + th / 2 + 2;

                    hBg.setAttribute('x', (tx - 3).toFixed(1));
                    hBg.setAttribute('y', (tty - th / 2 - 1).toFixed(1));
                    hBg.setAttribute('width', tw.toFixed(0));
                    hBg.setAttribute('height', th.toFixed(0));
                    hBg.setAttribute('opacity', '1');
                    hText.setAttribute('x', (tx + 3).toFixed(1));
                    hText.setAttribute('y', (tty + 3).toFixed(1));
                    hText.setAttribute('opacity', '1');
                });

                hZone.addEventListener('mouseleave', function() {
                    hLine.setAttribute('opacity', '0');
                    hDot.setAttribute('opacity', '0');
                    hBg.setAttribute('opacity', '0');
                    hText.setAttribute('opacity', '0');
                });
            })(svgWrap, values, self.CAT_COLORS[cat]);

            // Value labels
            var valLabel = document.createElement('div');
            valLabel.className = 'r-fte-sparkline-vals';
            valLabel.textContent = values[0].toFixed(2) + ' \u2192 ' + values[values.length - 1].toFixed(2) + ' FTE';
            box.appendChild(valLabel);

            grid.appendChild(box);
        });

        container.appendChild(grid);
    },

    // ========================================
    // Capability curve widget — Physical Automation Frontier
    // ========================================
    capabilityWidget: null,

    initCapabilityWidget() {
        if (typeof CurveWidget === 'undefined') return;
        this.capabilityWidget = CurveWidget.create({
            containerId: 'r-capability-widget',
            label: 'Physical Automation Frontier',
            subtitle: '% of 2024 non-automated physical tasks robots can perform',
            defaultAnchorYears: [2025, 2028, 2032, 2036, 2040],
            defaultMethod: 'smooth',
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: function() {
                // Auto-update is handled by CurveWidget writing to TEMPLATE_ROWS
            }
        });
    },

    // ========================================
    // Ownership Share widgets — US/China Share of Robots
    // ========================================
    usRobotShareWidget: null,
    chinaRobotShareWidget: null,

    initShareWidgets() {
        if (typeof CurveWidget === 'undefined') return;
        var self = this;
        this.usRobotShareWidget = CurveWidget.create({
            containerId: 'r-widget-us-robot-share',
            label: 'US Share of Robots',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 10,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: function() { self._updateRobotOwnershipDerived(); }
        });
        this.chinaRobotShareWidget = CurveWidget.create({
            containerId: 'r-widget-china-robot-share',
            label: 'China Share of Robots',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 10,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: function() { self._updateRobotOwnershipDerived(); }
        });
        this._updateRobotOwnershipDerived();
    },

    _updateRobotOwnershipDerived() {
        var el = document.getElementById('r-derived-world-robot-share');
        if (!el) return;
        if (typeof ALL_SHARE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;

        var usRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'US Share of Robots'; });
        var cnRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'China Share of Robots'; });
        if (!usRow || !cnRow || !usRow.values || !cnRow.values) return;

        var years = TEMPLATE_YEARS;
        var values = years.map(function(yr, i) {
            var us = parseFloat(String(usRow.values[i]).replace('%', '')) || 0;
            var cn = parseFloat(String(cnRow.values[i]).replace('%', '')) || 0;
            return Math.max(0, 100 - us - cn);
        });

        CurveWidget.renderReadOnly(el, 'World Share of Robots', years, values, { isPercent: true, minVal: 0, maxVal: 100 });
    },

    // ========================================
    // Extras tab init — cost charts + BOM tables
    // ========================================
    extrasInitialized: false,

    initExtras() {
        if (this.extrasInitialized) return;
        var self = this;
        var tab = document.getElementById('tab-robotics');
        if (!tab) return;
        // Bind BOM/cost inputs
        tab.querySelectorAll('#r-bom-table input, input#r-wrights, input#r-asm-mult, input#r-labor-mult').forEach(function(input) {
            input.addEventListener('input', function() { self.updateExtras(); });
        });
        // Lazy-render charts when expandable is opened
        var details = tab.querySelector('.r-cost-expandable');
        if (details) {
            details.addEventListener('toggle', function() {
                if (details.open) self.updateExtras();
            });
        }
        this.extrasInitialized = true;
    },

    updateExtras() {
        if (!this.extrasInitialized) return;
        var data = this.computeProduction();
        this.updateBOMTable();
        this.renderMarketChart(data);
        this.renderComparisonChart(data);
        this.renderComponentCostChart(data);
        this.renderRobotCostChart(data);
    },

    // Master update (for Robotics tab — Quantity + Efficiency sections only)
    updateRoboticsTab() {
        var data = this.computeProduction();
        this.updateSummary(data);
        this.renderProductionChart(data);
        this.renderDoublingChart(data);
        this.renderStockTotalChart(data);
        this.renderStockShareChart(data);
        this.renderLaborShareChart(data);
        this.renderWorkforceChart(data);
        this.renderAvgFTEChart(data);
    },

    renderAvgFTEChart(data) {
        const wrap = document.getElementById('r-avg-fte-chart');
        if (!wrap) return;
        wrap.innerHTML = '';
        const { svg, g, plotW, plotH } = this.buildChart({ margin: { top: 25, right: 80, bottom: 55, left: 65 } });
        const years = data.js.map(d => d.year);

        // Compute weighted avg FTE per robot across all categories
        const avgFTE = years.map((yr, i) => {
            let totalStock = 0, totalFTE = 0;
            this.CATS.forEach(c => {
                const stock = data[c][i].cumulative;
                const fte = this.getFTE(c, yr);
                totalStock += stock;
                totalFTE += stock * fte;
            });
            return totalStock > 0 ? totalFTE / totalStock : 0;
        });

        // Also compute per-category FTE lines
        const catFTE = {};
        this.CATS.forEach(c => {
            catFTE[c] = years.map((yr, i) => this.getFTE(c, yr));
        });

        // Linear y-axis
        const allVals = avgFTE.concat(...Object.values(catFTE));
        const yMin = 0;
        const yMax = Math.ceil(Math.max(...allVals) * 1.1);
        const xScale = i => (i / (years.length - 1)) * plotW;
        const yScale = v => plotH - ((v - yMin) / (yMax - yMin)) * plotH;

        // Grid
        const nTicks = 5;
        const yTicks = [];
        for (let t = 0; t <= nTicks; t++) yTicks.push(yMin + (yMax - yMin) * t / nTicks);
        this.addGrid(g, plotW, plotH, years.map((_, i) => xScale(i)), yTicks.map(yScale));
        g.appendChild(this.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));
        g.appendChild(this.svgEl('line', { x1: 0, y1: plotH, x2: plotW, y2: plotH, stroke: '#333', 'stroke-width': 1.5 }));

        // Y-axis labels
        yTicks.forEach(v => {
            const txt = this.svgEl('text', { x: -10, y: yScale(v) + 5, 'text-anchor': 'end', fill: '#444', 'font-size': 13, 'font-weight': '500' });
            txt.textContent = v.toFixed(1); g.appendChild(txt);
        });

        // X-axis labels
        years.forEach((yr, i) => {
            if (i % 3 === 0 || i === years.length - 1) {
                const txt = this.svgEl('text', { x: xScale(i), y: plotH + 22, 'text-anchor': 'middle', fill: '#444', 'font-size': 13 });
                txt.textContent = yr; g.appendChild(txt);
            }
        });

        // Per-category thin lines
        const catColors = { js: '#aaa', jm: '#bbb', jl: '#ccc', fs: '#7cb', fm: '#5a9', fl: '#399' };
        this.CATS.forEach(c => {
            const pts = catFTE[c].map((v, i) => [xScale(i), yScale(v)]);
            this.drawLine(g, pts, catColors[c] || '#ccc', null, 1.5);
        });

        // Weighted average bold line
        const avgPts = avgFTE.map((v, i) => [xScale(i), yScale(v)]);
        let areaD = avgPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        areaD += ` L${avgPts[avgPts.length-1][0]},${plotH} L${avgPts[0][0]},${plotH} Z`;
        g.appendChild(this.svgEl('path', { d: areaD, fill: '#8b0000', opacity: 0.1 }));
        this.drawLine(g, avgPts, '#8b0000', null, 3);
        this.drawDots(g, avgPts, '#8b0000', 3);

        // End label
        const lastVal = avgFTE[avgFTE.length - 1];
        const lbl = this.svgEl('text', { x: xScale(years.length - 1) + 8, y: yScale(lastVal) + 4, fill: '#8b0000', 'font-size': 12, 'font-weight': 'bold' });
        lbl.textContent = lastVal.toFixed(2) + ' FTE'; g.appendChild(lbl);

        // Y-axis label
        const yLbl = this.svgEl('text', { x: -plotH / 2, y: -45, 'text-anchor': 'middle', fill: '#333', 'font-size': 14, 'font-weight': '600', transform: 'rotate(-90)' });
        yLbl.textContent = 'FTE per Robot (weighted avg)'; g.appendChild(yLbl);

        wrap.appendChild(svg);
    },

    // ========================================
    // Simple / Advanced mode toggle
    // ========================================
    // Render read-only summary of the actual model-input curves (Robots, Human-equivs per Robot)
    // at the bottom of the advanced tab so users see what the growth model actually consumes.
    _renderAdvancedSummary() {
        if (typeof TEMPLATE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;
        if (typeof CurveWidget === 'undefined' || !CurveWidget.renderReadOnly) return;

        var qEl = document.getElementById('r-advanced-summary-robots');
        var eEl = document.getElementById('r-advanced-summary-fte');

        var robotsRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Robots'; });
        var fteRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human-equivs per Robot'; });

        if (qEl && robotsRow && robotsRow.values) {
            var qVals = robotsRow.values.map(function(v) { return parseCell(v); });
            CurveWidget.renderReadOnly(qEl, 'Robots (model input)', TEMPLATE_YEARS, qVals, { logScale: true });
        }
        if (eEl && fteRow && fteRow.values) {
            var eVals = fteRow.values.map(function(v) { return parseCell(v); });
            CurveWidget.renderReadOnly(eEl, 'Human-equivs per Robot (model input)', TEMPLATE_YEARS, eVals, { logScale: true });
        }
    },

    setMode(mode, skipHash) {
        this.mode = mode;
        var simpleEl = document.getElementById('r-simple-mode');
        var advancedEl = document.getElementById('r-advanced-mode');
        var btns = document.querySelectorAll('.r-mode-btn');
        btns.forEach(function(btn) {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
        });
        if (mode === 'simple') {
            if (simpleEl) simpleEl.style.display = '';
            if (advancedEl) advancedEl.style.display = 'none';
            this.initSimpleMode();
        } else {
            if (simpleEl) simpleEl.style.display = 'none';
            if (advancedEl) advancedEl.style.display = '';
            this.initAdvancedMode();
            this._renderAdvancedSummary();
        }
        if (!skipHash) {
            window.location.hash = mode === 'advanced' ? 'robotics-advanced' : '';
        }
    },

    initAdvancedMode() {
        // The advanced mode uses the original init path
        var self = this;
        var tab = document.getElementById('tab-robotics');
        if (!tab) return;
        if (!this.initialized) {
            tab.querySelectorAll('.r-cat-card input').forEach(function(input) {
                input.addEventListener('input', function() { self.update(); });
            });
            this.buildFTETable();
            this.initCapabilityWidget();
            this.initShareWidgets();
            this.initExtras();
            this._autoLoadCSVs().then(function() {
                self.update();
                self.initialized = true;
            });
        } else {
            this.update();
        }
    },

    initSimpleMode() {
        if (this.simpleInitialized) {
            // Refresh existing widgets
            var self = this;
            Object.keys(this.simpleWidgets).forEach(function(key) {
                if (self.simpleWidgets[key] && self.simpleWidgets[key].refresh) {
                    self.simpleWidgets[key].refresh();
                }
            });
            this._updateSimpleDerived();
            this._updateSimpleOwnershipDerived();
            return;
        }
        if (typeof CurveWidget === 'undefined') return;
        var self = this;

        // Quantity: Robots
        this.simpleWidgets.robots = CurveWidget.create({
            containerId: 'r-simple-widget-robots',
            label: 'Robots',
            defaultAnchorYears: [2025, 2030, 2035, 2040],
            defaultMethod: 'smooth',
            logScale: true,
            onChange: function() { self._updateSimpleDerived(); }
        });

        // Efficiency: Human-equivs per Robot
        this.simpleWidgets.ftePerRobot = CurveWidget.create({
            containerId: 'r-simple-widget-fte',
            label: 'Human-equivs per Robot',
            defaultAnchorYears: [2025, 2030, 2035, 2040],
            defaultMethod: 'smooth',
            logScale: false,
            onChange: function() { self._updateSimpleDerived(); }
        });

        // Capability: Physical Automation Frontier
        this.simpleWidgets.physFrontier = CurveWidget.create({
            containerId: 'r-simple-capability-widget',
            label: 'Physical Automation Frontier',
            subtitle: '% of 2024 non-automated physical tasks robots can perform',
            defaultAnchorYears: [2025, 2028, 2032, 2036, 2040],
            defaultMethod: 'smooth',
            minVal: 0,
            maxVal: 100,
            isPercent: true
        });

        // Ownership Share: US Share of Robots
        this.simpleWidgets.usRobotShare = CurveWidget.create({
            containerId: 'r-simple-us-robot-share',
            label: 'US Share of Robots',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 10,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: function() { self._updateSimpleOwnershipDerived(); }
        });

        // Ownership Share: China Share of Robots
        this.simpleWidgets.chinaRobotShare = CurveWidget.create({
            containerId: 'r-simple-china-robot-share',
            label: 'China Share of Robots',
            defaultAnchorYears: [2025, 2032, 2035, 2040],
            defaultMethod: 'logarithmic',
            defaultSteepness: 10,
            minVal: 0,
            maxVal: 100,
            isPercent: true,
            onChange: function() { self._updateSimpleOwnershipDerived(); }
        });

        this._updateSimpleDerived();
        this._updateSimpleOwnershipDerived();
        this.simpleInitialized = true;
    },

    _updateSimpleDerived() {
        var derivedEl = document.getElementById('r-derived-workforce');
        var robotsQtyEl = document.getElementById('r-derived-robots-quantity-endog');
        if (!derivedEl) return;
        if (typeof TEMPLATE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;

        // Endogenous mode: render from model output, not input widgets.
        // Truncate to simulated years — stops at singularity cutoff.
        var endogResults = (typeof window !== 'undefined' && window._lastOutputResults) ? window._lastOutputResults : null;
        var isEndogMode = endogResults && endogResults.length > 0 &&
            endogResults.some(function(r) { return r._endog_Robot_stock != null || r._endog_ai_share != null; });
        if (isEndogMode) {
            var validResults = endogResults.filter(function(r) { return r && r.year != null && r.R_phys != null; });
            if (validResults.length > 0) {
                var endogYears = validResults.map(function(r) { return r.year; });
                var workforceEndog = validResults.map(function(r) { return r.R_phys || 0; });
                CurveWidget.renderReadOnly(derivedEl, 'Human Equiv. Robotic Physical Workforce', endogYears, workforceEndog, { logScale: true });

                // Stand-in for the hidden Robots input widget in Default World:
                // back out robot stock from R_phys / HE-per-robot anchor.
                if (robotsQtyEl) {
                    var herRow = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human-equivs per Robot'; });
                    var herVals = herRow && herRow.values ? herRow.values.map(function(v) { return parseCell(v); }) : null;
                    var herByYear = {};
                    if (herVals) TEMPLATE_YEARS.forEach(function(yr, i) { herByYear[yr] = herVals[i]; });
                    var robotsCount = validResults.map(function(r) {
                        var her = herByYear[r.year];
                        return (her && her > 0) ? (r.R_phys || 0) / her : 0;
                    });
                    CurveWidget.renderReadOnly(robotsQtyEl, 'Robots (model-decided)', endogYears, robotsCount, { logScale: true });
                }
            } else {
                derivedEl.innerHTML = '<div class="ai-derived-label">Human Equiv. Robotic Physical Workforce</div><div class="ai-derived-values">--</div>';
            }
            return;
        }

        var row = TEMPLATE_ROWS.find(function(r) { return r.label === 'Human Equiv. Robotic Physical Workforce'; });
        if (!row || !row.compute) return;

        var map = {};
        TEMPLATE_ROWS.forEach(function(r) {
            if (r.values) {
                map[r.label] = r.values.map(function(v) { return parseCell(v); });
            }
        });

        var computed = row.compute(map);
        if (!computed) {
            derivedEl.innerHTML = '<div class="ai-derived-label">Human Equiv. Robotic Physical Workforce</div><div class="ai-derived-values">--</div>';
            return;
        }

        // Use CurveWidget.renderReadOnly for full chart with y-axis and hover
        var years = typeof TEMPLATE_YEARS !== 'undefined' ? TEMPLATE_YEARS : [];
        CurveWidget.renderReadOnly(derivedEl, 'Human Equiv. Robotic Physical Workforce', years, computed, { logScale: true });
    },

    _updateSimpleOwnershipDerived() {
        var el = document.getElementById('r-simple-world-robot-share');
        if (!el) return;
        if (typeof ALL_SHARE_ROWS === 'undefined' || typeof TEMPLATE_YEARS === 'undefined') return;

        var usRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'US Share of Robots'; });
        var cnRow = ALL_SHARE_ROWS.find(function(r) { return r.label === 'China Share of Robots'; });
        if (!usRow || !cnRow || !usRow.values || !cnRow.values) return;

        var years = TEMPLATE_YEARS;
        var values = years.map(function(yr, i) {
            var us = parseFloat(String(usRow.values[i]).replace('%', '')) || 0;
            var cn = parseFloat(String(cnRow.values[i]).replace('%', '')) || 0;
            return Math.max(0, 100 - us - cn);
        });

        CurveWidget.renderReadOnly(el, 'World Share of Robots', years, values, { isPercent: true, minVal: 0, maxVal: 100 });
    },

    _formatNum(n) {
        if (!isFinite(n)) return '--';
        if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
        if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
        if (n < 0.01 && n > 0) return n.toExponential(2);
        return n.toFixed(2);
    },

    // Sync aggregates to growth model TEMPLATE_ROWS
    syncToGrowthModel() {
        if (typeof TEMPLATE_ROWS === 'undefined') return;

        if (this.mode === 'advanced') {
            // Advanced mode: compute from 6-category breakdown
            const agg = this.getAggregates();
            TEMPLATE_ROWS.forEach(row => {
                if (row.label === 'Robots') {
                    row.values = agg.totalStock.map(v => {
                        if (v >= 1e12) return (v / 1e12).toFixed(1) + 'T';
                        if (v >= 1e9) return (v / 1e9).toFixed(1) + 'B';
                        if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
                        if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
                        return v.toFixed(0);
                    });
                }
                if (row.label === 'Human-equivs per Robot') {
                    row.values = agg.avgFTEPerRobot.map(v => v.toFixed(4));
                }
            });
        }
        // Simple mode: CurveWidgets already write to TEMPLATE_ROWS on every change

        // Rebuild growth model table
        if (typeof buildScenarioTable === 'function' && typeof getTemplateRowsForMode === 'function' && typeof TEMPLATE_YEARS !== 'undefined' && typeof ALL_SHARE_ROWS !== 'undefined') {
            buildScenarioTable(getTemplateRowsForMode(), TEMPLATE_YEARS, ALL_SHARE_ROWS);
            if (typeof updateShareRowVisibility === 'function') updateShareRowVisibility();
            if (typeof updateBaseYearInputs === 'function') updateBaseYearInputs();
        }
    }
};
