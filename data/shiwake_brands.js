/**
 * data/shiwake_brands.js
 *
 * 仕分け支援拡張 ブランドマスタ
 *
 *  - DEPACOS39: マッチバンク_デパコス定義_査定基準_v1.2 の H列「Recoreまとめ出品」=〇 の 39 ブランド
 *               → デパコスマーク（🏬 デパコス）対象
 *  - MERCARI_BAN13: メルカリ出品禁止ブランド（固定13・カテゴリ問わず）
 *               → メルカリ禁止マーク（🚫 メルカリ禁止）対象
 *  - 被るブランド（シャネル/ディオール/クレドポー/エルメスB/プラダB/グッチB）は両マークが付く
 *
 *  出典: 2026-06-15 クロさん確定。検出は商品名（strong）テキストの部分一致（大文字化して比較）。
 */
(function () {
  'use strict';
  if (!window.OKURURU) window.OKURURU = {};
  if (!window.OKURURU.data) window.OKURURU.data = {};

  // H列〇 = デパコスまとめ出品対象（39）。patterns は商品名に出やすい英字/カナ表記。
  const DEPACOS39 = [
    // --- Tier 1 ---
    { id: 'chanel', tier: 1,       label: 'CHANEL（シャネル）',           patterns: ['CHANEL', 'シャネル'] },
    { id: 'dior', tier: 1,         label: 'Dior（ディオール）',            patterns: ['CHRISTIAN DIOR', ' DIOR', 'DIOR ', 'ディオール'] },
    { id: 'skii', tier: 1,         label: 'SK-II',                         patterns: ['SK-II', 'SKII', 'SK 2', 'SK2', 'エスケーツー'] },
    { id: 'cpb', tier: 1,          label: 'Clé de Peau Beauté（クレ・ド・ポー）', patterns: ['CLÉ DE PEAU', 'CLE DE PEAU', 'クレ・ド・ポー', 'クレドポー'] },
    { id: 'tomford', tier: 1,      label: 'TOM FORD BEAUTY（トムフォード）', patterns: ['TOM FORD', 'トム フォード', 'トムフォード'] },
    { id: 'hermesbeauty', tier: 1, label: 'HERMÈS BEAUTY（エルメス）',     patterns: ['HERMÈS', 'HERMES', 'エルメス'] },
    { id: 'guerlain', tier: 1,     label: 'GUERLAIN（ゲラン）',            patterns: ['GUERLAIN', 'ゲラン'] },
    { id: 'ysl', tier: 1,          label: 'YVES SAINT LAURENT（イヴ・サンローラン）', patterns: ['YVES SAINT LAURENT', 'YSL ', ' YSL', 'イヴ・サンローラン', 'イヴサンローラン', 'サンローラン'] },
    { id: 'givenchy', tier: 1,     label: 'GIVENCHY（ジバンシイ）',        patterns: ['GIVENCHY', 'ジバンシイ', 'ジバンシィ', 'ジバンシー'] },
    { id: 'bvlgari', tier: 1,      label: 'BVLGARI（ブルガリ）',           patterns: ['BVLGARI', 'BULGARI', 'ブルガリ'] },
    { id: 'lamer',        tier: 1, label: 'LA MER（ドゥ・ラ・メール）',     patterns: ['LA MER', 'ドゥ・ラ・メール', 'ドゥラメール', 'ラ・メール', 'ラメール'] },
    { id: 'helena',       tier: 1, label: 'HELENA RUBINSTEIN（ヘレナ ルビンスタイン）', patterns: ['HELENA RUBINSTEIN', 'ヘレナ ルビンスタイン', 'ヘレナルビンスタイン', 'ヘレナ・ルビンスタイン'] },
    { id: 'sisley',       tier: 1, label: 'SISLEY（シスレー）',            patterns: ['SISLEY', 'シスレー'] },
    { id: 'laprairie',    tier: 1, label: 'LA PRAIRIE（ラ・プレリー）',    patterns: ['LA PRAIRIE', 'ラ・プレリー', 'ラプレリー'] },
    { id: 'armanibeauty', tier: 1, label: 'GIORGIO ARMANI BEAUTY（アルマーニ ビューティ）', patterns: ['GIORGIO ARMANI', 'ARMANI BEAUTY', 'アルマーニ ビューティ', 'ジョルジオ アルマーニ', 'アルマーニ'] },
    // --- Tier 2 ---
    { id: 'esteelauder',  label: 'ESTÉE LAUDER（エスティ ローダー）', patterns: ['ESTÉE LAUDER', 'ESTEE LAUDER', 'エスティ ローダー', 'エスティローダー'] },
    { id: 'lancome',      label: 'LANCÔME（ランコム）',           patterns: ['LANCÔME', 'LANCOME', 'ランコム'] },
    { id: 'decorte',      label: 'COSME DECORTÉ（コスメデコルテ）', patterns: ['COSME DECORTÉ', 'COSME DECORTE', 'DECORTÉ', 'DECORTE', 'コスメデコルテ', 'デコルテ'] },
    { id: 'shiseido',     label: 'SHISEIDO（資生堂）',            patterns: ['SHISEIDO', '資生堂'] },
    { id: 'albion',       label: 'ALBION（アルビオン）',          patterns: ['ALBION', 'アルビオン'] },
    { id: 'pola',         label: 'POLA（ポーラ）',                patterns: [' POLA', 'POLA ', 'ポーラ'] },
    { id: 'suqqu',        label: 'SUQQU（スック）',               patterns: ['SUQQU', 'スック'] },
    { id: 'kanebo',       label: 'KANEBO（カネボウ）',            patterns: ['KANEBO'] },
    { id: 'addiction',    label: 'ADDICTION（アディクション）',   patterns: ['ADDICTION', 'アディクション'] },
    { id: 'lunasol',      label: 'LUNASOL（ルナソル）',           patterns: ['LUNASOL', 'ルナソル'] },
    { id: 'rmk',          label: 'RMK（アールエムケー）',         patterns: [' RMK', 'RMK ', 'アールエムケー'] },
    { id: 'ayura',        label: 'AYURA（アユーラ）',             patterns: ['AYURA', 'アユーラ'] },
    { id: 'mac',          label: 'M·A·C（マック）',               patterns: ['M·A·C', 'M.A.C', ' MAC ', 'MAC ', 'マック '] },
    { id: 'bobbibrown',   label: 'BOBBI BROWN（ボビイ ブラウン）', patterns: ['BOBBI BROWN', 'ボビイ ブラウン', 'ボビイブラウン', 'ボビーブラウン'] },
    { id: 'nars',         label: 'NARS（ナーズ）',                patterns: [' NARS', 'NARS ', 'ナーズ'] },
    { id: 'shuuemura',    label: 'shu uemura（シュウ ウエムラ）', patterns: ['SHU UEMURA', 'シュウ ウエムラ', 'シュウウエムラ'] },
    { id: 'pradabeauty',  label: 'Prada Beauty（プラダ ビューティ）', patterns: ['PRADA BEAUTY', 'プラダ ビューティ', 'プラダビューティ'] },
    { id: 'guccibeauty',  label: 'GUCCI BEAUTY（グッチ ビューティ）', patterns: ['GUCCI BEAUTY', 'グッチ ビューティ', 'グッチビューティ'] },
    { id: 'jomalone',     label: 'JO MALONE LONDON（ジョー マローン）', patterns: ['JO MALONE', 'ジョー マローン', 'ジョーマローン'] },
    { id: 'maquillage',   label: 'MAQUILLAGE（マキアージュ）',     patterns: ['MAQUILLAGE', 'マキアージュ'] },
    { id: 'sensai',       label: 'SENSAI（センサイ）',            patterns: ['SENSAI', 'センサイ'] },
    { id: 'dolcebeauty',  label: 'DOLCE & GABBANA Beauty（ドルチェ＆ガッバーナ）', patterns: ['DOLCE & GABBANA', 'DOLCE&GABBANA', 'D&G BEAUTY', 'ドルチェ＆ガッバーナ', 'ドルチェ&ガッバーナ', 'ドルガバ'] },
    { id: 'sulwhasoo',    label: 'SULWHASOO（雪花秀／ソルファス）', patterns: ['SULWHASOO', '雪花秀', 'ソルファス'] },
    { id: 'amorepacific', label: 'AMOREPACIFIC（アモーレパシフィック）', patterns: ['AMOREPACIFIC', 'アモーレパシフィック', 'アモーレ パシフィック'] },
    { id: 'laneige',      label: 'LANEIGE（ラネージュ）',         patterns: ['LANEIGE', 'ラネージュ'] },
    { id: 'valentino',    label: 'VALENTINO BEAUTY（ヴァレンティノ ビューティ）', patterns: ['VALENTINO BEAUTY', 'VALENTINO', 'ヴァレンティノ'] },
    { id: 'benefit',      label: 'BENEFIT（ベネフィット）',       patterns: ['BENEFIT COSMETICS', /(?<![A-Z0-9\-])BENEFIT(?![A-Z0-9])/, /(?<![ァ-ヶー])ベネフィット/] }, // v0.8.9: 「マルチベネフィット」等を拾わないよう境界付き（査定拡張 #275 と同じ）
    { id: 'clinique',     label: 'CLINIQUE（クリニーク）',        patterns: ['CLINIQUE', 'クリニーク'] },
    { id: 'charlottet',   label: 'CHARLOTTE TILBURY（シャーロット ティルブリー）', patterns: ['CHARLOTTE TILBURY', 'シャーロット ティルブリー', 'シャーロットティルブリー'] },
    { id: 'lauramercier', label: 'LAURA MERCIER（ローラ メルシエ）', patterns: ['LAURA MERCIER', 'ローラ メルシエ', 'ローラメルシエ'] },
    { id: 'ipsa',         label: 'IPSA（イプサ）',                patterns: ['IPSA', 'イプサ'] },
    { id: 'lv',           label: 'LOUIS VUITTON（ルイ・ヴィトン）', patterns: ['LOUIS VUITTON', 'ルイヴィトン', 'ルイ・ヴィトン', 'ルイ ヴィトン', 'ルイビトン', 'ヴィトン'] }, // v0.8.10: 査定ハブ No.97 と同じ。バッグ等は s2 のカテゴリ判定で印が出ない
    { id: 'coach',        label: 'COACH（コーチ）',               patterns: [/(?<![\p{Script=Latin}\p{Nd}])COACH(?![\p{Script=Latin}\p{Nd}])/u, /(?<![\p{Script=Katakana}ー])コーチ(?![\p{Script=Katakana}ー])/u] }, // v0.8.10: 査定拡張 #276（No.226）と同じ
    // --- Tier 3 ---
    { id: 'jillstuart',   label: 'JILL STUART（ジル スチュアート）', patterns: ['JILL STUART', 'ジル スチュアート', 'ジルスチュアート'] },
    { id: 'pauljoe',      label: 'PAUL & JOE BEAUTÉ（ポール&ジョー）', patterns: ['PAUL & JOE', 'PAUL&JOE', 'PAUL＆JOE', 'ポール & ジョー', 'ポール&ジョー', 'ポール＆ジョー', 'ポール ＆ ジョー', 'ポール ジョー', 'ポールアンドジョー'] },
    { id: 'loccitane',    label: "L'OCCITANE（ロクシタン）",       patterns: ["L'OCCITANE", 'LOCCITANE', 'ロクシタン'] },
    { id: 'aesop',        label: 'AESOP（イソップ）',             patterns: ['AESOP', 'イソップ'] },
    { id: 'kiehls',       label: "KIEHL'S（キールズ）",            patterns: ["KIEHL'S", 'KIEHLS', 'キールズ'] },
    { id: 'clarins',      label: 'CLARINS（クラランス）',         patterns: ['CLARINS', 'クラランス'] },
    // --- 対象外区分だが まとめ出品〇 ---
    { id: 'bodyshop',     label: 'THE BODY SHOP（ザ・ボディショップ）', patterns: ['THE BODY SHOP', 'BODY SHOP', 'ボディショップ', 'ザボディショップ'] },
    { id: 'elixir',       label: 'エリクシール 等（資生堂DS）',    patterns: ['ELIXIR', 'エリクシール'] }, // マキアージュは独立エントリ化
    { id: 'haku',         label: 'HAKU（ハク）',                  patterns: ['HAKU'], anti: ['HAKUHODO', '白鳳堂', 'BIHAKU', 'HAKUBINO'] }, // v0.8.7: HakuBino(別ブランド)を除外。v0.6.5: H欄〇で追加。'ハク'(katakana)はハクスリー等と誤一致するため不採用、HAKUHODO/白鳳堂/BIHAKU(美白ローマ字)はantiで除外
    // --- 別カテゴリだが まとめ出品〇 ---
    { id: 'lelabo',       label: 'LE LABO（ル ラボ）',            patterns: ['LE LABO', 'ル ラボ', 'ルラボ'] },
    { id: 'margiela',     label: 'Maison Margiela REPLICA（マルジェラ レプリカ）', patterns: ['MAISON MARGIELA', 'MARGIELA', 'マルジェラ'] },
    { id: 'diptyque',     label: 'DIPTYQUE（ディプティック）',    patterns: ['DIPTYQUE', 'ディプティック'] },
    // 2026-12-23 クロさん決定：査定拡張（depacos_tier_brands.js）と同じ境界・除外語でそろえる。
    { id: 'elegance',     label: 'Elégance（エレガンス）',         patterns: [
      /(?<![\p{Script=Latin}\p{Nd}])EL[EÉ]GANCE(?![\p{Script=Latin}\p{Nd}])/u,
      /(?<![\p{Script=Katakana}ー])エレガンス(?![\p{Script=Katakana}ー\p{Script=Hiragana}])/u
    ], anti: ['香水', 'オードトワレ', 'オードパルファ', 'オーデコロン', 'パルファム', 'EDT', 'EDP', 'フレグランス'] },
    { id: 'burberry',     label: 'BURBERRY（バーバリー）',         patterns: ['BURBERRY', 'バーバリー'] },
    { id: 'inoui',        label: 'INOUI（インウイ）',              patterns: [/(?<![A-Z0-9])INOUI(?![A-Z0-9])/, /(?<![ァ-ヶー])インウイ/] }
  ];

  // メルカリ出品禁止（カテゴリ問わず）
  //  v0.8.0 (2026-09-14 現場FB #7)：デパコス／高級ブランドとの重複や誤検知を避けるため
  //   エルメス／グッチ／シャネル／プラダ／ディオール／クレ・ド・ポー／エレガンス を除外。
  //   これらは「デパコス（化粧品カテゴリ）」または「そもそもメルカリ禁止判定不要」のブランド。
  //   残り6ブランド（アルマーニ／ヴァンクリーフ／コーチ／ノースフェイス／ナイキ／ルイヴィトン）を維持。
  //   ※アルマーニは ARMANI BEAUTY（デパコス）と重複し得るが、デパコス表示時は #6 で禁止タグを抑制する。
  const MERCARI_BAN13 = [
    { id: 'armani',    label: 'ARMANI（アルマーニ）',            patterns: ['ARMANI', 'アルマーニ'] },
    { id: 'vancleef',  label: 'Van Cleef & Arpels（ヴァンクリーフ&アーペル）', patterns: ['VAN CLEEF', 'ヴァン クリーフ', 'ヴァンクリーフ', 'ヴァンクリ'] },
    { id: 'coach',     label: 'COACH（コーチ）',                 patterns: ['COACH', 'コーチ'] },
    { id: 'northface', label: 'THE NORTH FACE（ザ・ノース・フェイス）', patterns: ['NORTH FACE', 'ノースフェイス', 'ノース フェイス'] },
    { id: 'nike',      label: 'NIKE（ナイキ）',                  patterns: ['NIKE', 'ナイキ'] },
    { id: 'lv',        label: 'LOUIS VUITTON（ルイ・ヴィトン）',  patterns: ['LOUIS VUITTON', 'ルイヴィトン', 'ルイ・ヴィトン', 'ヴィトン'] }
  ];

  // v0.7.0: H欄〇でないのに広い親会社名パターン（資生堂/カネボウ）で誤ってデパコス判定される
  //   量販/ドラッグストアブランドを除外（クロさん 2026-06-17：同ブランド内でも量販店のものは省く）。
  //   ※査定拡張(okuruuru-mistake-prevention)の EXCLUDE_PATTERNS と同一分類で統一。
  const EXCLUDE_DEPACOS = [
    'ウーノ', 'アクアレーベル', 'AQUALABEL',
    'Dプログラム', 'D プログラム', 'dプログラム', 'd プログラム', 'D PROGRAM', 'D-PROGRAM',
    '専科', 'マシェリ', 'フィーノ', 'イハダ', 'IHADA',
    'インテグレート', 'INTEGRATE', 'マジョリカ', 'MAJOLICA', 'プリオール', 'ドゥーエ', 'ツバキ', 'TSUBAKI', 'アネッサ', 'ANESSA',
    'ケイト', 'KATE', 'ヴィセ', 'VISEE', 'セザンヌ', 'CEZANNE', 'キュレル', 'CUREL',
    'メディア', 'フリープラス', 'FREEPLUS', 'スイサイ', 'SUISAI', 'アリィー', 'ALLIE', 'エビータ', 'EVITA',
    'コフレドール', "COFFRET D'OR", 'COFFRET DOR', 'コフレ ドール',
    'HAKUHODO', '白鳳堂', 'ハクスリー', 'HUXLEY', 'HAKUBINO', 'HIHAKU'
  ];
  // 2026-12-23：査定拡張と同じく、英数字だけの語は語の区切りで当てる（REVITAL の中の EVITA、SKATE の中の KATE を拾わない）。
  const EXCLUDE_MATCHERS = EXCLUDE_DEPACOS.map((pattern) => {
    const word = pattern.toUpperCase();
    if (!/^[ -~]+$/.test(word)) return (name) => name.includes(word);
    const re = new RegExp('(?<![A-Z0-9])' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Z0-9])');
    return (name) => re.test(name);
  });
  function isExcludedFromDepacos(name) {
    if (!name) return false;
    const u = String(name).toUpperCase();
    return EXCLUDE_MATCHERS.some((matches) => matches(u));
  }

  // 2026-12-23：資生堂・カネボウの名前は、査定拡張と同じホワイトリストの語があるときだけデパコス。
  const SHISEIDO_WHITELIST = [
    'クレ・ド・ポー', 'クレドポー', 'CLÉ DE PEAU', 'CLE DE PEAU', 'CPB', 'SK-II', 'SKII', 'SK2', 'エスケーツー',
    'マキアージュ', 'MAQUILLAGE', 'エリクシール', 'ELIXIR', 'HAKU', 'ハク', 'イプサ', 'IPSA', 'NARS', 'ナーズ',
    'ローラメルシエ', 'ローラ メルシエ', 'LAURA MERCIER', 'ベネフィーク', 'BENEFIQUE', 'ばら園', 'ザ・ギンザ', 'THE GINZA',
    'アルティミューン', 'ULTIMUNE', 'バイタルパーフェクション', 'VITAL PERFECTION',
    'バイオパフォーマンス', 'BIO-PERFORMANCE', 'BIOPERFORMANCE', 'フューチャーソリューション', 'FUTURE SOLUTION', 'リバイタル', 'REVITAL'
  ];
  const KANEBO_WHITELIST = [
    'KANEBO', 'スック', 'SUQQU', 'ルナソル', 'LUNASOL', 'RMK', 'アールエムケー',
    'センサイ', 'SENSAI', 'インプレス', 'IMPRESS', 'トワニー', 'TWANY', 'リサージ', 'LISSAGE', 'DEW', 'エスト'
  ];
  const KANEBO_MAKER_LABEL_RE = /(?:\bKANEBO|ＫＡＮＥＢＯ)\s*(?:[（(]\s*カネボウ(?:化粧品)?\s*[）)]|カネボウ化粧品|COSMETICS\b)/gi;
  const kaneboName = (name) => String(name).replace(KANEBO_MAKER_LABEL_RE, ' ').toUpperCase();
  function isMakerBlocked(name) {
    if (!name) return false;
    const u = String(name).toUpperCase();
    if (/資生堂|SHISEIDO/i.test(name) &&
        !SHISEIDO_WHITELIST.some((w) => u.indexOf(w.toUpperCase()) !== -1) &&
        !/(?<![A-Z0-9])INOUI(?![A-Z0-9])|(?<![ァ-ヶー])インウイ/.test(u)) return true;
    return /カネボウ|KANEBO|ＫＡＮＥＢＯ/i.test(name) &&
      !KANEBO_WHITELIST.some((w) => kaneboName(name).indexOf(w.toUpperCase()) !== -1);
  }

  function matchBrand(productName, list) {
    if (!productName || typeof productName !== 'string') return null;
    const upper = productName.toUpperCase();
    for (const b of list) {
      let hit = false;
      for (const p of b.patterns) { if (p instanceof RegExp ? p.test(upper) : upper.indexOf(p.toUpperCase()) !== -1) { hit = true; break; } }
      if (!hit) continue;
      if (b.anti && b.anti.some((a) => upper.indexOf(a.toUpperCase()) !== -1)) continue; // 除外語が含まれればこのブランドは不一致
      return b;
    }
    return null;
  }

  window.OKURURU.data.shiwakeBrands = {
    DEPACOS39,
    MERCARI_BAN13,
    detectDepacos: (name) => (isExcludedFromDepacos(name) || isMakerBlocked(name)) ? null : matchBrand(kaneboName(name || ''), DEPACOS39),
    detectMercariBan: (name) => matchBrand(name, MERCARI_BAN13),
    counts: { depacos: DEPACOS39.length, ban: MERCARI_BAN13.length }
  };
})();
