'use strict';
// 2026-12-23：デパコスでも同じ商品5点以上は卸（クロさん 12/21 掲示板 #110。査定ハブと同じ）。
const assert = require('node:assert/strict');

global.window = { addEventListener() {} };
global.document = { addEventListener() {}, body: {}, createElement: () => ({ style: {} }) };
window.OKURURU = {
  utils: {
    storage: { isFeatureEnabled: async () => true },
    selectors: { parsePriceValue: (v) => v, getRowGradeId: () => 2 },
    detector: { extractRowPrices: (row) => row.prices }
  }
};
require('../data/shiwake_brands');
require('../content/s2_brand_mark');
require('../content/s8_wga_mark');

let bar, qty;
function fakeBar() {
  const items = [];
  return {
    items,
    querySelector(sel) { return items.find((e) => sel.split(',').includes('.' + e.className)) || null; },
    appendChild(e) { e.remove = () => items.splice(items.indexOf(e), 1); items.push(e); }
  };
}
window.OKURURU.shiwake = { rows: { getMarkBar: () => bar, getExistingMarkBar: () => bar }, sameProductQty: () => qty };
const { s2_brandMark, s8_wgaMark } = window.OKURURU.features;

function marks(sameQty, buy, sorted) {
  bar = fakeBar(); qty = sameQty;
  if (sorted) bar.appendChild({ className: 'shiwake-s1-badge', textContent: sorted });
  const row = { textContent: 'エリクシール 化粧水 PD1234567890 化粧品 / スキンケア 買取点数', prices: { buy, sell: 500 } };
  const strong = { textContent: 'エリクシール 化粧水' };
  s2_brandMark.markRow(row, strong);
  s8_wgaMark.markRow(row, strong);
  return bar.items.map((e) => e.textContent);
}

const cases = [
  ['デパコス5点 買取50 → 卸', [5, 50], ['🏬 デパコス', '📦 卸']],
  ['デパコス6点 → 卸', [6, 300], ['🏬 デパコス', '📦 卸']],
  ['デパコス4点 → 卸を出さない', [4, 300], ['🏬 デパコス']],
  ['デパコス5点 買取49 → 卸を出さない', [5, 49], ['🏬 デパコス']],
  ['□の行は今までどおり卸の追加印なし', [5, 300, '□卸'], ['□卸', '🏬 デパコス']]
];
const bad = [];
for (const [label, args, expected] of cases) {
  const got = marks(...args);
  if (JSON.stringify(got) !== JSON.stringify(expected)) bad.push({ label, got });
  else console.log('PASS | ' + label);
}
assert.deepEqual(bad, []);
console.log('shiwake_depacos_oroshi_20261223: ' + cases.length + ' PASS');
