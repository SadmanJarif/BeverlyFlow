/* Energy Calculator Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const area = document.getElementById('toolArea');
    if (!area) return;

    area.innerHTML = getEnergyUI(slug);

    function getEnergyUI(s) {
        const uis = {
            'solar-panel-calculator': `<div class="form-group"><label>Monthly Electricity Usage (kWh)</label><input type="number" id="eUsage" class="form-control" placeholder="e.g. 900"></div><div class="form-group"><label>Average Peak Sun Hours</label><input type="number" id="eSunHrs" class="form-control" step="0.1" value="5" placeholder="e.g. 5"></div><div class="form-group"><label>Panel Wattage (W)</label><input type="number" id="ePanelW" class="form-control" value="400" placeholder="e.g. 400"></div><div class="form-group"><label>System Efficiency (%)</label><input type="number" id="eEff" class="form-control" value="80" placeholder="e.g. 80"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'solar-roi-calculator': `<div class="form-group"><label>System Cost ($)</label><input type="number" id="eCost" class="form-control" placeholder="e.g. 15000"></div><div class="form-group"><label>Annual Energy Savings ($)</label><input type="number" id="eSavings" class="form-control" placeholder="e.g. 1800"></div><div class="form-group"><label>Federal Tax Credit (%)</label><input type="number" id="eTaxCredit" class="form-control" value="30"></div><div class="form-group"><label>System Lifespan (years)</label><input type="number" id="eLifespan" class="form-control" value="25"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate ROI</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'solar-savings-calculator': `<div class="form-group"><label>Monthly Electric Bill ($)</label><input type="number" id="eBill" class="form-control" placeholder="e.g. 150"></div><div class="form-group"><label>Solar Coverage (%)</label><input type="number" id="eCoverage" class="form-control" value="80" placeholder="e.g. 80"></div><div class="form-group"><label>Annual Rate Increase (%)</label><input type="number" id="eRateInc" class="form-control" step="0.1" value="3"></div><div class="form-group"><label>Years to Calculate</label><input type="number" id="eYears" class="form-control" value="25"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Savings</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'solar-battery-calculator': `<div class="form-group"><label>Daily Energy Usage (kWh)</label><input type="number" id="eDailyUse" class="form-control" placeholder="e.g. 30"></div><div class="form-group"><label>Days of Autonomy</label><input type="number" id="eDays" class="form-control" value="1" placeholder="e.g. 1"></div><div class="form-group"><label>Battery Depth of Discharge (%)</label><input type="number" id="eDoD" class="form-control" value="80"></div><div class="form-group"><label>System Voltage (V)</label><select id="eVoltage" class="form-control"><option value="12">12V</option><option value="24">24V</option><option value="48" selected>48V</option></select></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Battery Size</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'solar-panel-angle-calculator': `<div class="form-group"><label>Latitude (degrees)</label><input type="number" id="eLat" class="form-control" step="0.1" placeholder="e.g. 40.7 for New York"></div><div class="form-group"><label>Season</label><select id="eSeason" class="form-control"><option value="annual">Annual Average</option><option value="summer">Summer</option><option value="winter">Winter</option></select></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Angle</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'wind-energy-calculator': `<div class="form-group"><label>Rotor Diameter (m)</label><input type="number" id="eRotor" class="form-control" step="0.1" placeholder="e.g. 3.5"></div><div class="form-group"><label>Average Wind Speed (m/s)</label><input type="number" id="eWindSpd" class="form-control" step="0.1" placeholder="e.g. 6"></div><div class="form-group"><label>Turbine Efficiency (%)</label><input type="number" id="eTurbEff" class="form-control" value="35"></div><div class="form-group"><label>Air Density (kg/m³)</label><input type="number" id="eAirDens" class="form-control" step="0.01" value="1.225"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Energy</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'wind-turbine-size-calculator': `<div class="form-group"><label>Annual Energy Need (kWh)</label><input type="number" id="eAnnualNeed" class="form-control" placeholder="e.g. 10000"></div><div class="form-group"><label>Average Wind Speed (m/s)</label><input type="number" id="eWindSpd" class="form-control" step="0.1" placeholder="e.g. 6"></div><div class="form-group"><label>Capacity Factor (%)</label><input type="number" id="eCapFactor" class="form-control" value="25"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Turbine Size</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'wind-speed-power-calculator': `<div class="form-group"><label>Turbine Rated Power (kW)</label><input type="number" id="eRatedPow" class="form-control" placeholder="e.g. 5"></div><div class="form-group"><label>Rated Wind Speed (m/s)</label><input type="number" id="eRatedSpd" class="form-control" placeholder="e.g. 12"></div><div class="form-group"><label>Actual Wind Speed (m/s)</label><input type="number" id="eActualSpd" class="form-control" placeholder="e.g. 7"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Power</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'hydro-power-calculator': `<div class="form-group"><label>Water Flow Rate (m³/s)</label><input type="number" id="eFlow" class="form-control" step="0.01" placeholder="e.g. 0.5"></div><div class="form-group"><label>Head Height (m)</label><input type="number" id="eHead" class="form-control" step="0.1" placeholder="e.g. 10"></div><div class="form-group"><label>Turbine Efficiency (%)</label><input type="number" id="eHydroEff" class="form-control" value="80"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Power</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'electricity-cost-calculator': `<div class="form-group"><label>Power Rating (Watts)</label><input type="number" id="eWatts" class="form-control" placeholder="e.g. 1500"></div><div class="form-group"><label>Hours Used Per Day</label><input type="number" id="eHoursDay" class="form-control" step="0.5" placeholder="e.g. 8"></div><div class="form-group"><label>Electricity Rate ($/kWh)</label><input type="number" id="eRate" class="form-control" step="0.01" placeholder="e.g. 0.12"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Cost</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'energy-consumption-calculator': `<div class="form-group"><label>Appliance Name</label><input type="text" id="eAppName" class="form-control" placeholder="e.g. Refrigerator"></div><div class="form-group"><label>Wattage (W)</label><input type="number" id="eAppWatt" class="form-control" placeholder="e.g. 150"></div><div class="form-group"><label>Hours Per Day</label><input type="number" id="eAppHrs" class="form-control" step="0.5" placeholder="e.g. 24"></div><div class="form-group"><label>Electricity Rate ($/kWh)</label><input type="number" id="eAppRate" class="form-control" step="0.01" value="0.12"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Consumption</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'carbon-footprint-calculator': `<div class="form-group"><label>Monthly Electricity (kWh)</label><input type="number" id="eElecKwh" class="form-control" placeholder="e.g. 900"></div><div class="form-group"><label>Monthly Natural Gas (therms)</label><input type="number" id="eGasTherm" class="form-control" placeholder="e.g. 50"></div><div class="form-group"><label>Monthly Driving (miles)</label><input type="number" id="eDriveMi" class="form-control" placeholder="e.g. 1000"></div><div class="form-group"><label>Vehicle MPG</label><input type="number" id="eMpg" class="form-control" value="25" placeholder="e.g. 25"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate CO₂</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'led-savings-calculator': `<div class="form-group"><label>Number of Bulbs</label><input type="number" id="eBulbs" class="form-control" placeholder="e.g. 20"></div><div class="form-group"><label>Old Bulb Wattage (W)</label><input type="number" id="eOldW" class="form-control" value="60"></div><div class="form-group"><label>LED Bulb Wattage (W)</label><input type="number" id="eNewW" class="form-control" value="9"></div><div class="form-group"><label>Hours On Per Day</label><input type="number" id="eLedHrs" class="form-control" step="0.5" value="8"></div><div class="form-group"><label>Electricity Rate ($/kWh)</label><input type="number" id="eLedRate" class="form-control" step="0.01" value="0.12"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Savings</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'ac-energy-cost-calculator': `<div class="form-group"><label>AC Wattage (W)</label><input type="number" id="eAcW" class="form-control" value="1500" placeholder="e.g. 1500"></div><div class="form-group"><label>Hours Per Day</label><input type="number" id="eAcHrs" class="form-control" step="0.5" value="8"></div><div class="form-group"><label>Electricity Rate ($/kWh)</label><input type="number" id="eAcRate" class="form-control" step="0.01" value="0.12"></div><div class="form-group"><label>Months of Use Per Year</label><input type="number" id="eAcMonths" class="form-control" value="4"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Cost</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'ev-charging-cost-calculator': `<div class="form-group"><label>Battery Capacity (kWh)</label><input type="number" id="eEvBatt" class="form-control" placeholder="e.g. 75"></div><div class="form-group"><label>Current Charge Level (%)</label><input type="number" id="eEvCurrent" class="form-control" value="20"></div><div class="form-group"><label>Target Charge Level (%)</label><input type="number" id="eEvTarget" class="form-control" value="80"></div><div class="form-group"><label>Electricity Rate ($/kWh)</label><input type="number" id="eEvRate" class="form-control" step="0.01" value="0.12"></div><div class="form-group"><label>Charger Efficiency (%)</label><input type="number" id="eEvEff" class="form-control" value="90"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Cost</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,

            'power-generator-size-calculator': `<div class="form-group"><label>Total Wattage of Appliances (W)</label><input type="number" id="eGenWatt" class="form-control" placeholder="e.g. 5000"></div><div class="form-group"><label>Starting Surge Multiplier</label><input type="number" id="eGenSurge" class="form-control" step="0.1" value="1.5"></div><div class="form-group"><label>Safety Margin (%)</label><input type="number" id="eGenMargin" class="form-control" value="20"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate Generator Size</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`,
        };
        return uis[s] || `<div class="form-group"><label>Input</label><input type="number" id="eInput" class="form-control"></div><div class="form-actions"><button class="btn btn-gradient" id="calcBtn">Calculate</button></div><div id="output" class="calc-result hidden"><div class="result-value" id="resVal"></div><div class="result-label" id="resLabel"></div></div>`;
    }

    document.getElementById('calcBtn')?.addEventListener('click', () => {
        const rv = document.getElementById('resVal');
        const rl = document.getElementById('resLabel');
        const out = document.getElementById('output');

        switch (slug) {
            case 'solar-panel-calculator': {
                const usage = parseFloat(document.getElementById('eUsage')?.value);
                const sunHrs = parseFloat(document.getElementById('eSunHrs')?.value);
                const panelW = parseFloat(document.getElementById('ePanelW')?.value);
                const eff = parseFloat(document.getElementById('eEff')?.value) / 100;
                if (!usage || !sunHrs || !panelW) { alert('Fill all fields.'); return; }
                const dailyKwh = usage / 30;
                const systemKw = dailyKwh / (sunHrs * eff);
                const numPanels = Math.ceil((systemKw * 1000) / panelW);
                rv.textContent = `${numPanels} panels`;
                rl.textContent = `System size: ${systemKw.toFixed(2)} kW | Daily need: ${dailyKwh.toFixed(1)} kWh | ${numPanels} × ${panelW}W panels`;
                break;
            }
            case 'solar-roi-calculator': {
                const cost = parseFloat(document.getElementById('eCost')?.value);
                const savings = parseFloat(document.getElementById('eSavings')?.value);
                const credit = parseFloat(document.getElementById('eTaxCredit')?.value) / 100;
                const lifespan = parseFloat(document.getElementById('eLifespan')?.value);
                if (!cost || !savings) { alert('Fill all fields.'); return; }
                const netCost = cost * (1 - credit);
                const payback = netCost / savings;
                const totalSavings = savings * lifespan - netCost;
                const roi = ((totalSavings / netCost) * 100).toFixed(1);
                rv.textContent = `${payback.toFixed(1)} year payback`;
                rl.textContent = `Net cost: $${netCost.toFixed(0)} | Total savings over ${lifespan}yr: $${(savings * lifespan).toFixed(0)} | ROI: ${roi}%`;
                break;
            }
            case 'solar-savings-calculator': {
                const bill = parseFloat(document.getElementById('eBill')?.value);
                const coverage = parseFloat(document.getElementById('eCoverage')?.value) / 100;
                const rateInc = parseFloat(document.getElementById('eRateInc')?.value) / 100;
                const years = parseInt(document.getElementById('eYears')?.value);
                if (!bill) { alert('Enter your monthly bill.'); return; }
                const monthlySave = bill * coverage;
                let totalSave = 0;
                for (let y = 0; y < years; y++) totalSave += monthlySave * 12 * Math.pow(1 + rateInc, y);
                rv.textContent = `$${monthlySave.toFixed(0)}/mo`;
                rl.textContent = `Yearly savings: $${(monthlySave * 12).toFixed(0)} | ${years}-year total: $${totalSave.toFixed(0)} (with ${(rateInc * 100).toFixed(1)}% annual increase)`;
                break;
            }
            case 'solar-battery-calculator': {
                const dailyUse = parseFloat(document.getElementById('eDailyUse')?.value);
                const days = parseFloat(document.getElementById('eDays')?.value);
                const dod = parseFloat(document.getElementById('eDoD')?.value) / 100;
                const voltage = parseFloat(document.getElementById('eVoltage')?.value);
                if (!dailyUse) { alert('Enter daily energy usage.'); return; }
                const totalKwh = dailyUse * days / dod;
                const ampHrs = (totalKwh * 1000) / voltage;
                rv.textContent = `${totalKwh.toFixed(1)} kWh`;
                rl.textContent = `Battery capacity: ${totalKwh.toFixed(1)} kWh | ${ampHrs.toFixed(0)} Ah at ${voltage}V | ${days} day(s) autonomy at ${(dod * 100).toFixed(0)}% DoD`;
                break;
            }
            case 'solar-panel-angle-calculator': {
                const lat = parseFloat(document.getElementById('eLat')?.value);
                const season = document.getElementById('eSeason')?.value;
                if (isNaN(lat)) { alert('Enter your latitude.'); return; }
                let angle;
                if (season === 'summer') angle = lat * 0.9 - 23.5;
                else if (season === 'winter') angle = lat * 0.9 + 29;
                else angle = lat * 0.76 + 3.1;
                angle = Math.max(0, Math.min(90, angle));
                rv.textContent = `${angle.toFixed(1)}°`;
                rl.textContent = `Optimal tilt for ${season} at ${lat}° latitude: ${angle.toFixed(1)}° from horizontal | Face panels toward the equator`;
                break;
            }
            case 'wind-energy-calculator': {
                const rotor = parseFloat(document.getElementById('eRotor')?.value);
                const wind = parseFloat(document.getElementById('eWindSpd')?.value);
                const eff = parseFloat(document.getElementById('eTurbEff')?.value) / 100;
                const rho = parseFloat(document.getElementById('eAirDens')?.value);
                if (!rotor || !wind) { alert('Fill all fields.'); return; }
                const area = Math.PI * Math.pow(rotor / 2, 2);
                const powerW = 0.5 * rho * area * Math.pow(wind, 3) * eff;
                const annualKwh = powerW * 8760 / 1000;
                rv.textContent = `${powerW.toFixed(0)} W`;
                rl.textContent = `Sweep area: ${area.toFixed(1)} m² | Annual output: ${annualKwh.toFixed(0)} kWh/year | ${(annualKwh / 12).toFixed(0)} kWh/month`;
                break;
            }
            case 'wind-turbine-size-calculator': {
                const annual = parseFloat(document.getElementById('eAnnualNeed')?.value);
                const wind = parseFloat(document.getElementById('eWindSpd')?.value);
                const cf = parseFloat(document.getElementById('eCapFactor')?.value) / 100;
                if (!annual || !wind) { alert('Fill all fields.'); return; }
                const ratedKw = annual / (8760 * cf);
                rv.textContent = `${ratedKw.toFixed(2)} kW`;
                rl.textContent = `Rated power needed: ${ratedKw.toFixed(2)} kW (${(ratedKw * 1000).toFixed(0)} W) | Capacity factor: ${(cf * 100).toFixed(0)}% at ${wind} m/s avg wind`;
                break;
            }
            case 'wind-speed-power-calculator': {
                const ratedPow = parseFloat(document.getElementById('eRatedPow')?.value);
                const ratedSpd = parseFloat(document.getElementById('eRatedSpd')?.value);
                const actualSpd = parseFloat(document.getElementById('eActualSpd')?.value);
                if (!ratedPow || !ratedSpd || !actualSpd) { alert('Fill all fields.'); return; }
                const power = ratedPow * Math.pow(actualSpd / ratedSpd, 3);
                const cappedPower = Math.min(power, ratedPow);
                rv.textContent = `${cappedPower.toFixed(2)} kW`;
                rl.textContent = `At ${actualSpd} m/s: ${cappedPower.toFixed(2)} kW (${((cappedPower / ratedPow) * 100).toFixed(1)}% of rated ${ratedPow} kW) | Power ∝ wind speed³`;
                break;
            }
            case 'hydro-power-calculator': {
                const flow = parseFloat(document.getElementById('eFlow')?.value);
                const head = parseFloat(document.getElementById('eHead')?.value);
                const eff = parseFloat(document.getElementById('eHydroEff')?.value) / 100;
                if (!flow || !head) { alert('Fill all fields.'); return; }
                const powerW = 9810 * flow * head * eff;
                const powerKw = powerW / 1000;
                const annualMwh = powerKw * 8760 / 1000;
                rv.textContent = `${powerKw.toFixed(2)} kW`;
                rl.textContent = `Power: ${powerKw.toFixed(2)} kW (${powerW.toFixed(0)} W) | Annual: ${annualMwh.toFixed(1)} MWh | Flow: ${flow} m³/s × ${head}m head`;
                break;
            }
            case 'electricity-cost-calculator': {
                const watts = parseFloat(document.getElementById('eWatts')?.value);
                const hrs = parseFloat(document.getElementById('eHoursDay')?.value);
                const rate = parseFloat(document.getElementById('eRate')?.value);
                if (!watts || !hrs || !rate) { alert('Fill all fields.'); return; }
                const dailyKwh = (watts * hrs) / 1000;
                const dailyCost = dailyKwh * rate;
                const monthlyCost = dailyCost * 30;
                const yearlyCost = dailyCost * 365;
                rv.textContent = `$${monthlyCost.toFixed(2)}/mo`;
                rl.textContent = `Daily: ${dailyKwh.toFixed(2)} kWh ($${dailyCost.toFixed(2)}) | Monthly: $${monthlyCost.toFixed(2)} | Yearly: $${yearlyCost.toFixed(2)}`;
                break;
            }
            case 'energy-consumption-calculator': {
                const name = document.getElementById('eAppName')?.value || 'Appliance';
                const watt = parseFloat(document.getElementById('eAppWatt')?.value);
                const hrs = parseFloat(document.getElementById('eAppHrs')?.value);
                const rate = parseFloat(document.getElementById('eAppRate')?.value);
                if (!watt || !hrs) { alert('Fill wattage and hours.'); return; }
                const dailyKwh = (watt * hrs) / 1000;
                const monthlyKwh = dailyKwh * 30;
                const monthlyCost = monthlyKwh * rate;
                rv.textContent = `${monthlyKwh.toFixed(1)} kWh/mo`;
                rl.textContent = `${name}: ${dailyKwh.toFixed(2)} kWh/day | ${monthlyKwh.toFixed(1)} kWh/month | Cost: $${monthlyCost.toFixed(2)}/month at $${rate}/kWh`;
                break;
            }
            case 'carbon-footprint-calculator': {
                const elec = parseFloat(document.getElementById('eElecKwh')?.value) || 0;
                const gas = parseFloat(document.getElementById('eGasTherm')?.value) || 0;
                const miles = parseFloat(document.getElementById('eDriveMi')?.value) || 0;
                const mpg = parseFloat(document.getElementById('eMpg')?.value) || 25;
                const elecCo2 = elec * 0.92; // lbs CO2/kWh
                const gasCo2 = gas * 11.7;   // lbs CO2/therm
                const driveCo2 = (miles / mpg) * 19.6; // lbs CO2/gallon
                const totalMonthly = elecCo2 + gasCo2 + driveCo2;
                const totalYearly = totalMonthly * 12;
                rv.textContent = `${(totalYearly / 2204.6).toFixed(1)} tons CO₂/yr`;
                rl.textContent = `Monthly: ${totalMonthly.toFixed(0)} lbs | Electricity: ${elecCo2.toFixed(0)} lbs | Gas: ${gasCo2.toFixed(0)} lbs | Driving: ${driveCo2.toFixed(0)} lbs`;
                break;
            }
            case 'led-savings-calculator': {
                const bulbs = parseInt(document.getElementById('eBulbs')?.value);
                const oldW = parseFloat(document.getElementById('eOldW')?.value);
                const newW = parseFloat(document.getElementById('eNewW')?.value);
                const hrs = parseFloat(document.getElementById('eLedHrs')?.value);
                const rate = parseFloat(document.getElementById('eLedRate')?.value);
                if (!bulbs || !oldW || !newW) { alert('Fill all fields.'); return; }
                const savingsW = (oldW - newW) * bulbs;
                const dailySave = (savingsW * hrs) / 1000 * rate;
                const yearlySave = dailySave * 365;
                rv.textContent = `$${yearlySave.toFixed(2)}/year`;
                rl.textContent = `Savings per day: $${dailySave.toFixed(2)} | Per month: $${(dailySave * 30).toFixed(2)} | Energy saved: ${(savingsW * hrs / 1000).toFixed(1)} kWh/day`;
                break;
            }
            case 'ac-energy-cost-calculator': {
                const watts = parseFloat(document.getElementById('eAcW')?.value);
                const hrs = parseFloat(document.getElementById('eAcHrs')?.value);
                const rate = parseFloat(document.getElementById('eAcRate')?.value);
                const months = parseInt(document.getElementById('eAcMonths')?.value);
                if (!watts || !hrs || !rate) { alert('Fill all fields.'); return; }
                const dailyKwh = (watts * hrs) / 1000;
                const dailyCost = dailyKwh * rate;
                const monthlyCost = dailyCost * 30;
                const seasonCost = monthlyCost * months;
                rv.textContent = `$${seasonCost.toFixed(2)}/season`;
                rl.textContent = `Daily: $${dailyCost.toFixed(2)} (${dailyKwh.toFixed(1)} kWh) | Monthly: $${monthlyCost.toFixed(2)} | ${months}-month season: $${seasonCost.toFixed(2)}`;
                break;
            }
            case 'ev-charging-cost-calculator': {
                const batt = parseFloat(document.getElementById('eEvBatt')?.value);
                const current = parseFloat(document.getElementById('eEvCurrent')?.value) / 100;
                const target = parseFloat(document.getElementById('eEvTarget')?.value) / 100;
                const rate = parseFloat(document.getElementById('eEvRate')?.value);
                const eff = parseFloat(document.getElementById('eEvEff')?.value) / 100;
                if (!batt || !rate) { alert('Fill all fields.'); return; }
                const kwhNeeded = batt * (target - current);
                const kwhFromGrid = kwhNeeded / eff;
                const cost = kwhFromGrid * rate;
                rv.textContent = `$${cost.toFixed(2)}`;
                rl.textContent = `Charge ${(current * 100).toFixed(0)}% → ${(target * 100).toFixed(0)}%: ${kwhNeeded.toFixed(1)} kWh needed | ${kwhFromGrid.toFixed(1)} kWh from grid | Cost: $${cost.toFixed(2)}`;
                break;
            }
            case 'power-generator-size-calculator': {
                const watt = parseFloat(document.getElementById('eGenWatt')?.value);
                const surge = parseFloat(document.getElementById('eGenSurge')?.value);
                const margin = parseFloat(document.getElementById('eGenMargin')?.value) / 100;
                if (!watt) { alert('Enter total wattage.'); return; }
                const running = watt * (1 + margin);
                const starting = watt * surge * (1 + margin);
                const kva = starting / 800; // rough power factor
                rv.textContent = `${(starting / 1000).toFixed(1)} kW`;
                rl.textContent = `Running: ${(running / 1000).toFixed(1)} kW (${running.toFixed(0)} W) | Starting: ${(starting / 1000).toFixed(1)} kW | Recommended: ${(starting / 1000).toFixed(1)}+ kW generator`;
                break;
            }
            default: {
                rv.textContent = 'Result';
                rl.textContent = 'Enter values and calculate.';
            }
        }
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
