# V13 复合词释义注释
- 筛查 V12 的 1,293 张已有词卡。259 张有明确的构词标注：189 名词、7 名词短语、46 可分动词、13 副词、3 形容词、1 数词。可分动词使用独立标题；固定或非字面词义有必要的提示。
- 只在翻开词卡或查看详情后展示；不会在德→中、中→德或混合背诵的未翻开状态提前展示释义。组成名词沿用 V12 冠词和复数显示方式，变音保留完整复数说明；连接成分、词干形态或连字符区分显示。
- 注释由明确的已收录词卡 ID 查找，生成脚本不做自动词长或字符串拆分。未录入的自添词、普通派生词和不透明历史词不自动猜测。未额外增加背诵词卡、音频或试题，也不修改任何已有记录。
- 词源/边界个别查对：Duden 的 [Schlittschuh](https://www.duden.de/rechtschreibung/Schlittschuh)，Frühneuhochdeutsches Wörterbuch 的 [Nachtisch](https://fwb-online.de/lemma/nachtisch.s.0m)，德语 Wiktionary 的 [Postleitzahl](https://de.wiktionary.org/wiki/Postleitzahl)、[Mitstudent](https://de.wiktionary.org/wiki/Mitstudent)。常见组成词词性/复数来自原词库和人工整理的补充基本词；并非全部逐条外部字典查验。
- 注释维护入口：`scripts/build-compounds.py`；运行后生成 `compound-data.js`。
- 测试：`node --test tests/compound-test.mjs tests/word-grammar-test.mjs tests/words-test.mjs`、`node tests/stage5-audit.cjs`、`node tests/core-sync.cjs`、`node tests/speech-test.cjs`。本地真实 Chromium 验证释义前隐藏、两种方向、三成分、连接字母、正常动词变位、移动端布局、音频、离线详情、旧版本升级与历史记录保留。
