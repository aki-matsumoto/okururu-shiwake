'use strict';
// 2026-12-21 クロさん決定（12:28「おすすめで」・12:48「いれよ」）の4点を、査定ハブの発注書
// docs/codex_orders/2026-12-21-shiwake-4fix.md の例と同じ入力で確かめる。
//   ① ◇〜／〜ビューティーアイテム は同一商品5個以上に数えない（本物の同一5個以上は卸のまま）
//   ② 香水の ITコードは 買取¥50以上・販売¥3,000以上 だけ（デパコスの香水は対象外のまま）
//   ③ デパコスブランドの香水は香水（デパコスの印を出さない）。同一5個以上は卸が先
//   ④ 英字始まりの読み（あ行〜わ行）→ 拡張には行の振り分けが無いので対象外（テストなし）
const assert = require('node:assert/strict');

global.window = { addEventListener() {} };
global.document = { addEventListener() {}, body: {} };
window.OKURURU = { utils: { storage: { isFeatureEnabled: async () => true } } };
require('../content/main');
require('../data/shiwake_brands');
require('../content/s2_brand_mark');
require('../content/s3_itcode_mark');
require('../content/s8_wga_mark');

const { productKeyFromName } = window.OKURURU.shiwake.__test;
const { detectDepacos } = window.OKURURU.data.shiwakeBrands;
const { isPerfumePath } = window.OKURURU.features.s2_brandMark.__test;
const { perfumeItcode } = window.OKURURU.features.s3_itCodeMark.__test;
const { decideKind } = window.OKURURU.features.s8_wgaMark.__test;

// main.js の集計と同じ：キーごとに数量を合算
function sameQtyMap(goods) {
  const m = {};
  for (const g of goods) { const k = productKeyFromName(g.name); if (k) m[k] = (m[k] || 0) + (g.qty > 0 ? g.qty : 1); }
  return m;
}
function sameQtyOf(m, name) { const k = productKeyFromName(name); return k ? (m[k] || 0) : 0; }

let n = 0;
function ok(name, actual, expected) { assert.deepEqual(actual, expected, name); n++; console.log('PASS | ' + name); }

// ── ① ──
const cosme = { buy: 100, sell: 1000, path: '化粧品 / スキンケア', gradeId: 3, sortedOrDepa: false };
{
  const goods = Array.from({ length: 6 }, () => ({ name: '◇ビューティーアイテム', qty: 1 }));
  const m = sameQtyMap(goods);
  ok('①◇ビューティーアイテム×6：鍵なし', productKeyFromName('◇ビューティーアイテム'), null);
  ok('①◇ビューティーアイテム×6：同一数0', sameQtyOf(m, '◇ビューティーアイテム'), 0);
  ok('①◇ビューティーアイテム×6：卸でない', decideKind({ ...cosme, sameQty: 0 }) === 'oroshi', false);
  ok('①◇CHANEL ビューティーアイテム：鍵なし', productKeyFromName('◇CHANEL ビューティーアイテム'), null);
  ok('①◇CHANEL ビューティーアイテム：デパコスの印（＝デパコスまとめ）', !!detectDepacos('◇CHANEL ビューティーアイテム'), true);
  ok('①前後の空白つき「　◇…」も鍵なし', productKeyFromName('　◇ ビューティーアイテム '), null);
}
{
  const name = 'コスメ詰め合わせ ビューティーアイテム';
  const m = sameQtyMap([{ name, qty: 6 }]);
  ok('①末尾ビューティーアイテム qty6：同一数0', sameQtyOf(m, name), 0);
  ok('①末尾ビューティーアイテム）も鍵なし', productKeyFromName('おまとめ（ビューティーアイテム）'), null);
}
{
  const name = 'shu uemura クレンジングオイル';
  const m = sameQtyMap([{ name, qty: 5 }]);
  ok('①本物の同一商品 qty5：同一数5', sameQtyOf(m, name), 5);
  ok('①本物の同一商品 qty5：卸', decideKind({ ...cosme, sameQty: sameQtyOf(m, name) }), 'oroshi');
  const m2 = sameQtyMap([{ name: '■同名', qty: 1 }, { name: '同名', qty: 1 }, { name: '★同名', qty: 3 }]);
  ok('①同名1+1+3（頭の記号違い）：同一数5', sameQtyOf(m2, '同名'), 5);
  ok('①同名1+1+3：卸', decideKind({ ...cosme, sameQty: sameQtyOf(m2, '同名') }), 'oroshi');
}

// ── ② ──（LUAFEE は DEPACOS39 に無い非デパコスの香水）
const pf = { cat: '香水', unsorted: true, depacosBrand: !!detectDepacos('LUAFEE オードパルファム') };
ok('②LUAFEE はデパコスでない', pf.depacosBrand, false);
ok('②香水 買取50・販売2,300 → ITコード無し', perfumeItcode({ ...pf, buy: 50, sell: 2300 }), null);
ok('②香水 買取50・販売3,000 → perfume50', perfumeItcode({ ...pf, buy: 50, sell: 3000 }), 'perfume50');
ok('②香水 買取49・販売3,000 → 無し', perfumeItcode({ ...pf, buy: 49, sell: 3000 }), null);
ok('②香水 販売不明 → 無し', perfumeItcode({ ...pf, buy: 50, sell: null }), null);
ok('②デパコスの香水 販売3,500 → 無し（今の動きのまま）', perfumeItcode({ ...pf, buy: 100, sell: 3500, depacosBrand: true }), null);

// ── ③ ──
const jill = 'JILL STUART オードトワレ';
ok('③JILL STUART はデパコス一覧にある', !!detectDepacos(jill), true);
ok('③香水の経路はデパコスの印を出さない', isPerfumePath('化粧品 / 香水'), true);
const pfRow = { buy: 100, path: '化粧品 / 香水', gradeId: 2, sortedOrDepa: false };
ok('③デパコス香水 販売2,800 → 香水', decideKind({ ...pfRow, sell: 2800, sameQty: 1 }), 'perfume');
ok('③デパコス香水 販売4,500 → 香水', decideKind({ ...pfRow, sell: 4500, sameQty: 1 }), 'perfume');
ok('③デパコス香水 同一5個 → 卸が先', decideKind({ ...pfRow, sell: 2800, sameQty: 5 }), 'oroshi');
ok('③デパコスの化粧品（香水でない）は今までどおりデパコス', isPerfumePath('化粧品 / スキンケア'), false);

console.log(`shiwake_4fix_20261221: ${n} PASS`);
