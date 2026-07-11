// KeypointCurve — interactive SVG keypoint editor for cost-side parameters
// Renders a compact inline chart with draggable points at keypoint years.
// Points are connected by line segments. Drag vertically to change values.
//
// Usage:
//   var w = new KeypointCurve({
//       container:  domElement,
//       keypoints:  [2025, 2028, 2030, 2032, 2035, 2040],
//       values:     [0.96, 0.95, 0.92, 0.70, 0.35, 0.15],
//       yMin:       0,
//       yMax:       1,
//       label:      'AI Mfg s_dom',
//       color:      '#EF4444',
//       height:     90,
//       onChange:   function(values) { ... }
//   });
//
//   w.getValues()  → current array
//   w.setValues([...])

(function() {
    'use strict';

    var SVG_NS = 'http://www.w3.org/2000/svg';

    function KeypointCurve(opts) {
        this.keypoints = opts.keypoints;
        this.values    = opts.values.slice();
        this.yMin      = opts.yMin != null ? opts.yMin : 0;
        this.yMax      = opts.yMax != null ? opts.yMax : 1;
        this.label     = opts.label || '';
        this.color     = opts.color || '#EF4444';
        this.height    = opts.height || 90;
        this.onChange   = opts.onChange || null;
        this.step      = opts.step || null;
        this.precision = opts.precision != null ? opts.precision : 2;
        this.container = opts.container;

        this.padL = 38;
        this.padR = 10;
        this.padT = 18;
        this.padB = 18;

        this._dragging = null;
        this._build();
    }

    KeypointCurve.prototype._build = function() {
        var self = this;

        // Wrapper
        this.wrapper = document.createElement('div');
        this.wrapper.style.cssText = 'position:relative; width:100%;';

        // Label
        if (this.label) {
            var lbl = document.createElement('div');
            lbl.style.cssText = 'font-size:11px; font-weight:600; color:#555; margin-bottom:2px; font-family:SFMono-Regular,Menlo,Consolas,monospace;';
            lbl.textContent = this.label;
            this.wrapper.appendChild(lbl);
        }

        // SVG container (responsive)
        this.svgWrap = document.createElement('div');
        this.svgWrap.style.cssText = 'width:100%; position:relative;';
        this.wrapper.appendChild(this.svgWrap);

        this.container.appendChild(this.wrapper);

        // Deferred render (need clientWidth)
        var raf = requestAnimationFrame(function() { self._render(); });
    };

    KeypointCurve.prototype._render = function() {
        var self = this;
        var totalW = this.svgWrap.clientWidth || 280;
        var totalH = this.height + this.padT + this.padB;
        this.svgW = totalW;
        this.svgH = totalH;

        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('width', totalW);
        svg.setAttribute('height', totalH);
        svg.style.display = 'block';
        svg.style.userSelect = 'none';
        svg.style.touchAction = 'none';
        this.svg = svg;

        // Background
        var bg = document.createElementNS(SVG_NS, 'rect');
        bg.setAttribute('x', this.padL);
        bg.setAttribute('y', this.padT);
        bg.setAttribute('width', totalW - this.padL - this.padR);
        bg.setAttribute('height', this.height);
        bg.setAttribute('fill', '#fafafa');
        bg.setAttribute('stroke', '#e5e7eb');
        bg.setAttribute('stroke-width', '0.5');
        bg.setAttribute('rx', '3');
        svg.appendChild(bg);

        // Grid
        this._drawGrid(svg);
        this._drawYAxis(svg);
        this._drawXAxis(svg);

        // Fill area
        this.fillEl = document.createElementNS(SVG_NS, 'path');
        this.fillEl.setAttribute('fill', this.color);
        this.fillEl.setAttribute('opacity', '0.08');
        this.fillEl.setAttribute('stroke', 'none');
        svg.appendChild(this.fillEl);

        // Line path
        this.pathEl = document.createElementNS(SVG_NS, 'path');
        this.pathEl.setAttribute('fill', 'none');
        this.pathEl.setAttribute('stroke', this.color);
        this.pathEl.setAttribute('stroke-width', '2');
        this.pathEl.setAttribute('stroke-linejoin', 'round');
        this.pathEl.setAttribute('stroke-linecap', 'round');
        svg.appendChild(this.pathEl);

        // Points
        this.circles = [];
        this.hitTargets = [];
        this.labels = [];
        for (var i = 0; i < this.keypoints.length; i++) {
            var cx = this._xFor(i);
            var cy = this._yFor(this.values[i]);

            // Hit target (larger, invisible)
            var hit = document.createElementNS(SVG_NS, 'circle');
            hit.setAttribute('cx', cx);
            hit.setAttribute('cy', cy);
            hit.setAttribute('r', '14');
            hit.setAttribute('fill', 'transparent');
            hit.setAttribute('cursor', 'ns-resize');
            hit.dataset.idx = String(i);
            svg.appendChild(hit);
            this.hitTargets.push(hit);

            // Visible circle
            var c = document.createElementNS(SVG_NS, 'circle');
            c.setAttribute('cx', cx);
            c.setAttribute('cy', cy);
            c.setAttribute('r', '5');
            c.setAttribute('fill', '#fff');
            c.setAttribute('stroke', this.color);
            c.setAttribute('stroke-width', '2');
            c.setAttribute('cursor', 'ns-resize');
            c.dataset.idx = String(i);
            svg.appendChild(c);
            this.circles.push(c);

            // Value label
            var lbl = document.createElementNS(SVG_NS, 'text');
            lbl.setAttribute('x', cx);
            lbl.setAttribute('y', cy - 9);
            lbl.setAttribute('text-anchor', 'middle');
            lbl.setAttribute('font-size', '9');
            lbl.setAttribute('font-family', 'SFMono-Regular,Menlo,Consolas,monospace');
            lbl.setAttribute('fill', '#444');
            lbl.setAttribute('pointer-events', 'none');
            lbl.textContent = this._fmt(this.values[i]);
            svg.appendChild(lbl);
            this.labels.push(lbl);

            // Bind drag
            (function(idx, hitEl, circleEl) {
                var startDrag = function(e) { self._startDrag(e, idx); };
                hitEl.addEventListener('mousedown', startDrag);
                hitEl.addEventListener('touchstart', startDrag, { passive: false });
                circleEl.addEventListener('mousedown', startDrag);
                circleEl.addEventListener('touchstart', startDrag, { passive: false });
            })(i, hit, c);
        }

        this._updatePath();

        // Replace old SVG
        this.svgWrap.innerHTML = '';
        this.svgWrap.appendChild(svg);

        // Global listeners
        if (!this._boundMove) {
            this._boundMove = function(e) { self._doDrag(e); };
            this._boundUp = function(e) { self._endDrag(e); };
            document.addEventListener('mousemove', this._boundMove);
            document.addEventListener('mouseup', this._boundUp);
            document.addEventListener('touchmove', this._boundMove, { passive: false });
            document.addEventListener('touchend', this._boundUp);
        }
    };

    KeypointCurve.prototype._drawGrid = function(svg) {
        var nTicks = 4;
        for (var i = 1; i < nTicks; i++) {
            var frac = i / nTicks;
            var y = this.padT + this.height - frac * this.height;
            var line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', this.padL);
            line.setAttribute('y1', y);
            line.setAttribute('x2', this.svgW - this.padR);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', '#f0f0f0');
            line.setAttribute('stroke-width', '0.5');
            svg.appendChild(line);
        }
    };

    KeypointCurve.prototype._drawYAxis = function(svg) {
        var ticks = [0, 0.5, 1];
        if (this.yMax > 1.5) ticks = [this.yMin, (this.yMin + this.yMax) / 2, this.yMax];
        else ticks = [this.yMin, (this.yMin + this.yMax) / 2, this.yMax];

        for (var i = 0; i < ticks.length; i++) {
            var val = ticks[i];
            var y = this._yFor(val);
            var lbl = document.createElementNS(SVG_NS, 'text');
            lbl.setAttribute('x', this.padL - 3);
            lbl.setAttribute('y', y + 3);
            lbl.setAttribute('text-anchor', 'end');
            lbl.setAttribute('font-size', '8');
            lbl.setAttribute('font-family', 'SFMono-Regular,Menlo,Consolas,monospace');
            lbl.setAttribute('fill', '#aaa');
            lbl.textContent = this._fmt(val);
            svg.appendChild(lbl);
        }
    };

    KeypointCurve.prototype._drawXAxis = function(svg) {
        for (var i = 0; i < this.keypoints.length; i++) {
            var x = this._xFor(i);
            var lbl = document.createElementNS(SVG_NS, 'text');
            lbl.setAttribute('x', x);
            lbl.setAttribute('y', this.padT + this.height + 12);
            lbl.setAttribute('text-anchor', 'middle');
            lbl.setAttribute('font-size', '8');
            lbl.setAttribute('font-family', 'SFMono-Regular,Menlo,Consolas,monospace');
            lbl.setAttribute('fill', '#aaa');
            lbl.textContent = "'" + String(this.keypoints[i]).slice(2);
            svg.appendChild(lbl);
        }
    };

    KeypointCurve.prototype._xFor = function(idx) {
        var plotW = this.svgW - this.padL - this.padR;
        var xMin = this.keypoints[0];
        var xMax = this.keypoints[this.keypoints.length - 1];
        return this.padL + (this.keypoints[idx] - xMin) / (xMax - xMin) * plotW;
    };

    KeypointCurve.prototype._yFor = function(val) {
        var frac = (val - this.yMin) / (this.yMax - this.yMin);
        frac = Math.max(0, Math.min(1, frac));
        return this.padT + this.height - frac * this.height;
    };

    KeypointCurve.prototype._valFor = function(py) {
        var frac = (this.padT + this.height - py) / this.height;
        frac = Math.max(0, Math.min(1, frac));
        var val = this.yMin + frac * (this.yMax - this.yMin);
        if (this.step) val = Math.round(val / this.step) * this.step;
        return Math.max(this.yMin, Math.min(this.yMax, val));
    };

    KeypointCurve.prototype._fmt = function(v) {
        return v.toFixed(this.precision);
    };

    KeypointCurve.prototype._updatePath = function() {
        var pts = [];
        for (var i = 0; i < this.keypoints.length; i++) {
            pts.push({ x: this._xFor(i), y: this._yFor(this.values[i]) });
        }
        if (pts.length < 2) return;

        var d = 'M ' + pts[0].x + ' ' + pts[0].y;
        for (var j = 1; j < pts.length; j++) {
            d += ' L ' + pts[j].x + ' ' + pts[j].y;
        }
        this.pathEl.setAttribute('d', d);

        var baseY = this.padT + this.height;
        this.fillEl.setAttribute('d', d + ' L ' + pts[pts.length - 1].x + ' ' + baseY + ' L ' + pts[0].x + ' ' + baseY + ' Z');
    };

    KeypointCurve.prototype._startDrag = function(e, idx) {
        e.preventDefault();
        e.stopPropagation();
        this._dragging = idx;
        this.circles[idx].setAttribute('r', '7');
        this.circles[idx].setAttribute('fill', this.color);
    };

    KeypointCurve.prototype._doDrag = function(e) {
        if (this._dragging == null) return;
        e.preventDefault();

        var idx = this._dragging;
        var clientY = e.touches ? e.touches[0].clientY : e.clientY;

        // Convert clientY to SVG coordinates
        var rect = this.svg.getBoundingClientRect();
        var scaleY = this.svgH / rect.height;
        var svgY = (clientY - rect.top) * scaleY;

        var val = this._valFor(svgY);
        this.values[idx] = val;

        var cy = this._yFor(val);
        this.circles[idx].setAttribute('cy', cy);
        this.hitTargets[idx].setAttribute('cy', cy);
        this.labels[idx].setAttribute('y', cy - 9);
        this.labels[idx].textContent = this._fmt(val);

        this._updatePath();

        if (this.onChange) this.onChange(this.values.slice());
    };

    KeypointCurve.prototype._endDrag = function() {
        if (this._dragging == null) return;
        var idx = this._dragging;
        this.circles[idx].setAttribute('r', '5');
        this.circles[idx].setAttribute('fill', '#fff');
        this._dragging = null;
    };

    KeypointCurve.prototype.getValues = function() {
        return this.values.slice();
    };

    KeypointCurve.prototype.setValues = function(vals) {
        for (var i = 0; i < vals.length && i < this.values.length; i++) {
            this.values[i] = vals[i];
            var cy = this._yFor(vals[i]);
            this.circles[i].setAttribute('cy', cy);
            this.hitTargets[i].setAttribute('cy', cy);
            this.labels[i].setAttribute('y', cy - 9);
            this.labels[i].textContent = this._fmt(vals[i]);
        }
        this._updatePath();
        // Sync hidden inputs via onChange callback
        if (this.onChange) this.onChange(this.values.slice());
    };

    KeypointCurve.prototype.destroy = function() {
        if (this._boundMove) {
            document.removeEventListener('mousemove', this._boundMove);
            document.removeEventListener('mouseup', this._boundUp);
            document.removeEventListener('touchmove', this._boundMove);
            document.removeEventListener('touchend', this._boundUp);
            this._boundMove = null;
            this._boundUp = null;
        }
        if (this.wrapper && this.wrapper.parentNode) {
            this.wrapper.parentNode.removeChild(this.wrapper);
        }
    };

    window.KeypointCurve = KeypointCurve;
})();
