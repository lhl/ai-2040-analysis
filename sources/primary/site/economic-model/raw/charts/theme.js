// Chart Theme, Chart.js defaults, background plugin, and helper functions
// All chart .js files depend on CHART_THEME, makeScales, makeChartConfig, ds

// Print-style theme: ET Book serif chart type on the #fffff8 paper with faint
// SOLID ink gridlines (the print hairline, not dashes), but a fuller muted
// palette than the main-text two-tone figures — strict ink/red was too dark
// and too same-y for 50 interactive charts. Series tones are medium-dark
// hues that stay legible on cream; axis text stays near-black.
// Semantic roles (cognitive vs physical, etc.) are preserved.
var CHART_THEME = {
    fonts: {
        family: 'et-book, Palatino, "Palatino Linotype", "Book Antiqua", Georgia, serif',
        sizeSmall: 12,
        size: 13,
        sizeLarge: 16
    },
    colors: {
        cognitive:  '#2d5f8d',   // medium navy — humans / primary series
        physical:   '#b46b00',   // muted amber — physical / robots
        green:      '#35724b',
        red:        '#9d2424',   // softened figure red (AI-economy accent)
        darkRed:    '#7a1f1f',
        purple:     '#6b4fa0',
        gray:       '#888888',
        brown:      '#6B3A00',
        teal:       '#3d7085',   // plan-S blue-teal
        olive:      '#556B2F',
        black:      '#1a1a1a',
        text:       '#1a1a1a'
    },
    grid: {
        color: 'rgba(17,17,17,0.13)',
        lineWidth: 0.75,
        borderDash: []
    },
    background: '#fffff8',
    snapshotColors: ['#1a1a1a', '#9d2424', '#b46b00', '#3d7085'],
    landColors: {
        agricultural: { border: '#2A623D', bg: 'rgba(42,98,61,0.7)' },
        urban:        { border: '#6B3A00', bg: 'rgba(107,58,0,0.7)' },
        rural:        { border: '#31566f', bg: 'rgba(49,86,111,0.7)' },
        commercial:   { border: '#5b3a8b', bg: 'rgba(91,58,139,0.7)' },
        wilderness:   { border: '#556B2F', bg: 'rgba(85,107,47,0.7)' }
    }
};

// Apply Chart.js global defaults
Chart.defaults.font.family = CHART_THEME.fonts.family;
Chart.defaults.font.size = CHART_THEME.fonts.size;
Chart.defaults.color = CHART_THEME.colors.text;
Chart.defaults.plugins.legend.labels.font = { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall };
Chart.defaults.plugins.legend.labels.boxWidth = 10;
Chart.defaults.plugins.legend.labels.boxHeight = 10;
Chart.defaults.plugins.title.font = { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeLarge, weight: 'bold' };
// Tooltips read as a print label: paper box, ink hairline, serif text
// (mirrors the hover boxes on the supplement's SVG figures).
Chart.defaults.plugins.tooltip.backgroundColor = '#fffff8';
Chart.defaults.plugins.tooltip.titleColor = '#111111';
Chart.defaults.plugins.tooltip.bodyColor = '#1a1a1a';
Chart.defaults.plugins.tooltip.borderColor = '#111111';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.cornerRadius = 3;
Chart.defaults.plugins.tooltip.titleFont = { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.size, weight: 'bold' };
Chart.defaults.plugins.tooltip.bodyFont = { family: CHART_THEME.fonts.family, size: CHART_THEME.fonts.sizeSmall };

// ET Book arrives via @font-face after the first charts render; repaint every
// live chart once the face is ready so canvas text picks up the serif.
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function() {
        Object.values(Chart.instances || {}).forEach(function(c) { c.update('none'); });
    });
}

