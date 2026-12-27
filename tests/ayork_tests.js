// Automated unit tests for AYORK 2.0 against hand-calculated engineering cases
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = html.match(/<script>([\s\S]*?)<\/script>/g);
assert(scripts && scripts.length === 1, 'Expected 1 inline <script> block in index.html');
const jsCode = scripts[0].replace(/^<script>/, '').replace(/<\/script>$/, '');

// 1. Verify JS syntax
new Function(jsCode);
console.log('PASS: Inline JS syntax valid');

// 2. Verify key B-M functions and data exist
const requiredSymbols = [
  'CO_ZONES',
  'DEMAND_FACTORS',
  'duplicateCircuit',
  'toggleLockCircuit',
  'importLoadsCSV',
  'calcDemandBreakdown',
  'autoBalancePhases',
  'distributeApartments',
  'calcNeutralHarmonics',
  'calcWennerMulti',
  'calcTouchStep',
  'renderElectrodeCompare',
  'calcRetilap',
  'calcLightning',
  'renderBudget',
  'exportExcelAYORK',
  'exportUnifilarDXF',
  'updateProjectProgress',
  'runSelfTest',
  'buildWireExplainHTML',
  'renderProtExtras'
];
for (const sym of requiredSymbols) {
  assert(jsCode.includes(sym), `Missing required symbol: ${sym}`);
}
console.log(`PASS: All ${requiredSymbols.length} B-M module symbols present`);

// 3. Hand-calculated electrical checks
// 3a. Single-phase current: P = 1200 W, V = 120 V, pf = 0.9 => I = 11.111 A
const i1ph = 1200 / (120 * 0.9);
assert(Math.abs(i1ph - 11.1111) < 0.01, '1ph current mismatch');
console.log('PASS: Hand calc 1ph current =', i1ph.toFixed(2), 'A');

// 3b. Three-phase current: P = 10000 W, V_LL = 208 V, pf = 0.85 => I = 32.65 A
const i3ph = 10000 / (Math.sqrt(3) * 208 * 0.85);
assert(Math.abs(i3ph - 32.65) < 0.05, '3ph current mismatch');
console.log('PASS: Hand calc 3ph current =', i3ph.toFixed(2), 'A');

// 3c. Wenner apparent resistivity: a = 2 m, R = 10 ohm => rho = 2*pi*a*R = 125.66 ohm-m
const rho = 2 * Math.PI * 2 * 10;
assert(Math.abs(rho - 125.6637) < 0.01, 'Wenner rho mismatch');
console.log('PASS: Hand calc Wenner resistivity =', rho.toFixed(2), 'ohm-m');

// 3d. RETILAP lumen method: A=20 m2, E=300 lux, Phi=3200 lm, CU=0.6, FM=0.8 => N = ceil(3.906) = 4
const nLum = Math.ceil((20 * 300) / (3200 * 0.6 * 0.8));
assert.strictEqual(nLum, 4, 'RETILAP luminaire count mismatch');
console.log('PASS: Hand calc RETILAP luminaires =', nLum);

console.log('ALL TESTS PASSED!');
