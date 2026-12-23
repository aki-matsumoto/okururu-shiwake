'use strict';
// 2026-12-23 クロさん決定（掲示板 #135）：デパコスの香水も、買取¥50以上・販売¥3,000以上で ITコード。evaluate を通して確かめる。
const assert = require('node:assert/strict');

global.window = { addEventListener() {} };
global.document = { addEventListener() {}, body: {} };
window.OKURURU = {
  utils: {
    storage: { isFeatureEnabled: async () => true },
    selectors: { parsePriceValue: (v) => v, getRowGradeId: () => 2 },
    detector: { extractRowPrices: (row) => row.prices, isPreciousMetalRow: () => false }
  }
};
require('../data/shiwake_brands');
require('../content/s3_itcode_mark');
require('../content/s8_wga_mark');

let s1Badge = null, qty = 1;
const bar = { querySelector: (sel) => (sel === '.shiwake-s1-badge' ? s1Badge : null) };
window.OKURURU.shiwake = { rows: { getExistingMarkBar: () => bar }, sameProductQty: () => qty };
const { evaluate } = window.OKURURU.features.s3_itCodeMark.__test;

const perfume = 'ドルチェ&ガッバーナ ライトブルー オードトワレ 25mL';
assert.ok(window.OKURURU.data.shiwakeBrands.detectDepacos(perfume), '見本はデパコスブランド');

function run({ name = perfume, category = '香水・フレグランス', buy = 900, sell = 3000, sameQty = 1, kind = null }) {
  qty = sameQty;
  s1Badge = kind && { dataset: { kind } };
  const row = { textContent: name + ' PD1234567890 ' + category + ' 買取点数', prices: { buy, sell } };
  return evaluate(row, { textContent: name });
}

const cases = [
  ['販売2,999 → 印なし', { sell: 2999 }, null],
  ['販売3,000 → perfume50', { sell: 3000 }, 'perfume50'],
  ['販売4,000 → sell', { sell: 4000 }, 'sell'],
  ['買取49・販売3,000 → なし', { buy: 49 }, null],
  ['買取1 → なし', { buy: 1 }, null],
  ['同じ商品5個 → なし', { sameQty: 5 }, null],
  ['□の行 → なし', { name: '□' + perfume, kind: 'oroshi' }, null],
  ['デパコスの化粧品（香水でない）販売3,500 → なし', { name: 'エリクシール 化粧水', category: '化粧品 / スキンケア', sell: 3500 }, null]
];
const bad = [];
for (const [label, args, expected] of cases) {
  const got = run(args);
  if (got !== expected) bad.push({ label, got, expected });
  else console.log('PASS | ' + label);
}
assert.deepEqual(bad, []);
console.log('shiwake_depacos_perfume_itcode_20261223: ' + cases.length + ' PASS');
