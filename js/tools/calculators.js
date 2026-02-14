/* Calculator Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('processBtn');
    const inp = document.getElementById('toolInput');
    const out = document.getElementById('output');
    const oc = document.getElementById('outputContent');
    if (!btn || !inp) return;
    const slug = window.location.pathname.split('/').pop().replace('.html', '');

    // Replace generic interface with calculator-specific UI
    const area = document.getElementById('toolArea');
    area.innerHTML = getCalcUI(slug);

    function getCalcUI(s) {
        const uis = {
            'bmi-calculator': `<div class="form-group"><label>Weight (kg)</label><input type="number" id="cWeight" class="form-control" placeholder="e.g. 70"></div><div class="form-group"><label>Height (cm)</label><input type="number" id="cHeight" class="form-control" placeholder="e.g. 175"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate BMI</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'age-calculator': `<div class="form-group"><label>Date of Birth</label><input type="date" id="cDob" class="form-control"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Age</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'loan-calculator': `<div class="form-group"><label>Loan Amount ($)</label><input type="number" id="cAmount" class="form-control" placeholder="e.g. 100000"></div><div class="form-group"><label>Interest Rate (%)</label><input type="number" id="cRate" class="form-control" step="0.1" placeholder="e.g. 5.5"></div><div class="form-group"><label>Term (years)</label><input type="number" id="cTerm" class="form-control" placeholder="e.g. 30"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'percentage-calculator': `<div class="form-group"><label>What is</label><input type="number" id="cPerc" class="form-control" placeholder="e.g. 25"> <label>% of</label><input type="number" id="cOf" class="form-control" placeholder="e.g. 200"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'discount-calculator': `<div class="form-group"><label>Original Price ($)</label><input type="number" id="cPrice" class="form-control" placeholder="e.g. 100"></div><div class="form-group"><label>Discount (%)</label><input type="number" id="cDisc" class="form-control" placeholder="e.g. 20"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'tip-calculator': `<div class="form-group"><label>Bill Amount ($)</label><input type="number" id="cBill" class="form-control" placeholder="e.g. 85"></div><div class="form-group"><label>Tip (%)</label><input type="number" id="cTip" class="form-control" value="15"></div><div class="form-group"><label>Split Between</label><input type="number" id="cSplit" class="form-control" value="1"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'gst-calculator': `<div class="form-group"><label>Amount ($)</label><input type="number" id="cAmount" class="form-control" placeholder="e.g. 1000"></div><div class="form-group"><label>GST Rate (%)</label><input type="number" id="cGst" class="form-control" value="18"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'emi-calculator': `<div class="form-group"><label>Principal ($)</label><input type="number" id="cAmount" class="form-control" placeholder="e.g. 500000"></div><div class="form-group"><label>Rate (% p.a.)</label><input type="number" id="cRate" class="form-control" step="0.1" placeholder="e.g. 8.5"></div><div class="form-group"><label>Tenure (months)</label><input type="number" id="cMonths" class="form-control" placeholder="e.g. 60"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate EMI</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'compound-interest-calculator': `<div class="form-group"><label>Principal ($)</label><input type="number" id="cPrincipal" class="form-control" placeholder="e.g. 10000"></div><div class="form-group"><label>Rate (% p.a.)</label><input type="number" id="cRate" class="form-control" step="0.1" placeholder="e.g. 7"></div><div class="form-group"><label>Time (years)</label><input type="number" id="cYears" class="form-control" placeholder="e.g. 5"></div><div class="form-group"><label>Compound</label><select id="cFreq" class="form-control"><option value="1">Annually</option><option value="4">Quarterly</option><option value="12">Monthly</option></select></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
            'fuel-cost-calculator': `<div class="form-group"><label>Distance (km)</label><input type="number" id="cDist" class="form-control" placeholder="e.g. 500"></div><div class="form-group"><label>Fuel Efficiency (km/L)</label><input type="number" id="cEff" class="form-control" step="0.1" placeholder="e.g. 12"></div><div class="form-group"><label>Fuel Price ($/L)</label><input type="number" id="cFuelPrice" class="form-control" step="0.01" placeholder="e.g. 1.50"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
        };
        return uis[s] || `<div class="form-group"><label>Input</label><input type="number" id="cInput" class="form-control"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`;
    }

    document.getElementById('calcBtn')?.addEventListener('click', () => {
        const rv = document.getElementById('resVal');
        const rl = document.getElementById('resLabel');
        const out = document.getElementById('output');
        switch (slug) {
            case 'bmi-calculator': {
                const w = parseFloat(document.getElementById('cWeight')?.value);
                const h = parseFloat(document.getElementById('cHeight')?.value) / 100;
                if (!w || !h) { alert('Enter weight and height.'); return; }
                const bmi = (w / (h * h)).toFixed(1);
                let cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
                rv.textContent = bmi;
                rl.textContent = `Category: ${cat}`;
                break;
            }
            case 'age-calculator': {
                const dob = new Date(document.getElementById('cDob')?.value);
                const now = new Date();
                let y = now.getFullYear() - dob.getFullYear(), m = now.getMonth() - dob.getMonth(), d = now.getDate() - dob.getDate();
                if (d < 0) { m--; d += 30; } if (m < 0) { y--; m += 12; }
                rv.textContent = `${y} years`;
                rl.textContent = `${y} years, ${m} months, ${d} days old`;
                break;
            }
            case 'loan-calculator': {
                const P = parseFloat(document.getElementById('cAmount')?.value);
                const r = parseFloat(document.getElementById('cRate')?.value) / 100 / 12;
                const n = parseFloat(document.getElementById('cTerm')?.value) * 12;
                if (!P || !r || !n) { alert('Fill all fields.'); return; }
                const M = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
                rv.textContent = `$${M.toFixed(2)}/mo`;
                rl.textContent = `Total: $${(M * n).toFixed(2)} | Interest: $${(M * n - P).toFixed(2)}`;
                break;
            }
            case 'percentage-calculator': {
                const p = parseFloat(document.getElementById('cPerc')?.value);
                const o = parseFloat(document.getElementById('cOf')?.value);
                rv.textContent = ((p / 100) * o).toFixed(2);
                rl.textContent = `${p}% of ${o}`;
                break;
            }
            case 'discount-calculator': {
                const pr = parseFloat(document.getElementById('cPrice')?.value);
                const dc = parseFloat(document.getElementById('cDisc')?.value);
                const saved = pr * (dc / 100);
                rv.textContent = `$${(pr - saved).toFixed(2)}`;
                rl.textContent = `You save: $${saved.toFixed(2)}`;
                break;
            }
            case 'tip-calculator': {
                const bill = parseFloat(document.getElementById('cBill')?.value);
                const tip = parseFloat(document.getElementById('cTip')?.value);
                const split = parseInt(document.getElementById('cSplit')?.value) || 1;
                const tipAmt = bill * (tip / 100);
                rv.textContent = `$${(bill + tipAmt).toFixed(2)}`;
                rl.textContent = `Tip: $${tipAmt.toFixed(2)} | Per person: $${((bill + tipAmt) / split).toFixed(2)}`;
                break;
            }
            case 'gst-calculator': {
                const amt = parseFloat(document.getElementById('cAmount')?.value);
                const gst = parseFloat(document.getElementById('cGst')?.value);
                const gstAmt = amt * (gst / 100);
                rv.textContent = `$${(amt + gstAmt).toFixed(2)}`;
                rl.textContent = `GST Amount: $${gstAmt.toFixed(2)} | Exclusive: $${amt.toFixed(2)}`;
                break;
            }
            case 'emi-calculator': {
                const P = parseFloat(document.getElementById('cAmount')?.value);
                const r = parseFloat(document.getElementById('cRate')?.value) / 100 / 12;
                const n = parseInt(document.getElementById('cMonths')?.value);
                const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
                rv.textContent = `$${emi.toFixed(2)}/mo`;
                rl.textContent = `Total: $${(emi * n).toFixed(2)} | Interest: $${(emi * n - P).toFixed(2)}`;
                break;
            }
            case 'compound-interest-calculator': {
                const P = parseFloat(document.getElementById('cPrincipal')?.value);
                const r = parseFloat(document.getElementById('cRate')?.value) / 100;
                const t = parseFloat(document.getElementById('cYears')?.value);
                const n = parseInt(document.getElementById('cFreq')?.value);
                const A = P * Math.pow(1 + r / n, n * t);
                rv.textContent = `$${A.toFixed(2)}`;
                rl.textContent = `Interest Earned: $${(A - P).toFixed(2)}`;
                break;
            }
            case 'fuel-cost-calculator': {
                const d = parseFloat(document.getElementById('cDist')?.value);
                const e = parseFloat(document.getElementById('cEff')?.value);
                const p = parseFloat(document.getElementById('cFuelPrice')?.value);
                const fuel = d / e;
                rv.textContent = `$${(fuel * p).toFixed(2)}`;
                rl.textContent = `Fuel needed: ${fuel.toFixed(1)} liters`;
                break;
            }
            default: {
                const tz = slug === 'time-zone-converter', uc = slug === 'unit-converter';
                rv.textContent = 'Result';
                rl.textContent = 'Enter values and calculate.';
            }
        }
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
