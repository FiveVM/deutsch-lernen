# v10 预生成德国德语音频

- 语音：Piper `de_DE-thorsten-high`（德国德语，22.05 kHz）；模型来源 [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high)（MIT），[Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) 训练语料 CC0。Piper 引擎 GPL-3.0-or-later，仅在构建时运行，不打包引擎或模型到网页。
- 1364 段 MP3，7,752,870 字节，覆盖 1293 张词卡（含不同释义的重复词条）、60 条例句、17 道听力题、7 项设置试听。训练模型下载时校验 SHA-256；每段音频经 WAV 非静音/时长校验、MP3 编码成功校验并以实际文件 SHA-256 命名。
- 网页直接播放同源 MP3，不依赖浏览器 TTS。使用 Service Worker 按内容哈希缓存，支持 Range 和离线播放，亦可在设置中手动下载全集。语速在浏览器中改变并保持音高。
- 新增自添词首先复用相同文本的内置音频；未收录的自添词可从词库详情添加不超过 3 MB 的本机音频，按登录账户隔离（本机总上限 24 MB；不进行云端同步、不会自动合并访客音频）。也可明确开启仅 de-DE 的设备语音备用，不用于内置词卡。个人自添词不会被发送到 GitHub 或外部 TTS。
- 原有学习记录、词库、题库与同步机制未修改；音频设置只存本机。
- 构建：`scripts/build_audio.py --voice /path/to/de_DE-thorsten-high.onnx`（Piper 1.3.0, imageio-ffmpeg 0.6.0），`python scripts/build_release_sw.py`。下一次新增课本词汇：用新的词库、题库重新生成音频和索引；更新当前版本数量断言和缓存版本。生成工作流只在 `audio-rebuild-v10` 暂存分支运行，未自动推送生产。
- 核验：GitHub Actions 生成成功、全部索引对应实际文件和大小；抽样 12 段实际 MP3 下载后校验哈希、解码；实际播放测试覆盖无德语系统语音的触摸浏览器、词卡、例句、听力、试听、缓存后断网。自动化不能替代人工逐项听辨，设备可能限制自动播放，手动按钮仍可使用。
- 本版测试：`node tests/speech-test.cjs`、`node tests/audio-integrity.cjs`（完整生成资产树）、`node tests/stage5-audit.cjs`、`node tests/core-sync.cjs`、`node --test tests/words-test.mjs`。
