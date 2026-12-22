'use strict';
// 2026-12-22 掲示板 #111：デパコスは買取¥1でもまとめへ。それ以外の¥1は WGA のまま。
const assert = require('node:assert/strict');

global.window = { addEventListener() {} };
global.document = { addEventListener() {}, body: {} };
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

// マークバーだけの簡単な代役
function fakeBar() {
  const items = [];
  return {
    items,
    querySelector(sel) { return items.find((e) => sel.split(',').includes('.' + e.className)) || null; },
    appendChild(e) { e.remove = () => items.splice(items.indexOf(e), 1); items.push(e); }
  };
}
let bar;
window.OKURURU.shiwake = { rows: { getMarkBar: () => bar, getExistingMarkBar: () => bar } };
document.createElement = () => ({ style: {} });

const { s2_brandMark, s8_wgaMark } = window.OKURURU.features;
function marks(name, category) {
  bar = fakeBar();
  const row = { textContent: name + ' PD1234567890 ' + category + ' 買取点数', prices: { buy: 1, sell: 500 } };
  const strong = { textContent: name };
  s2_brandMark.markRow(row, strong);
  s8_wgaMark.markRow(row, strong);
  return bar.items.map((e) => e.textContent);
}

const cases = [
  ['デパコスの化粧品 買取¥1 → デパコスのみ', 'エリクシール 化粧水', '化粧品 / スキンケア', ['🏬 デパコス']],
  ['デパコス以外の化粧品 買取¥1 → WGA', 'テスト化粧水', '化粧品 / スキンケア', ['WGA']],
  ['デパコスの香水 買取¥1 → WGA のまま', 'CLINIQUE テスト', '化粧品 / 香水', ['WGA']]
];
for (const [label, name, category, expected] of cases) {
  assert.deepEqual(marks(name, category), expected, label);
  console.log('PASS | ' + label);
}
console.log('shiwake_depacos_1yen_20261222: ' + cases.length + ' PASS');