// ---------------------------------------------------------------------------
// Two-tone print patterns — the canvas analog of figureStyle's TwoTonePatterns.
// A solid ink/red tile with thin paper gaps knocked out as 45° bars, so a
// "lighter" tone reads as print coverage instead of a gray or a tint. Use as
// any Chart.js backgroundColor: CHART_THEME.print.inkBars etc.
// ---------------------------------------------------------------------------
function makePrintPattern(base, gap, cross) {
    var size = 9;
    var tile = document.createElement('canvas');
    tile.width = size; tile.height = size;
    var c = tile.getContext('2d');
    c.fillStyle = base;
    c.fillRect(0, 0, size, size);
    c.strokeStyle = '#fffff8';
    c.lineWidth = gap;
    c.beginPath();
    [-size, 0, size].forEach(function(k) {
        // slope-1 paper stripes through (0, k), overdrawn past the tile edges
        c.moveTo(-size, k - size);
        c.lineTo(2 * size, k + 2 * size);
        if (cross) {
            c.moveTo(-size, k + 2 * size);
            c.lineTo(2 * size, k - size);
        }
    });
    c.stroke();
    var ctx2d = document.createElement('canvas').getContext('2d');
    return ctx2d.createPattern(tile, 'repeat');
}
// PAPER-DOMINANT light variant: mostly paper with thin tone hairlines, for
// large stacked areas where the ink-dominant hatches overwhelm.
// mode: '45' (diagonal), 'h' (horizontal), 'cross' (open waffle).
// size: tile pitch in px — larger = sparser/fainter (default 9).
function makeLightPattern(tone, mode, size) {
    size = size || 9;
    var tile = document.createElement('canvas');
    tile.width = size; tile.height = size;
    var c = tile.getContext('2d');
    c.fillStyle = '#fffff8';
    c.fillRect(0, 0, size, size);
    c.strokeStyle = tone;
    c.lineWidth = 1;
    c.beginPath();
    if (mode === 'h') {
        c.moveTo(0, 4.5); c.lineTo(size, 4.5);
    } else {
        [-size, 0, size].forEach(function(k) {
            c.moveTo(-size, k - size); c.lineTo(2 * size, k + 2 * size);
            if (mode === 'cross') { c.moveTo(-size, k + 2 * size); c.lineTo(2 * size, k - size); }
        });
    }
    c.stroke();
    var ctx2d = document.createElement('canvas').getContext('2d');
    return ctx2d.createPattern(tile, 'repeat');
}
CHART_THEME.print = {
    inkBars:     makePrintPattern('#333333', 1.8),
    redBars:     makePrintPattern('#9d2424', 1.8),
    inkBarsWide: makePrintPattern('#333333', 3.6),
    redBarsWide: makePrintPattern('#9d2424', 3.6),
    inkCross:    makePrintPattern('#333333', 1.8, true),
    redCross:    makePrintPattern('#9d2424', 1.8, true),
    inkLight:      makeLightPattern('#333333', '45'),
    redLight:      makeLightPattern('#9d2424', '45'),
    navyLight:     makeLightPattern('#2d5f8d', '45'),
    amberLight:    makeLightPattern('#b46b00', '45'),
    inkLightH:     makeLightPattern('#333333', 'h'),
    redLightH:     makeLightPattern('#9d2424', 'h'),
    inkLightCross: makeLightPattern('#333333', 'cross'),
    redLightCross: makeLightPattern('#9d2424', 'cross'),
    amberLightCross: makeLightPattern('#b46b00', 'cross'),
    // extra-sparse waffle for a background band that should recede (capital)
    grayFaintCross: makeLightPattern('#777777', 'cross', 14)
};

