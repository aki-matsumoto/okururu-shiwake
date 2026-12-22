'use strict';
// #131 案A（2026-12-22 クロさん決定）：■の家電・カメラは買取¥2以上で ITコード（recore_daily）。evaluate を通して確かめる。
const assert = require('node:assert/strict');

global.window = { addEventListener() {} };
global.document = { addEventListener() {}, body: {} };
const yen = (v) => (v == null ? null : parseInt(v, 10));
window.OKURURU = {
  utils: {
    detector: { extractRowPrices: (row) => row.prices, isPreciousMetalRow: () => false },
    selectors: { parsePriceValue: yen }
  },
  // s1 の印は商品名の頭の ■ で付く
  shiwake: { rows: { getExistingMarkBar: (strong) => (strong.textContent.startsWith('■')
    ? { querySelector: (s) => (s === '.shiwake-s1-badge' ? { dataset: { kind: 'recore' } } : null) }
    : null) } }
};
require('../content/s3_itcode_mark');
const { evaluate } = window.OKURURU.features.s3_itCodeMark.__test;

const CAMERA = 'カメラ・光学機器 / コンパクトデジタルカメラ';
const KADEN = '一般家電 / キッチン家電（電気鍋・ポット等）';
function run(name, cat, buy, sell = 5000) {
  const row = { textContent: name + ' PD1234567890 - / ' + cat + ' 買取点数 1', prices: { buy, sell } };
  return evaluate(row, { textContent: name });
}

let n = 0;
function ok(label, actual, expected) { assert.equal(actual, expected, label); n++; console.log('PASS | ' + label); }

ok('■カメラ 買取3,600 → recore_daily', run('■デジカメ', CAMERA, 3600), 'recore_daily');
ok('■家電 買取3,600 → recore_daily', run('■電気鍋', KADEN, 3600), 'recore_daily');
ok('■カメラ 買取2 → recore_daily', run('■デジカメ', CAMERA, 2), 'recore_daily');
ok('■カメラ 販売不明でも → recore_daily', run('■デジカメ', CAMERA, 3600, null), 'recore_daily');
ok('■カメラ 買取1 → なし', run('■デジカメ', CAMERA, 1), null);
ok('■家電・カメラ以外は今のまま なし', run('■バッグ', 'ファッション雑貨 / バッグ', 3600), null);
ok('■日用雑貨×販売1,000 → recore_daily（今のまま）', run('■洗剤', '日用雑貨 / 洗剤', 100, 1000), 'recore_daily');
ok('印なしカメラ 買取3,600 → buy（今のまま）', run('デジカメ', CAMERA, 3600), 'buy');
ok('印なし家電 買取3,600 → buy（今のまま）', run('電気鍋', KADEN, 3600), 'buy');
ok('印なしカメラ 買取100・販売2,000 → misc50（今のまま）', run('デジカメ', CAMERA, 100, 2000), 'misc50');
console.log('recore_camera_20261222: ' + n + ' PASS');
