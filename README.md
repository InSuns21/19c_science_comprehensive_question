# 19世紀科学総合問題

高校数学・物理・化学から大学初年級への橋渡しをするオリジナル記述式総合問題シリーズ。実験データは教育用再構成と史実を区別する。

- `DESIGN.md`: 画面構成とUI文章・注釈の抑制規約
- `AGENTS.md`: 次の総合問題にも適用する作問・検証指針（これまでの指摘を体系化）
- `index.html`: 第1話 空気中に残された謎（A〜K）
- `episode-02.html`: 第2話 光の正体を知りたい（A〜Q・104小問、研究連鎖改訂版）
- `episode-03.html`: 第3話 地球を測りたい（A〜P・81小問、研究型改訂版）
- `episode-04.html`: 第4話 地図をもっと正確に描きたい（A〜P・87小問、研究型改訂版）
- `episode-05.html`: 第5話 F=maについて（A〜K・49小問）
- `episode-06.html`: 第6話 熱について ― エネルギー保存則・熱素説（A〜K・53小問）
- `episode-07.html`: 第7話 熱について ― 熱の移動方向（A〜L・58小問）
- `episode-08.html`: 第8話「分子は誰がみたか」 — A〜K、分子の寸法・個数・ブラウン運動・原子分子像
- `episode-09.html`: 第9話 恒星の色はなぜ違うのか ― ドップラー効果と蒸気機関車（A〜I・36小問）
- `episode-10.html`: 第10話 永久機関の夢と宴のあとで（A〜I・37小問）
- `episode-11.html`: 第11話 宇宙の時計で重力波を確かめる ― 連星パルサー（A〜J・41小問、150〜180分）
- `episode-12.html`: 第12話 曲がった境界を持つ土地と容器を測るには（A〜I・42小問、150〜180分）
- `episode-13.html`: 第13話 観測値から次の位置を予報できるか（A〜I・45小問、180〜210分）
- `episode-14.html`: 第14話 温度の測定から熱の伝わり方を推定する（A〜J・50小問、210〜240分）
- `episode-15.html`: 第15話 地球が回っていることを地上で証明せよ ― フーコーの振り子（A〜J・41小問、150〜180分）
- `episode-16.html`: 第16話 近似計算の答えを数学的に保証するには（A〜I・36小問、150〜180分）
- `episode-17.html`: 第17話 流域調査の観測記録を審査する（20・21世紀補講、A〜H・32小問、150〜180分）
- `episode-18.html`: 第18話 電気のエネルギーはどこにあるのか（本編A〜L・補講M・52小問、210〜240分）
- `PLAN.md`: 制作計画
- `series.html`: 全話一覧（静的生成）
- `scripts/sync-series.mjs`: 全話の共通ヘッダー・前後リンク・一覧を生成。新規話追加時に実行し、`--check` で検査
- `style.css`: pell-equation のBIZ UDPゴシックと配色を継承
- `scripts/check-physics.mjs`: 数値検算（`node scripts/check-physics.mjs`）
- `scripts/check-mathjax.mjs`: PlaywrightでMathJaxの実描画と数式件数を検証

検証: `npm install --no-save --package-lock=false --ignore-scripts mathjax@3.2.2 playwright@1.56.1`、`npx playwright install chromium`、`node scripts/check-mathjax.mjs`。GitHub Actionsでも実行する。


## 制作計画・進捗

[計画の入口](PLAN.md) / [実行ルール](plan/README.md) / [タスク台帳](plan/tasks.json)。`node scripts/check-plans.mjs` で登録件数・進捗・着手候補を確認できます。