// ---------------------------------------------------------------------------
// Print-palette normalizer: several chart files hardcode tailwind-ish hues
// (bright blues / violets / pinks / oranges). Rather than edit every file,
// remap any known off-palette color to its two-tone-adjacent equivalent on
// every chart update. rgba() tints of the same hues keep their alpha.
// ---------------------------------------------------------------------------
var PRINT_COLOR_MAP = {
    // blues -> the theme navy
    '#1e3a5f': '#2d5f8d', '#3b82f6': '#2d5f8d', '#2563eb': '#2d5f8d',
    '#1d4ed8': '#2d5f8d', '#111827': '#1a1a1a', '#374151': '#1a1a1a',
    '#007bff': '#2d5f8d', '#004080': '#2d5f8d',
    // bright oranges/ambers -> the muted supplement amber
    '#d97706': '#b46b00', '#f97316': '#b46b00', '#f59e0b': '#b46b00',
    '#fbbf24': '#b46b00', '#b8860b': '#b46b00', '#aa6600': '#b46b00',
    // bright/deep reds & pinks -> the softened theme red
    '#dc2626': '#9d2424', '#ef4444': '#9d2424', '#fca5a5': '#9d2424',
    '#aa0000': '#9d2424', '#e64980': '#9d2424', '#dc3545': '#9d2424',
    '#8b0000': '#9d2424', '#621414': '#7a1f1f',
    // violets/magentas -> muted purples
    '#8b5cf6': '#6b4fa0', '#7c3aed': '#6b4fa0', '#667eea': '#6b4fa0',
    '#c084fc': '#9b8ab8', '#8b008b': '#6b4fa0', '#5b3a8b': '#6b4fa0',
    // greens -> muted green / olive; '#005000' (land-use agricultural)
    // keeps a semantic deep green. (No '#2a623d' key — it's a mapping TARGET,
    // and the plugin mutates colors in place, so an entry for it would chain.)
    '#059669': '#35724b', '#10b981': '#556b2f', '#22c55e': '#35724b',
    '#86efac': '#556b2f', '#005000': '#2a623d',
    // cyans/teals -> plan-S blue-teal
    '#0891b2': '#3d7085', '#006060': '#3d7085', '#31566f': '#3d7085',
    // cool grays -> print grays
    '#6b7280': '#666666', '#9ca3af': '#888888', '#d1d5db': '#bbbbbb',
    // counterfactual band blue -> navy (alpha keeps it reading as a dither)
    '#6464b4': '#2d5f8d',
    // bright brick red (b91c1c) -> theme red
    '#b91c1c': '#9d2424'
};
// rgb-triple lookup for rgba() tints, derived from PRINT_COLOR_MAP
var PRINT_RGB_MAP = {};
Object.keys(PRINT_COLOR_MAP).forEach(function(hex) {
    var key = parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16);
    var to = PRINT_COLOR_MAP[hex];
    PRINT_RGB_MAP[key] = parseInt(to.slice(1, 3), 16) + ',' + parseInt(to.slice(3, 5), 16) + ',' + parseInt(to.slice(5, 7), 16);
});

function printColor(value) {
    if (typeof value !== 'string') return value;
    var lower = value.toLowerCase();
    var mapped = PRINT_COLOR_MAP[lower];
    if (mapped) return mapped;
    // #RRGGBBAA (the `T.color + 'CC'` convention): map the base, keep alpha
    if (/^#[0-9a-f]{8}$/.test(lower)) {
        var base = PRINT_COLOR_MAP[lower.slice(0, 7)];
        if (base) return base + lower.slice(7);
    }
    var m = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
    if (m) {
        var rgb = PRINT_RGB_MAP[m[1] + ',' + m[2] + ',' + m[3]];
        if (rgb) return m[4] !== undefined ? 'rgba(' + rgb + ',' + m[4] + ')' : 'rgb(' + rgb + ')';
    }
    return value;
}

Chart.register({
    id: 'printPalette',
    beforeUpdate: function(chart) {
        var mapVal = function(v) {
            return Array.isArray(v) ? v.map(printColor) : printColor(v);
        };
        (chart.config.data.datasets || []).forEach(function(d) {
            ['borderColor', 'backgroundColor', 'pointBackgroundColor', 'pointBorderColor', 'hoverBackgroundColor', 'hoverBorderColor'].forEach(function(k) {
                if (d[k] !== undefined) d[k] = mapVal(d[k]);
            });
        });
        var scales = (chart.config.options || {}).scales || {};
        Object.keys(scales).forEach(function(id) {
            var s = scales[id];
            if (s && s.grid && s.grid.color) s.grid.color = mapVal(s.grid.color);
            if (s && s.ticks && s.ticks.color) s.ticks.color = mapVal(s.ticks.color);
            if (s && s.title && s.title.color) s.title.color = mapVal(s.title.color);
        });
    }
});

// Register cream background plugin
Chart.register({
    id: 'creamBackground',
    beforeDraw: function(chart) {
        var ctx = chart.ctx;
        ctx.save();
        ctx.fillStyle = CHART_THEME.background;
        ctx.fillRect(0, 0, chart.width, chart.height);
        ctx.restore();
    }
});

