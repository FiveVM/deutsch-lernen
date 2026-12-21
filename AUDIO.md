# v10 预生成德国德语音频

- 语音：Piper `de_DE-thorsten-high`（德国德语，22.05 kHz）；模型来源 [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high)（MIT），[Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) 训练语料 CC0。Piper 引擎 GPL-3.0-or-later，仅在构建时运行，不打包引擎或模型到网页。
- 1364 段 MP3，7,752,870 字节，覆盖 1293 张词卡（含不同释义的重复词条）、60 条例句、17 道听力题、7 项设置试听。训练模型下载时校验 SHA-256；每段音频经 WAV 非静音/时长校验、MP3 编码成功校验并以实际文件 SHA-256 命名。
- 网页直接播放同源 MP3，不依赖浏览器 TTS。使用 Service Worker 按内容哈希缓存，支持 Range 和离线播放，亦可在设置中手动下载全集。语速在浏览器中改变并保持音高。
- 新增自添词首先复用相同文本的内置音频；未收录的自添词可从词库详情添加不超过 3 MB 的本机音频，按登录账户隔离（本机总上限 24 MB；不进行云端同步、不会自动合并访客音频）。也可明确开启仅 de-DE 的设备语音备用，不用于内置词卡。个人自添词不会被发送到 GitHub 或外部 TTS。
- 原有学习记录、词库、题库与同步机制未修改；音频设置只存本机。
- 构建：`scripts/build_audio.py --voice /path/to/de_DE-thorsten-high.onnx`（Piper 1.3.0, imageio-ffmpeg 0.6.0），`python scripts/build_release_sw.py`。下一次新增课本词汇：用新的词库、题库重新生成音频和索引；更新当前版本数量断言和缓存版本。生成工作流只在 `audio-rebuild-v10` 暂存分支运行，未自动推送生产。
- 核验：GitHub Actions 生成成功、全部索引对应实际文件和大小；抽样 12 段实际 MP3 下载后校验哈希、解码；实际播放测试覆盖无德语系统语音的触摸浏览器、词卡、例句、听力、试听、缓存后断网。自动化不能替代人工逐项听辨，设备可能限制自动播放，手动按钮仍可使用。
- 本版测试：`node tests/speech-test.cjs`、`node tests/audio-integrity.cjs`（完整生成资产树）、`node tests/stage5-audit.cjs`、`node tests/core-sync.cjs`、`node --test tests/words-test.mjs`。


## V11 更新入口与缓存修复

- 旧版 V9/V10 的 Service Worker 会将带查询参数的首页导航映射到旧缓存，因此只加 `?v=11` 并不可靠。V11 提供独立入口 `start-v11.html?v=11#words`，与原站同源，保留现有 localStorage/IndexedDB、登录和同步记录。
- 首页导航优先检查网络，只有哈希匹配完整当前版本才使用网络页面；否则继续使用已校验完整的缓存，同时检查新版本。V11 及后续版本使用版本握手。新缓存激活时提示用户在完成当前题目后刷新；发音设置/课程页可手动检查更新。旧入口可能需要联网打开一次新版救援入口。
- 原版 1364 段 MP3 和所有题库、单词、学习数据库不变。发音设置新增直接打开选中音频的链接，便于独立播放排查。
- 后续发布需要统一升级页面和资源版本、Service Worker 缓存版本及 release.js 的 RELEASE，重新生成 sw.js 和新版本独立入口；旧的独立入口仍由较新的 Worker 导向已验证的当前首页，不应拦截将来的入口。
- 用实际 V9/V10 旧缓存、触屏浏览器、空系统语音列表验证：旧首页被缓存（即使更换查询参数），新路径可直接访问；试听真实 die MP3；答题、背词自评记录保留；新版 Worker 激活后首页为 V11；断网重开及缓存音频播放成功。测试不是在使用者本人设备上执行的，仍需真机点击试听验收。
