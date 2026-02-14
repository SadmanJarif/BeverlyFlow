/* Converter Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const btn = document.getElementById('processBtn');
    const inp = document.getElementById('toolInput');
    const out = document.getElementById('output');
    const oc = document.getElementById('outputContent');
    if (!btn || !inp) return;

    const conversions = {
        'temperature-converter': {
            units: ['Celsius', 'Fahrenheit', 'Kelvin'], convert: (v, f, t) => {
                let c = f === 'Celsius' ? v : f === 'Fahrenheit' ? (v - 32) * 5 / 9 : v - 273.15;
                return t === 'Celsius' ? c : t === 'Fahrenheit' ? c * 9 / 5 + 32 : c + 273.15;
            }
        },
        'length-converter': { units: ['Meters', 'Kilometers', 'Miles', 'Feet', 'Inches', 'Centimeters', 'Yards'], base: [1, 1000, 1609.34, 0.3048, 0.0254, 0.01, 0.9144] },
        'weight-converter': { units: ['Kilograms', 'Grams', 'Pounds', 'Ounces', 'Tons', 'Milligrams', 'Stones'], base: [1, 0.001, 0.453592, 0.0283495, 1000, 0.000001, 6.35029] },
        'speed-converter': { units: ['m/s', 'km/h', 'mph', 'knots', 'ft/s'], base: [1, 0.277778, 0.44704, 0.514444, 0.3048] },
        'data-size-converter': { units: ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'], base: [1, 1024, 1048576, 1073741824, 1099511627776, 1125899906842624] },
        'angle-converter': { units: ['Degrees', 'Radians', 'Gradians'], base: [1, 57.2958, 0.9] },
        'area-converter': { units: ['sq m', 'sq km', 'sq ft', 'sq mi', 'Acres', 'Hectares'], base: [1, 1e6, 0.092903, 2.59e6, 4046.86, 10000] },
        'volume-converter': { units: ['Liters', 'Milliliters', 'Gallons (US)', 'Cups', 'Cubic meters', 'Fluid oz'], base: [1, 0.001, 3.78541, 0.236588, 1000, 0.0295735] },
        'pressure-converter': { units: ['Pascal', 'Bar', 'PSI', 'atm', 'Torr', 'kPa'], base: [1, 100000, 6894.76, 101325, 133.322, 1000] },
        'energy-converter': { units: ['Joules', 'Calories', 'kWh', 'BTU', 'eV'], base: [1, 4.184, 3600000, 1055.06, 1.602e-19] },
        'time-converter': { units: ['Seconds', 'Minutes', 'Hours', 'Days', 'Weeks', 'Months', 'Years'], base: [1, 60, 3600, 86400, 604800, 2592000, 31536000] },
        'number-base-converter': { units: ['Binary', 'Octal', 'Decimal', 'Hexadecimal'], bases: [2, 8, 10, 16] },
        'roman-numeral-converter': { units: ['Roman', 'Decimal'] },
        'color-converter': { units: ['HEX', 'RGB', 'HSL'] },
    };

    const conf = conversions[slug];
    if (!conf) return;

    // Replace generic UI with converter-specific UI
    const area = document.getElementById('toolArea');
    area.innerHTML = `
    <div class="form-group"><label>Value</label><input type="text" id="convVal" class="form-control" placeholder="Enter value"></div>
    <div class="form-group"><label>From</label><select id="convFrom" class="form-control">${conf.units.map(u => `<option>${u}</option>`).join('')}</select></div>
    <div class="form-group"><label>To</label><select id="convTo" class="form-control">${conf.units.map((u, i) => `<option${i === 1 ? ' selected' : ''}>${u}</option>`).join('')}</select></div>
    <div class="form-actions"><button class="btn btn-gradient" id="convBtn">Convert</button></div>
    <div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`;

    document.getElementById('convBtn').addEventListener('click', () => {
        const val = document.getElementById('convVal').value;
        const from = document.getElementById('convFrom').value;
        const to = document.getElementById('convTo').value;
        const rv = document.getElementById('resVal');
        const rl = document.getElementById('resLabel');
        const o = document.getElementById('output');
        if (!val) { alert('Enter a value.'); return; }

        let result;
        if (slug === 'temperature-converter') {
            result = conf.convert(parseFloat(val), from, to);
            rv.textContent = result.toFixed(4);
            rl.textContent = `${val} ${from} = ${result.toFixed(4)} ${to}`;
        } else if (slug === 'number-base-converter') {
            const fromBase = conf.bases[conf.units.indexOf(from)];
            const toBase = conf.bases[conf.units.indexOf(to)];
            const dec = parseInt(val, fromBase);
            result = dec.toString(toBase).toUpperCase();
            rv.textContent = result;
            rl.textContent = `${val} (${from}) = ${result} (${to})`;
        } else if (slug === 'roman-numeral-converter') {
            if (from === 'Decimal') {
                let num = parseInt(val);
                const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
                let r = '';
                map.forEach(([v, s]) => { while (num >= v) { r += s; num -= v; } });
                rv.textContent = r;
                rl.textContent = `${val} = ${r}`;
            } else {
                const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
                let r = 0;
                const s = val.toUpperCase();
                for (let i = 0; i < s.length; i++) { r += map[s[i]] < (map[s[i + 1]] || 0) ? -map[s[i]] : map[s[i]]; }
                rv.textContent = r;
                rl.textContent = `${val} = ${r}`;
            }
        } else if (slug === 'color-converter') {
            let hex = '', r = 0, g = 0, b = 0;
            if (from === 'HEX') { hex = val.replace('#', ''); r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16); }
            else if (from === 'RGB') { const m = val.match(/(\d+)/g); r = parseInt(m[0]); g = parseInt(m[1]); b = parseInt(m[2]); hex = r.toString(16).padStart(2, '0') + g.toString(16).padStart(2, '0') + b.toString(16).padStart(2, '0'); }
            rv.textContent = to === 'HEX' ? '#' + hex : to === 'RGB' ? `rgb(${r},${g},${b})` : `hsl(...)`;
            rl.innerHTML = `<div style="width:60px;height:60px;background:#${hex};border-radius:8px;display:inline-block;vertical-align:middle;margin-right:8px"></div> #${hex} / rgb(${r},${g},${b})`;
        } else {
            // Standard unit conversion using base values
            const fromIdx = conf.units.indexOf(from);
            const toIdx = conf.units.indexOf(to);
            const baseVal = parseFloat(val) * conf.base[fromIdx];
            result = baseVal / conf.base[toIdx];
            rv.textContent = result.toPrecision(8);
            rl.textContent = `${val} ${from} = ${result.toPrecision(8)} ${to}`;
        }
        o.classList.remove('hidden');
        o.scrollIntoView({ behavior: 'smooth' });
    });
});