// Format a number in scientific notation: '25$ 3.05e13
function formatExpValue(value, prefix, suffix) {
    if (value == null || isNaN(value)) return '';
    var abs = Math.abs(value);
    var sign = value < 0 ? '-' : '';
    if (abs === 0) return prefix + '0' + suffix;
    var exp = Math.floor(Math.log10(abs));
    var mantissa = abs / Math.pow(10, exp);
    // Round mantissa to 3 significant figures
    mantissa = parseFloat(mantissa.toPrecision(3));
    if (mantissa === 10) { mantissa = 1; exp += 1; }
    var mantissaStr = mantissa % 1 === 0 ? mantissa.toString() : mantissa.toPrecision(3);
    return sign + prefix + mantissaStr + 'e' + exp + suffix;
}

// Format a number with K/M/B/T suffixes
// prefix: "'25$ " or '', suffix: '%' or ''
function formatTickValue(value, prefix, suffix) {
    if (value == null || isNaN(value)) return '';
    var abs = Math.abs(value);
    var sign = value < 0 ? '-' : '';
    var s;
    if (abs >= 1e15) {
        s = sign + prefix + (abs / 1e15).toPrecision(3) + 'e15' + suffix;
    } else if (abs >= 1e12) {
        s = sign + prefix + parseFloat((abs / 1e12).toPrecision(3)) + 'T' + suffix;
    } else if (abs >= 1e9) {
        s = sign + prefix + parseFloat((abs / 1e9).toPrecision(3)) + 'B' + suffix;
    } else if (abs >= 1e6) {
        s = sign + prefix + parseFloat((abs / 1e6).toPrecision(3)) + 'M' + suffix;
    } else if (abs >= 1e3) {
        s = sign + prefix + parseFloat((abs / 1e3).toPrecision(3)) + 'K' + suffix;
    } else if (abs >= 1) {
        s = sign + prefix + parseFloat(abs.toPrecision(3)) + suffix;
    } else if (abs > 0) {
        s = sign + prefix + parseFloat(abs.toPrecision(2)) + suffix;
    } else {
        s = prefix + '0' + suffix;
    }
    return s;
}

// Helper: build scales config
// yFormat: '$' for dollar amounts (rendered as '25$ ), '%' for percentages, 'count' for large plain numbers
function makeScales(opts) {
    var T = CHART_THEME;
    var xCfg = {
        title: { display: true, text: opts.xTitle || 'Year', font: { family: T.fonts.family, size: T.fonts.size } },
        grid: { color: T.grid.color, lineWidth: T.grid.lineWidth, borderDash: T.grid.borderDash },
        ticks: { font: { family: T.fonts.family, size: T.fonts.sizeSmall } }
    };
    if (opts.xType) xCfg.type = opts.xType;
    if (opts.xMin !== undefined) xCfg.min = opts.xMin;
    if (opts.xMax !== undefined) xCfg.max = opts.xMax;
    if (opts.xStacked) xCfg.stacked = true;

    var yCfg = {
        title: { display: true, text: opts.yTitle || '', font: { family: T.fonts.family, size: T.fonts.size } },
        grid: { color: T.grid.color, lineWidth: T.grid.lineWidth, borderDash: T.grid.borderDash },
        ticks: { font: { family: T.fonts.family, size: T.fonts.sizeSmall } }
    };
    if (opts.yType) yCfg.type = opts.yType;
    if (opts.yMin !== undefined) yCfg.min = opts.yMin;
    if (opts.yMax !== undefined) yCfg.max = opts.yMax;
    if (opts.yStacked) yCfg.stacked = true;
    if (opts.beginAtZero) yCfg.beginAtZero = true;

    // Apply tick formatting based on yFormat
    if (opts.yFormat === '$') {
        yCfg.ticks.callback = function(value) { return formatTickValue(value, "'25$ ", ''); };
    } else if (opts.yFormat === '$exp') {
        yCfg.ticks.callback = function(value) { return formatExpValue(value, "'25$ ", ''); };
    } else if (opts.yFormat === '%') {
        yCfg.ticks.callback = function(value) { return formatTickValue(value, '', '%'); };
    } else if (opts.yFormat === 'count') {
        yCfg.ticks.callback = function(value) { return formatTickValue(value, '', ''); };
    }
    if (opts.yTickCallback) {
        yCfg.ticks.callback = opts.yTickCallback;
    }

    return { x: xCfg, y: yCfg };
}

