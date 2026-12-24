<!-- codex-poll
repo: okururu-shiwake
codex_branch: codex/no140-hihaku-shiwake-1224
by: coo
-->
# Codex 発注書：HIHAKU をデパコスの HAKU と間違えない（仕分け拡張）

## ■最初に確認
- 起点は最新の `origin/main`（作業前に取り込み済みの状態で始める。VPS では fetch しない）。`git rev-parse HEAD` を PR 本文の冒頭に書く。発注時点の main は 4c1f0e8（0.8.15）。
- 版は「作業開始時の main の manifest +0.0.1」（発注時点なら 0.8.16）。manifest と CHANGELOG をその版にする。`release/latest.json` は自動で作られるので手で変えない。
- AGENTS.md・CLAUDE.md・docs/HANDOVER.md があれば先に読む。HANDOVER.md は書き換えない。
- git の fetch・commit・push・ブランチ作成・PR 作成はしない。作業ツリーに変更を残して終わる。npm install しない。
- 全体を20分以内。質問で止まらない。分からないことは「未確認」と書く。
- この発注書は `docs/codex_orders/2026-12-24-no140-hihaku-shiwake.md`（ブランチ `claude/codex-order-no140-hihaku-shiwake-1224`）。PR 本文の冒頭に書く。

## 1. 背景（査定ハブの掲示板 No.140）
「HIHAKU 全身美白美容液 ボディローション」（未開封・買取1円／販売1円）が、英字の途中一致（HI**HAKU**）でデパコスの HAKU と判定され、「デパコスまとめ」に出た。HIHAKU は HAKU とは別の商品で、正しくはデパコスではない（買取1円なので一次仕分けで済み）。
今回は **HIHAKU を「デパコスから外す語」に1語足すだけ**。英字全体の当て方は変えない（正規品の SISLEYA が外れるおそれがあるため）。

## 2. 直す所（行は発注時点）
1. `data/shiwake_brands.js` の `EXCLUDE_DEPACOS`（121行付近）：`'HUXLEY', 'HAKUBINO'` の後ろに `, 'HIHAKU'` を足す。
2. `tests/brand_detect.test.js`：HakuBino の行の近くに足す。`chk('HIHAKU 全身美白美容液 ボディローション', false, false);` と `chk('HAKU メラノフォーカス', true, false);`（後ろが既にあれば足さない）。

## やらないこと
- ほかのブランド・語・当て方・金額・グレードの変更。KIHAKU・RUHAKU・「MASK 2」なども同じ取り違えがあるが、今回は直さない。
- 設定（仕分け設定）のスイッチ・版・DB・本番の操作。空の catch の追加。既存テストの期待値を緩めること。

## テスト
GitHub の自動テストは予算の上限で止まっている可能性がある。**下を必ず手元で流し、コマンドと結果（件数・失敗名）を PR 本文に貼る。** 流せなかったものは「未実行」と書き、通ったと書かない。
- `node scripts/run-tests.js`（発注時点の main は全部通る）

## PR 本文に書くこと
変えたファイルと行・テストの実行結果・未確認。「本番作業」：マージ後、クロさんの PC の自動配布で現場へ。
