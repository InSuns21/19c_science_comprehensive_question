# 19世紀科学総合問題

高校数学・物理・化学から大学初年級への橋渡しをするオリジナル記述式総合問題11題（A〜K）。実験データは教育用再構成と史実を区別する。

- `Agent.md`: 次の総合問題にも適用する作問・検証指針（これまでの指摘を体系化）
- `AGENTS.md`: 開発エージェント向けの指針への入口
- `index.html`: 問題・解答・解説・参考文献
- `style.css`: pell-equation のBIZ UDPゴシックと配色を継承
- `scripts/check-physics.mjs`: 数値検算（`node scripts/check-physics.mjs`）
- `scripts/check-mathjax.mjs`: PlaywrightでMathJaxの実描画と数式件数を検証

検証: `npm install --no-save --package-lock=false --ignore-scripts mathjax@3.2.2 playwright@1.56.1`、`npx playwright install chromium`、`node scripts/check-mathjax.mjs`。GitHub Actionsでも実行する。