// Helper: build full Chart config
function makeChartConfig(datasets, labels, scaleOpts, extraOpts) {
    var cfg = {
        type: 'line',
        data: labels ? { labels: labels, datasets: datasets } : { datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                title: {
                    display: false
                },
                legend: {
                    position: (extraOpts && extraOpts.legendPos) || 'bottom',
                    display: (extraOpts && extraOpts.legendDisplay !== undefined) ? extraOpts.legendDisplay : true
                }
            },
            scales: makeScales(scaleOpts)
        }
    };
    if (extraOpts && extraOpts.tooltipCallback) {
        cfg.options.plugins.tooltip = { callbacks: { label: extraOpts.tooltipCallback } };
    } else if (scaleOpts && scaleOpts.yFormat) {
        var _fmt = scaleOpts.yFormat;
        cfg.options.plugins.tooltip = { callbacks: { label: function(ctx) {
            var v = ctx.parsed.y;
            if (_fmt === '$') return ctx.dataset.label + ': ' + formatTickValue(v, "'25$ ", '');
            if (_fmt === '$exp') return ctx.dataset.label + ': ' + formatExpValue(v, "'25$ ", '');
            if (_fmt === '%') return ctx.dataset.label + ': ' + formatTickValue(v, '', '%');
            return ctx.dataset.label + ': ' + formatTickValue(v, '', '');
        }}};
    }
    return cfg;
}

// Global line-weight scale: every dataset border width passes through this,
// so "a bit thicker everywhere" is one knob (1 = the old weights).
var LINE_SCALE = 1.25;

// Helper: build a single dataset descriptor
function ds(label, data, color, opts) {
    opts = opts || {};
    var d = {
        label: label,
        data: data,
        borderColor: color,
        backgroundColor: color,
        borderWidth: (opts.borderWidth !== undefined ? opts.borderWidth : 2) * LINE_SCALE,
        fill: opts.fill || false,
        tension: opts.tension !== undefined ? opts.tension : 0.1,
        pointRadius: opts.pointRadius !== undefined ? opts.pointRadius : 0
    };
    if (opts.dash) d.borderDash = opts.dash;
    if (opts.fillColor) d.backgroundColor = opts.fillColor;
    if (opts.spanGaps) d.spanGaps = true;
    if (opts.stack) d.stack = opts.stack;
    if (opts.order !== undefined) d.order = opts.order;
    if (opts.yAxisID) d.yAxisID = opts.yAxisID;
    if (opts.hidden) d.hidden = true;
    return d;
}

// Helper: output DURING year t from point-in-time levels.
// Convention (flow/level pairing): Y(t) is a point-in-time level at the start
// of year t, but investment/revenue series are flows spent DURING [t, t+1].
// A flow must be compared to the output integral over its window, not to an
// endpoint level. Assuming exponential growth within the year, that integral
// is the LOG-MEAN of the endpoints:
//     ∫ over [t, t+1] Y dt = (Y(t+1) − Y(t)) / ln(Y(t+1) / Y(t))
// At the model's 75–100%/yr growth rates the endpoints differ by 2×, so the
// log-mean sits materially below Y(t+1) and above Y(t) — picking either
// endpoint would distort flow-to-GDP ratios by tens of percent.
// Falls back to Y(t) when Y(t+1) is missing/invalid or equal to Y(t)
// (log-mean of equal endpoints is that value).
function gdpDuringYear(y0, y1) {
    if (y0 == null || !isFinite(y0) || y0 <= 0) return (y1 != null && isFinite(y1) && y1 > 0) ? y1 : 0;
    if (y1 == null || !isFinite(y1) || y1 <= 0 || y1 === y0) return y0;
    return (y1 - y0) / Math.log(y1 / y0);
}
