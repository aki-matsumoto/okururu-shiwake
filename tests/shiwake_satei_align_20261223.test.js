'use strict';
// 2026-12-23：仕分けのデパコス判定を査定拡張の答えにそろえる（期待値は査定拡張の detect の答え）。
const assert = require('node:assert/strict');
global.window = {};
require('../data/shiwake_brands');
const { detectDepacos } = window.OKURURU.data.shiwakeBrands;
const cases = [
  ['エレガンス ラ プードル 8.8g', 'elegance'], ['BURBERRY 香水', 'burberry'], ['INOUI リップ', 'inoui'],
  ['コフレドール 口紅', null], ['資生堂 美容液 AA', null], ['カネボウ 化粧水 BB', null], ['ハクスリー HUXLEY クリーム', null],
  ['KATE リップ', null], ['SKATE クリーム', null], ['ヴィセ 口紅', null], ['キュレル クリーム', null], ['IHADA 化粧水', null],
  ['レプリカ 香水', null], ['マック リップ', 'mac'], ['トワニー 化粧水', null], ['資生堂 リバイタル', 'shiseido'],
  ['SK2 化粧水', 'skii'], ['D-PROGRAM 化粧水', null], ['バーバリー 香水', 'burberry'],
  // 2026-12-23：除外語の当て方と語
  ['資生堂 REVITAL クリーム', 'shiseido'], ['ESTEE LAUDER REVITALIZING', 'esteelauder'], ['CLINIQUE LEVITATE', 'clinique'],
  ['CHANEL SKATE', 'chanel'], ['KANEBO コフレドール', null], ['RMK 白鳳堂', null], ['SUQQU HAKUHODO', null], ['DIOR ハクスリー', null],
  ['PAUL＆JOE リップ', 'pauljoe'], ['ポール & ジョー リップ', 'pauljoe'], ['ポール ＆ ジョー リップ', 'pauljoe'], ['ポール ジョー リップ', 'pauljoe']
];
const diff = [];
for (const [name, want] of cases) {
  const got = detectDepacos(name)?.id ?? null;
  if (got !== want) diff.push({ name, want, got });
}
assert.deepEqual(diff, []);
console.log('shiwake_satei_align_20261223: ' + cases.length + ' PASS');
