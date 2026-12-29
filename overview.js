/* Knowledge IDs for current lessons, original topic labels for the archive. */
(function(){
'use strict';
const rules={
  "K-V-P-01": ["du 对一个熟人，ihr 对多个熟人。", "Sie 是单复数通用的敬称，动词用第三人称复数形式。", "敬称 Sie、Ihnen、Ihr- 大写。"],
  "K-V-P-02": ["heißen + 姓名", "aus + 来源地 + kommen", "sein + 身份或职业，单纯说明职业时通常用零冠词。"],
  "K-V-P-03": ["21–99 的非整十数按「个位 + und + 十位」连写，个位 1 用 ein。", "特殊形式 · sechzehn、siebzehn、dreißig、sechzig、siebzig", "电话号码可逐位读，0 读 null。"],
  "K-V-P-04": ["wo + wohnen 问住址，woher + kommen 问来源。", "wie alt + sein 问年龄，年龄用数字 + Jahre alt。", "was … von Beruf 问职业，haben 表拥有。"],
  "K-L01-G1-01": ["单数 · ich / du / er, sie, es", "复数 · wir / ihr / sie　敬称 · Sie", "指代物品时，单数代词通常与名词的语法性别一致。"],
  "K-L01-G2-01": ["ich → -e　du → -st　er / sie / es → -t", "wir → -en　ihr → -t　sie / Sie → -en"],
  "K-L01-G2-04": ["顺序 · ich / du / er, sie, es / wir / ihr / sie, Sie", "sein → bin / bist / ist / sind / seid / sind", "haben → habe / hast / hat / haben / habt / haben", "heißen → heiße / heißt / heißt / heißen / heißt / heißen", "kommen → komme / kommst / kommt / kommen / kommt / kommen"],
  "K-L01-G2-02": ["词干末尾为 -t、-d 或部分辅音组合（-chn、-ffn、-tm）时，词尾前补 e。", "du → -est　er / sie / es → -et　ihr → -et"],
  "K-L01-G2-03": ["词干以 -s、-ß、-z、-x 结尾，du 只加 -t。", "heißen → heißt　tanzen → tanzt　übersetzen → übersetzt"],
  "K-L01-G3-01": ["du 形式通常取命令式词干，可加 -e。规则词干末尾为 -d / -t 时通常保留 -e。", "ihr 形式用现在时第二人称复数。两种形式通常省去主语。", "sein → sei / seid"],
  "K-L01-G3-02": ["敬称命令式 · 动词 + Sie", "共同提议 · 动词 + wir", "动词通常与不定式同形。sein 用 seien，bitte 可缓和语气。"],
  "K-L01-G4-01": ["顺序 · 阳性 / 阴性 / 中性 / 复数", "第一格定冠词 · der / die / das / die", "第一格不定冠词 · ein / eine / ein / —"],
  "K-L01-G4-02": ["复数定冠词第一格为 die。", "复数可加 -e、-er、-n、-en、-s 或不加词尾，部分词同时发生变音。"],
  "K-L01-W1-01": ["名词、专有名词和句首字母大写。", "德语特殊字母 · ä / ö / ü / ß", "定冠词的形式随名词的性、数、格变化。"],
  "K-L02-G1-01": ["部分强变化动词只在 du 和 er / sie / es 中发生 e → i。", "nehmen → nimmst / nimmt", "sprechen → sprichst / spricht", "essen → isst / isst"],
  "K-L02-G1-02": ["部分强变化动词在 du 和 er / sie / es 中发生 e → ie。", "lesen → liest / liest", "sehen → siehst / sieht", "empfehlen → empfiehlst / empfiehlt"],
  "K-L02-G1-03": ["du 命令式保留 e → i / ie 的换音，通常不加 -e。", "nehmen → nimm　sprechen → sprich　lesen → lies", "ihr 用复数变位，Sie 用敬称命令式。"],
  "K-L02-G2-01": ["阳 / 阴 / 中 / 复 · der / die / das / die", "不定冠词 · ein / eine / ein / —", "物主词根 · mein-, dein-, sein-, ihr-, unser-, euer-, Ihr-", "物主词及 kein- 的第一格词尾 · — / -e / — / -e"],
  "K-L02-G2-02": ["wer 问人，was 问事物。", "主语 S 用第一格，wer 作主语时动词通常用第三人称单数。"],
  "K-L02-G3-01": ["阳 / 阴 / 中 / 复 · den / die / das / die", "不定冠词 · einen / eine / ein / —", "与第一格相比，第四格冠词只有阳性单数改变。"],
  "K-L02-G3-03": ["第四格宾语 · wen 问人，was 问事物。"],
  "K-L02-G3-02": ["阳 / 阴 / 中 / 复 · -en / -e / — / -e", "meinen / meine / mein / meine", "keinen / keine / kein / keine"],
  "K-L02-G4-01": ["lernen/lesen/haben/suchen/finden/fragen/besuchen 等在相关用法支配 A", "S 和 A 由动词及句意确定。"],
  "K-L02-W1-01": ["denn 在问句中可缓和语气或表示好奇。", "doch 可反驳否定、加强请求或催促。", "Ach so 表恍然大悟，Aha 表领会，Na ja 表保留态度。"],
  "K-L03-G1-01": ["部分强变化动词在 du 和 er / sie / es 中变音。", "fahren → fährst / fährt　schlafen → schläfst / schläft", "laufen → läufst / läuft　anfangen → fängst an / fängt an"],
  "K-L03-G2-01": ["人名、多数城市名和中性国名通常用零冠词。", "表职业或身份、泛指不可数物质或复数事物时常用零冠词。"],
  "K-L03-G3-01": ["wohin 问去向。", "nach + 无冠词地名，nach Hause", "zu + 第三格，常用于人或机构", "in + 第四格，表示进入某地"],
  "K-L03-G3-02": ["aus +D 出自内部/国家（含 aus Deutschland）", "von +D 来自人、地点、活动。"],
  "K-L03-G4-01": ["wo? wohnen/liegen/sich befinden等需要地点", "in +D / bei +D等。"],
  "K-L03-G4-02": ["wann 问时间，wie lange 问时长，bis wann 问截止时间。", "dauern 要求的时长成分属于时间补足语 Sit_t。"],
  "K-L03-W1-01": ["正式时刻按 24 小时制，小时 + Uhr + 分钟。", "nach 表过了几分，vor 表还差几分。", "halb + 下一整点，Viertel 表一刻钟。"],
  "K-L03-W1-02": ["wie spät / wie viel Uhr 问现在几点，um wie viel Uhr 问约定时间。", "um + 确切时刻　gegen + 大约时刻", "von … bis … 表起止时间"],
  "K-L03-W2-01": ["am Morgen/Montag/Wochenende", "in der Nacht", "morgens/montags频率副词。"],
  "K-L03-W3-01": ["im + 月份或季节　am + 日期", "年份可单独使用，也可用 im Jahr + 年份。"],
  "K-L04-G1-01": ["限定动词第二句法成分位", "首位可为 S/时间/地点/宾语", "S 若非首位通常紧跟 V。"],
  "K-L04-G1-02": ["特殊疑问句 · 疑问成分 + 变位动词 + 其余成分", "一般疑问句 · 变位动词 + 主语 + 其余成分", "命令式通常以动词开头。"],
  "K-L04-G1-03": ["und 并列，oder 选择，aber 转折，denn 原因，sondern 否定后的纠正。", "连接两个陈述主句时，连词不占后一个主句的首位，变位动词仍在第二位。"],
  "K-L04-G2-01": ["S 为主语，用第一格，与变位动词在人称和数上一致。", "A 为第四格宾语，由动词支配，问人用 wen，问物用 was。"],
  "K-L04-G2-02": ["sein/werden/bleiben等相关用法的名词/形容词补足语", "N 为主格。"],
  "K-L04-G2-03": ["去向/来源为Dir", "地点或时长等受动词要求为Sit", "结合动词语义。"],
  "K-L04-G3-01": ["S–V 表示主语和谓语。", "S–V–A 接第四格宾语，S–V–N / Adj 接名词或形容词补足语。", "S–V–Dir 接方向补足语，S–V–Sit 接状态补足语。"],
  "K-L04-G3-02": ["人或事物 · wer / wen / was", "空间 · wo / wohin / woher", "时间 · wann / wie lange", "数量 · wie viel + 不可数名词，wie viele + 可数复数", "变位动词与句子主语一致。"],
  "K-L04-W1-01": ["名词大写，动词随主语变位。", "形容词修饰名词时通常有词尾，作表语或修饰动作时通常不变格。"],
  "K-L05-G1-01": ["möchten 表愿望或礼貌请求，可接名词或不定式。", "ich möchte　du möchtest　er / sie / es möchte", "wir möchten　ihr möchtet　sie / Sie möchten"],
  "K-L05-G1-02": ["müssen 表必须，nicht müssen 表不必。", "ich muss　du musst　er / sie / es muss", "wir müssen　ihr müsst　sie / Sie müssen"],
  "K-L05-G1-03": ["限定情态动词占V位，实义动词原形句末", "W问及是非问句仍遵循V位置。"],
  "K-L05-G2-01": ["für + 第四格 · 对象、目的、用途或预定时长", "für wen 问人，wofür 问事物或目的。"],
  "K-L05-G3-01": ["welch- 询问选择，dies- 指明对象。两者用定冠词型词尾。", "阳 / 阴 / 中 / 复", "第一格 · -er / -e / -es / -e", "第四格 · -en / -e / -es / -e"],
  "K-L05-G3-02": ["独立使用指向已明确名词", "第四格阳性 den。"],
  "K-L05-G4-01": ["kein 否定不定冠词或零冠词名词", "随性数格变化。"],
  "K-L05-G4-03": ["正问句 ja/nein", "否定问句反驳否定用 doch，确认否定用 nein。"],
  "K-L05-G4-02": ["否定谓语整体或特定成分，位置依焦点及句框", "nicht mehr不再。"],
  "K-L05-W1-01": ["千位 + tausend + 百位 + hundert + 余数", "百以下的非整十两位数仍用「个位 + und + 十位」。", "小于一百万的整数通常连写。"],
  "K-L05-W2-01": ["was / wie viel + kosten 问价格，动词随商品的单复数变化。", "价格 · Euro / Cent　单价 · je / pro", "数量与重量 · ein Stück / ein Liter / ein Kilo"],
  "K-L06-G1-01": ["können 表能力、可能性，也可用于请求。", "ich kann　du kannst　er / sie / es kann", "wir können　ihr könnt　sie / Sie können"],
  "K-L06-G1-02": ["wollen 表明确意愿或打算，礼貌表达愿望常用 möchten。", "ich will　du willst　er / sie / es will", "wir wollen　ihr wollt　sie / Sie wollen"],
  "K-L06-G1-03": ["mögen 表喜好，可直接接第四格名词。", "ich mag　du magst　er / sie / es mag", "wir mögen　ihr mögt　sie / Sie mögen"],
  "K-L06-G1-04": ["können 表能力，wollen 表意愿，mögen 表喜好，möchten 表愿望，müssen 表必要。", "实义动词以不定式置于句末。语境明确时可省略。"],
  "K-L06-G2-01": ["ich → mich　du → dich　er → ihn　sie → sie　es → es", "wir → uns　ihr → euch　sie → sie　Sie → Sie"],
  "K-L06-G3-01": ["陈述句 · 变位动词第二位，前缀置于句末。", "一般疑问句 · 变位动词第一位，前缀置于句末。", "常见可分前缀 · an-, auf-, ein-, mit-, vor-, zurück-"],
  "K-L06-G3-02": ["带情态时可分动词完整不定式置于句末。"],
  "K-L06-G3-03": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an", "fernsehen → sieht fern　mitnehmen → nimmt mit", "一般疑问句中变位动词置首，可分前缀留在句末。"],
  "K-L06-W1-01": ["复合名词最后一个名词决定词性、复数形式和核心含义。", "前面的成分限定词义，成分间可有 -s-、-n- 等连接成分。"],
  "K-L06-W3-01": ["zum Frühstück　zu Mittag essen　zu Abend essen", "点餐 · möchten + 第四格　偏好 · gern + 动词", "结账 · zahlen / bezahlen　分开付 · getrennt　一起付 · zusammen"],
  "K-L07-G1-01": ["ich → mir　du → dir　er → ihm　sie → ihr　es → ihm", "wir → uns　ihr → euch　sie → ihnen　Sie → Ihnen"],
  "K-L07-G2-01": ["wem 问第三格的人。", "helfen / danken / gefallen / gehören / schmecken / passen / fehlen / gratulieren + Dat."],
  "K-L07-G2-02": ["es geht + 第三格 + gut / schlecht", "第三格 + Spaß machen　第三格 + auf die Nerven gehen", "第三格 + sein + langweilig / zu + 形容词"],
  "K-L07-G3-01": ["阳 / 阴 / 中 / 复", "第三格定冠词 · dem / der / dem / den", "第三格不定冠词 · einem / einer / einem / —"],
  "K-L07-G3-02": ["阳 / 阴 / 中 / 复 · -em / -er / -em / -en", "meinem / meiner / meinem / meinen", "keinem / keiner / keinem / keinen"],
  "K-L07-G3-03": ["den/meinen + 复数名词通常加 -n，原以-n/-s结尾不再加。"],
  "K-L07-G4-01": ["陪同/工具/交通方式", "mit wem 问人，womit 问工具。"],
  "K-L07-G5-01": ["geben/schenken/zeigen/erklären/erzählen/empfehlen/wünschen/bringen：D接受者，A事物。"],
  "K-L07-G5-02": ["两个普通名词 D通常先A", "一个代词通常在名词之前", "两个非重读人称代词通常 A先D。"],
  "K-L07-W1-01": ["eigentlich 表「其实」，也可缓和提问语气。", "jemandem zum Geburtstag gratulieren", "jemandem alles Gute wünschen", "爱好 · gern + 动词，am liebsten 表最喜欢"],
  "K-L07-X-01": ["jemand、niemand N", "A jemanden/niemanden、D jemandem/niemandem（口语可见无词尾变体）。"],
  "K-L08-G1-01": ["时间状语回答 wann/wie lange/bis wann/von wann bis wann", "不属于该动词所需的配价。"],
  "K-L08-G1-02": ["自由地点说明语回答 wo，补充动作发生的地点。", "由动词本身要求的地点成分归为地点补足语 Sit_l。"],
  "K-L08-G2-01": ["am + 星期、日期、周末或多数日段", "im + 月份、季节，im Jahr + 年份", "in der Nacht"],
  "K-L08-G2-02": ["vor + 第三格 · 某事之前，或距今多久以前", "nach + 第三格 · 某事之后", "in + 第三格时间段 · 从现在起多久以后"],
  "K-L08-G2-03": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "K-L08-G2-04": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "K-L08-G2-05": ["aus 出自内部/籍贯/物质", "von 来自人员、场所、活动", "vom=von dem。"],
  "K-L08-G2-06": ["bei 人/公司/附近/活动", "beim=bei dem，bei mir无冠词缩合。"],
  "K-L08-G2-07": ["in描述内部，an 用边缘、机构等", "im、am缩合，an der Uni。"],
  "K-L08-G2-08": ["ab + Dat. · 从某个起点起　seit + Dat. · 从过去持续到现在", "außer + Dat. · 除……以外　gegenüber + Dat. · 在……对面"],
  "K-L08-G2-09": ["im=in dem, am=an dem, beim=bei dem, vom=von dem, zum=zu dem, zur=zu der", "定指强调时不一定缩合。"],
  "K-L08-G2-10": ["aus + 第三格 · 行为的内在动机，常带有主动选择。", "vor + 第三格 · 情绪或身体感受引发的直接反应，常不由自主。"],
  "K-L08-G3-04": ["bis 表终点，常无冠词", "bis zu +D/bis an 等组合由后介词支配。"],
  "K-L08-G3-01": ["in + 第四格表示进入新空间。", "阳性 · in den / in einen　阴性 · in die / in eine", "中性 · ins / in ein　复数 · in die"],
  "K-L08-G3-02": ["um精准时刻，gegen约略时刻或时段接近（gegen Abend/Ende …）。"],
  "K-L08-G3-03": ["für 表目的/归属/计划持续期", "für immer。"],
  "K-L08-G3-05": ["durch 穿过、经由", "gegen 碰撞、反对、朝向。"],
  "K-L08-G3-06": ["um + 第四格 · 环绕、转弯", "第四格名词 + entlang · 沿着"],
  "K-L08-G3-07": ["缺少、没有（与mit +D对照）", "可与人称代词。"],
  "K-L08-G4-01": ["S/A/D/Dir/Sit/a 均可能置首，V居第二成分", "非S前置时S常在V后。"],
  "K-L08-G4-02": ["非强调语序中，时间通常先于方式和地点。", "非重读人称代词通常较靠前，语序也受信息重点影响。"],
  "K-L08-T-02": ["Stichpunkte notieren · 记关键词", "eine Dialogskizze machen · 拟对话提纲", "Redemittel sammeln · 收集表达方式", "Wörter im Kontext lernen · 结合语境学词", "das Gelernte anwenden · 运用所学"],
  "K-L08-T-01": ["fragen / besuchen / kennen / anwenden + Akk.", "jemandem glauben　jemandem gehören　etwas glauben", "denken an + Akk.　Angst haben vor + Dat.", "einen Brief an + Akk. schreiben　jemanden zu + Dat. einladen", "etwas vorbereiten　sich auf + Akk. vorbereiten"],
  "K-L08-T-03": ["es gibt+A 表有", "in+时间段表多久以后", "seit+D表持续", "nach+D表某事件之后。"],
  "K-L08-W1-01": ["das + Infinitiv", "大写、通常中性且无复数", "beim = bei dem（做…时），zum = zu dem（为了/去做…）。"],
  "K-L08-W3-01": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。"],
  "K-L08-W3-02": ["der Herr – den/dem Herrn（复 Herren）", "der Name – den/dem Namen", "das Herz – das Herz, dem Herzen。"],
  "K-L09-G1-01": ["an / auf / hinter / in / neben / über / unter / vor / zwischen", "wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。", "wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "K-L09-G1-02": ["an + 第三格 · 紧靠表面或边缘", "an + 第四格 · 移到边上或贴到表面"],
  "K-L09-G1-03": ["auf + 第三格 · 表面接触或承托", "auf + 第四格 · 放到表面上"],
  "K-L09-G1-04": ["hinter + 第三格 · 在参照物后方", "hinter + 第四格 · 移到后方"],
  "K-L09-G1-05": ["in + 第三格 · 在一个范围或容器内", "in + 第四格 · 进入内部"],
  "K-L09-G1-06": ["neben + 第三格 · 在参照物旁边", "neben + 第四格 · 移到旁边"],
  "K-L09-G1-07": ["über + 第三格 · 在上方，通常不接触", "über + 第四格 · 移到上方"],
  "K-L09-G1-08": ["unter + 第三格 · 在下方或底下", "unter + 第四格 · 移到下方"],
  "K-L09-G1-09": ["vor + 第三格 · 在参照物前方", "vor + 第四格 · 移到前方"],
  "K-L09-G1-10": ["zwischen + 第三格 · 在多个参照物之间", "zwischen + 第四格 · 移到其间"],
  "K-L09-G1-11": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。", "放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。", "坐下 · sich setzen + 目标"],
  "K-L09-G1-12": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。", "schieben + 第四格宾语 + 方向补足语，表示推向目标。"],
  "K-L09-G1-13": ["im = in dem　ins = in das", "am = an dem　ans = an das", "位置用第三格，目标用第四格。第三格复数名词通常加 -n，已有 -n 或 -s 时不再加。"],
  "K-L09-G2-01": ["dürfen 表许可，nicht dürfen 表禁止。", "ich darf　du darfst　er / sie / es darf", "wir dürfen　ihr dürft　sie / Sie dürfen"],
  "K-L09-G2-02": ["sollen 表转述要求、规定或建议，也可用于征求意见。", "ich soll　du sollst　er / sie / es soll", "wir sollen　ihr sollt　sie / Sie sollen"],
  "K-L09-G2-03": ["können 能够　dürfen 获准　müssen 必须　sollen 应当", "wollen 打算　mögen 喜欢　möchten 想要", "情态动词变位，实义动词原形置于主句末尾。"],
  "K-L09-G3-01": ["man 不定泛指，限定动词第三人称单数，不能用 man 作A或D", "对应 einen/einem。"],
  "K-L09-G3-02": ["阳 / 阴 / 中 · 单独代替已知名词", "第一格 · einer / eine / eins", "第四格 · einen / eine / eins", "第三格 · einem / einer / einem", "泛指复数可用 welche。"],
  "K-L09-G3-03": ["阳 / 阴 / 中 / 复", "第一格 · keiner / keine / keins / keine", "第四格 · keinen / keine / keins / keine", "第三格 · keinem / keiner / keinem / keinen"],
  "K-L09-T-02": ["wohnen in + Dat.　bei + Dat. wohnen　seit + Dat.", "sich etwas teilen　in der Nähe + 第二格", "名词前置后，变位动词仍在第二位。指示代词按所指名词的性、数及句中所需的格变化。"],
  "K-L09-W1-01": ["in der Stadt / auf dem Land / im Wohnheim / in einer WG wohnen", "etwas + 形容词 + finden　jemandem gefallen", "Recht haben　nach vorn　zum Schluss"],
  "K-L09-C26-M": ["dürfen 表许可，nicht dürfen 表禁止，nicht müssen 表不必。", "sollen 转述要求，müssen 表必要，können 表能力或可能。", "wollen 表意愿，möchten 用于委婉请求。", "dass 从句 · 实义动词原形 + 变位情态动词"],
  "K-L09-C26-U": ["禁止标语 · 动作 + verboten", "泛指 · man darf … nicht + 不定式", "敬称 · Sie dürfen … nicht + 不定式", "敬称命令式 · Bitte + 动词 + Sie + nicht …，可分前缀置末。"],
  "K-L9-V15-W1–2-T-aa9fe5c": ["schmecken / gefallen + Dat.　jemandem etwas kaufen", "jemandem zu + Dat. gratulieren", "mit + Dat. zufrieden sein　Kontakt mit + Dat. haben"],
  "K-L9-V15-W1–2-T-5ee6bd5": ["bei + Dat. ein Zimmer mieten　aus + Dat. ausziehen", "nach Hause 表回家，zu Hause 表在家。", "sein 的敬称命令式 · seien Sie"],
  "K-L9-V15-T3-d9762fc": ["müssen 表必须，sollen 转达要求，nicht dürfen 表禁止。", "ab + 时刻 表从该时刻起，vor + 时刻 表此前。", "keinen Lärm machen　zweimal pro Woche"],
  "K-L10-V15-G1-f6874d5": ["现在完成时 · haben / sein 的现在时变位 + 第二分词（Partizip II）", "ich / du / er, sie, es / wir / ihr / sie, Sie", "haben → habe / hast / hat / haben / habt / haben", "sein → bin / bist / ist / sind / seid / sind"],
  "K-L10-V15-G1-b05c004": ["陈述句 · 首位成分 + 变位助动词 + … + 第二分词", "一般疑问句 · 变位助动词 + 主语 + … + 第二分词", "特殊疑问句 · 疑问成分 + 变位助动词 + … + 第二分词", "wenn / dass 从句 · 从属连词 + 主语 + … + 第二分词 + 变位助动词"],
  "K-L10-V15-G1-d985581": ["表示已经发生或完成的动作。", "表示过去的行为对现在产生的影响。", "在将来的时间或条件语境中，表示先于另一动作完成的事。"],
  "K-L10-V15-G2-9b05fec": ["及物动词带第四格宾语、反身动词和无人称天气动词通常用 haben。", "没有位置或状态变化的持续活动通常也用 haben。"],
  "K-L10-V15-G2-76dca50": ["不及物动词表示位置转移或状态改变时常用 sein。", "sein → ist gewesen　bleiben → ist geblieben　werden → ist geworden"],
  "K-L10-V15-G2-e86f9a1": ["fahren 表不及物的位移时用 sein，及物地驾驶某辆车时用 haben。", "schlafen 表持续状态，用 haben。einschlafen / aufwachen 表状态改变，用 sein。"],
  "K-L10-V15-G3-3c8643d": ["普通规则动词 · ge- + 词干 + -t", "去掉不定式词尾 -en 或 -n 得到词干。-eln 动词保留词干中的 -el。"],
  "K-L10-V15-G3-2009c29": ["规则动词的词干以 -d、-t 或部分难发音的辅音组合结尾，第二分词用 -et。", "普通形式 · ge- + 词干 + -et"],
  "K-L10-V15-G4-0c12aba": ["可分前缀 + ge- + 基本动词的分词词干 + -t / -et / -en", "基本动词本身不带 ge- 时，组合后也不插入 ge-。"],
  "K-L10-V15-G5-aaacc24": ["不可分前缀 · be-, emp-, ent-, er-, ge-, miss-, ver-, zer-", "分词开头不另加 ge-，词尾按动词类型变化。", "wiederholen 取「复习、重复」义时不可分。"],
  "K-L10-V15-G5-ef613e8": ["外来动词的重读词尾 -ieren 变成 -iert。", "第二分词不加 ge-。"],
  "K-L10-V15-G6-3a92324": ["强变化动词的第二分词以 -en 结尾，词干元音可能变化。", "lesen → gelesen　essen → gegessen", "schreiben → geschrieben　bitten → gebeten", "finden → gefunden　sprechen → gesprochen"],
  "K-L10-V15-G6-9c0faa9": ["混合变化动词改变词干，第二分词用 -t。", "bringen → gebracht　denken → gedacht", "wissen → gewusst　kennen → gekannt"],
  "K-L10-V15-G6-f64dc20": ["及物，表示把物品挂起来 · hängen → hat gehängt", "不及物，表示物品处于悬挂状态 · hängen → hat gehangen"],
  "K-L10-V15-Ü4-e681f4e": ["助动词与第一格主语的人称和数一致。", "schmecken + Dat.　jemandem etwas schenken　einen Ausflug machen", "bezahlen → bezahlt　hören → gehört　machen → gemacht"],
  "动词支配格 · glauben / fragen": ["jemandem glauben · 相信某人", "jemanden fragen · 询问某人"],
  "动词支配格 · besuchen": ["jemanden / etwas besuchen · 拜访或参观，接第四格。"],
  "动词支配格 · gehören": ["jemandem gehören · 属于某人，所有者用第三格。"],
  "动词支配格 · fragen": ["jemanden fragen · 问某人", "nach + Dat. fragen · 打听某事"],
  "动词支配格 · kennen": ["jemanden / etwas kennen · 认识或熟悉，接第四格。"],
  "固定搭配 · mit dem Fahrrad": ["mit + Dat. 表交通方式。", "mit dem Fahrrad fahren"],
  "固定搭配 · sprechen": ["du / er, sie, es", "sprechen → sprichst / spricht"],
  "固定搭配 · einladen": ["jemanden zu + Dat. einladen · 邀请某人参加活动", "einladen → lädt … ein"],
  "地点表达 · an der Universität": ["an + Dat. 表机构所在地。", "an der Universität studieren"],
  "地点表达 · in die Vorlesung": ["in + Akk. 表进入的目标。", "in die Vorlesung gehen"],
  "固定表达 · zu Abend essen": ["zu Mittag essen　zu Abend essen　zum Frühstück"],
  "出行表达 · nach Amerika": ["nach + 无冠词地名　in + 第四格带冠词国名"],
  "bis · 时间/地点终点": ["bis 表终点，常无冠词", "bis zu +D/bis an 等组合由后介词支配。"],
  "für · 为了/给": ["für + 第四格 · 对象、目的、用途或预定时长", "für wen 问人，wofür 问事物或目的。"],
  "gegen · 朝向/反对": ["gegen + 第四格 · 朝向、碰撞或反对", "gegen + 时刻 · 大约"],
  "gegen · 反对": ["gegen + 第四格 · 朝向、碰撞或反对", "gegen + 时刻 · 大约"],
  "gegen · 大约时间": ["gegen + 第四格 · 朝向、碰撞或反对", "gegen + 时刻 · 大约"],
  "ohne · 没有": ["ohne + 第四格 · 没有、缺少"],
  "um · 环绕/拐过": ["um + 第四格 · 环绕、拐过", "um + 时刻 · 在准确时间"],
  "durch · 穿过": ["durch + 第四格 · 从内部穿过、经由"],
  "entlang · 沿着": ["第四格名词 + entlang · 沿着"],
  "ab · 从……起": ["ab + 第三格 · 从某时或某地起"],
  "aus · 来自内部": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "aus · 材料": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "aus · 来源/时期": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "außer · 除了": ["außer + 第三格 · 除……以外"],
  "bei · 在某人处": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "bei · 在某地附近": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "bei · 在某机构工作": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "bei · 情境/活动": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "mit · 和某人一起": ["mit + 第三格 · 陪同、交通方式、工具或配料", "mit wem 问人，womit 问工具。"],
  "mit · 交通工具": ["mit + 第三格 · 陪同、交通方式、工具或配料", "mit wem 问人，womit 问工具。"],
  "mit · 连同/配料": ["mit + 第三格 · 陪同、交通方式、工具或配料", "mit wem 问人，womit 问工具。"],
  "nach · 前往国家": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "in die · 前往带冠词国家": ["in + 第四格 · 前往带冠词的国名", "阴性单数与复数均用 in die。"],
  "nach · 方向": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · 在……之后": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · 按照/依照": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · nach Hause": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "seit · 自从/持续至今": ["seit + 第三格 · 过去开始并持续到现在，德语常用现在时。"],
  "von · 从……来": ["von + 第三格 · 来自某人、某处或活动", "von … bis … · 从……到……"],
  "zu · 去某人那里": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "zu · 去某个机构": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "zu · 目的/活动": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "gegenüber · 在……对面": ["gegenüber + 第三格 · 在……对面", "搭配人称代词时，通常用第三格代词 + gegenüber。"],
  "gegenüber · 与代词连用": ["gegenüber + 第三格 · 在……对面", "搭配人称代词时，通常用第三格代词 + gegenüber。"],
  "an · 静态位置": ["an + 第三格 · 紧靠表面或边缘", "an + 第四格 · 移到边上或贴到表面"],
  "an · 方向/目标": ["an + 第三格 · 紧靠表面或边缘", "an + 第四格 · 移到边上或贴到表面"],
  "auf · 静态位置": ["auf + 第三格 · 表面接触或承托", "auf + 第四格 · 放到表面上"],
  "auf · 方向/目标": ["auf + 第三格 · 表面接触或承托", "auf + 第四格 · 放到表面上"],
  "hinter · 静态位置": ["hinter + 第三格 · 在参照物后方", "hinter + 第四格 · 移到后方"],
  "hinter · 方向/目标": ["hinter + 第三格 · 在参照物后方", "hinter + 第四格 · 移到后方"],
  "in · 静态位置": ["in + 第三格 · 在一个范围或容器内", "in + 第四格 · 进入内部"],
  "in · 方向/目标": ["in + 第三格 · 在一个范围或容器内", "in + 第四格 · 进入内部"],
  "neben · 静态位置": ["neben + 第三格 · 在参照物旁边", "neben + 第四格 · 移到旁边"],
  "neben · 方向/目标": ["neben + 第三格 · 在参照物旁边", "neben + 第四格 · 移到旁边"],
  "über · 静态位置": ["über + 第三格 · 在上方，通常不接触", "über + 第四格 · 移到上方"],
  "über · 方向/目标": ["über + 第三格 · 在上方，通常不接触", "über + 第四格 · 移到上方"],
  "unter · 静态位置": ["unter + 第三格 · 在下方或底下", "unter + 第四格 · 移到下方"],
  "unter · 方向/目标": ["unter + 第三格 · 在下方或底下", "unter + 第四格 · 移到下方"],
  "vor · 静态位置": ["vor + 第三格 · 在参照物前方", "vor + 第四格 · 移到前方"],
  "vor · 方向/目标": ["vor + 第三格 · 在参照物前方", "vor + 第四格 · 移到前方"],
  "zwischen · 静态位置": ["zwischen + 第三格 · 在多个参照物之间", "zwischen + 第四格 · 移到其间"],
  "zwischen · 方向/目标": ["zwischen + 第三格 · 在多个参照物之间", "zwischen + 第四格 · 移到其间"],
  "sitzen / sich setzen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。", "放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。", "坐下 · sich setzen + 目标"],
  "stehen / stellen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。", "放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。", "坐下 · sich setzen + 目标"],
  "liegen / legen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。", "放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。", "坐下 · sich setzen + 目标"],
  "bleiben · 保持状态": ["bleiben 表停留，双向介词描述所在位置时接第三格。"],
  "hängen · 静态状态": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。", "schieben + 第四格宾语 + 方向补足语，表示推向目标。", "wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。"],
  "hängen · 放置动作": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。", "schieben + 第四格宾语 + 方向补足语，表示推向目标。", "wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "stecken · 静态状态": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。", "schieben + 第四格宾语 + 方向补足语，表示推向目标。", "wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。"],
  "stecken · 放入动作": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。", "schieben + 第四格宾语 + 方向补足语，表示推向目标。", "wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "Ü5.1 · bei": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "Ü5.1 · Von": ["von + 第三格 · 来自某人、某处或活动", "von … bis … · 从……到……"],
  "Ü5.1 · zur": ["zu der → zur，表前往阴性目标。"],
  "Ü5.1 · vor": ["vor + 第三格 · 在某时之前"],
  "Ü5.1 · aus": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "Ü5.1 · mit": ["mit + 第三格 · 陪同、交通方式、工具或配料", "mit wem 问人，womit 问工具。"],
  "Ü5.1 · von": ["von + 第三格 · 来自某人、某处或活动", "von … bis … · 从……到……"],
  "Ü5.1 · nach": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "Ü5.1 · zu": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "Ü5.1 · zum": ["zu dem → zum，表前往阳性或中性目标。"],
  "Ü5.1 · vom": ["von dem → vom，表来源。"],
  "Ü5.2 · nach": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "Ü5.2 · zu": ["往人、活动、机构", "zum=zu dem，zur=zu der", "zu Hause 为固定静态表达。"],
  "Ü5.2 · an": ["an + 第三格 · 机构所在地", "an der Universität"],
  "Ü5.2 · mit": ["mit + 第三格 · 陪同、交通方式、工具或配料", "mit wem 问人，womit 问工具。"],
  "Ü5.2 · aus": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "Ü5.2 · in": ["in + Dat. · 所在地点　in + Akk. · 进入某地", "in der Nähe + 第二格 · 在……附近"],
  "Ü5.2 · Am": ["an dem → am，常搭配星期、周末或日段。"],
  "Ü5.2 · bei": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动", "bei dem → beim"],
  "Ü5.2 · zur": ["zu der → zur，表前往阴性目标。"],
  "Ü5.2 · In": ["in + Dat. · 所在地点　in + Akk. · 进入某地", "in der Nähe + 第二格 · 在……附近"],
  "Ü5.2 · Nach": ["nach + 无冠词地名，nach Hause，nach vorn", "nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "练习纸 · durch": ["durch + 第四格 · 从内部穿过、经由"],
  "练习纸 · für": ["für + 第四格 · 对象、目的、用途或预定时长", "für wen 问人，wofür 问事物或目的。"],
  "练习纸 · bis": ["bis 表终点，常无冠词", "bis zu +D/bis an 等组合由后介词支配。"],
  "练习纸 · Durch": ["durch + 第四格 · 从内部穿过、经由"],
  "练习纸 · um": ["um + 第四格 · 环绕、拐过", "um + 时刻 · 在准确时间"],
  "练习纸 · Bis": ["bis 表终点，常无冠词", "bis zu +D/bis an 等组合由后介词支配。"],
  "练习纸 · gegen": ["gegen + 第四格 · 朝向、碰撞或反对", "gegen + 时刻 · 大约"],
  "练习纸 · ohne": ["ohne + 第四格 · 没有、缺少"],
  "练习纸 · entlang": ["第四格名词 + entlang · 沿着"],
  "搭配 · um": ["um + 第四格 · 环绕、拐过", "um + 时刻 · 在准确时间"],
  "搭配 · über": ["mit + Dat. über + Akk. reden · 与某人谈论某事"],
  "搭配 · für": ["für + 第四格 · 对象、目的、用途或预定时长", "für wen 问人，wofür 问事物或目的。"],
  "语序 · 陈述句": ["限定动词第二句法成分位", "首位可为 S/时间/地点/宾语", "S 若非首位通常紧跟 V。"],
  "搭配 · 可分离动词": ["主句中变位动词居第二位，可分前缀置末。", "jemandem zuhören　etwas mitnehmen　etwas vorbereiten　etwas zurückbringen"],
  "搭配 · verbinden": ["etwas mit + Dat. verbinden · 把某物与另一物相连"],
  "搭配 · 弱变化": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。", "der Herr → den / dem Herrn"],
  "搭配 · gegen": ["gegen + 第四格 · 朝向、碰撞或反对", "gegen + 时刻 · 大约"],
  "Dativ动词 · passen": ["jemandem passen · 合某人的身或适合某人"],
  "Dativ动词 · gefallen": ["jemandem gefallen · 让某人喜欢，受喜爱的对象作主语。"],
  "Dativ动词 · danken": ["jemandem für + Akk. danken · 因某事感谢某人"],
  "Dativ动词 · fehlen": ["jemandem fehlen · 让某人想念或为某人所缺"],
  "Dativ动词 · helfen": ["du / er, sie, es", "helfen → hilfst / hilft"],
  "Dativ动词 · schmecken": ["jemandem schmecken · 合某人的口味，食物作主语。"],
  "Dativ动词 · gratulieren": ["jemandem zu + Dat. gratulieren · 为某事祝贺某人"],
  "Dativ动词 · Es geht": ["es geht + 第三格 + gut / schlecht · 表示某人的近况"],
  "Dativ动词 · Spaß machen": ["jemandem Spaß machen · 使某人感到有趣"],
  "Dativ动词 · langweilig": ["第三格 + sein + langweilig · 某人感到无聊"],
  "Dativ动词 · auf die Nerven gehen": ["jemandem auf die Nerven gehen · 令某人心烦"],
  "Dativ动词 · trainieren": ["jemanden trainieren · 训练某人，受训者用第四格。"],
  "Dativ动词 · wünschen": ["jemandem etwas wünschen · 第三格表示接受者，第四格表示祝愿的内容。"],
  "人称代词 · ich": ["第一格 → 第四格 → 第三格", "ich → mich → mir"],
  "人称代词 · du": ["第一格 → 第四格 → 第三格", "du → dich → dir"],
  "人称代词 · er": ["第一格 → 第四格 → 第三格", "er → ihn → ihm"],
  "人称代词 · sie (Sg.)": ["第一格 → 第四格 → 第三格", "sie (Sg.) → sie → ihr"],
  "人称代词 · es": ["第一格 → 第四格 → 第三格", "es → es → ihm"],
  "人称代词 · wir": ["第一格 → 第四格 → 第三格", "wir → uns → uns"],
  "人称代词 · ihr": ["第一格 → 第四格 → 第三格", "ihr → euch → euch"],
  "人称代词 · sie (Pl.)": ["第一格 → 第四格 → 第三格", "sie (Pl.) → sie → ihnen"],
  "人称代词 · Sie": ["第一格 → 第四格 → 第三格", "Sie → Sie → Ihnen"],
  "人称代词 · wer": ["第一格 → 第四格 → 第三格", "wer → wen → wem"],
  "双宾语 · geben": ["geben/schenken/zeigen/erklären/erzählen/empfehlen/wünschen/bringen：D接受者，A事物。", "两个普通名词 D通常先A", "一个代词通常在名词之前", "两个非重读人称代词通常 A先D。"],
  "双宾语 · 支配格": ["geben/schenken/zeigen/erklären/erzählen/empfehlen/wünschen/bringen：D接受者，A事物。", "两个普通名词 D通常先A", "一个代词通常在名词之前", "两个非重读人称代词通常 A先D。"],
  "冠词 · 定冠词": ["阳 / 阴 / 中 / 复", "第三格定冠词 · dem / der / dem / den", "第三格不定冠词 · einem / einer / einem / —"],
  "冠词 · 不定冠词": ["阳 / 阴 / 中 / 复", "第三格定冠词 · dem / der / dem / den", "第三格不定冠词 · einem / einer / einem / —"],
  "冠词 · 否定冠词": ["阳 / 阴 / 中 / 复 · -em / -er / -em / -en", "meinem / meiner / meinem / meinen", "keinem / keiner / keinem / keinen"],
  "物主 · ich": ["ich → mein-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · du": ["du → dein-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · er/es/man": ["er/es/man → sein-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · sie (Sg.)": ["sie (Sg.) → ihr-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · wir": ["wir → unser-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · ihr": ["ihr → euer- / eur-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · sie (Pl.)": ["sie (Pl.) → ihr-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · Sie": ["Sie → Ihr-", "第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "变位 · essen": ["du / er, sie, es", "essen → isst / isst"],
  "变位 · helfen": ["du / er, sie, es", "helfen → hilfst / hilft"],
  "变位 · empfehlen": ["du / er, sie, es", "empfehlen → empfiehlst / empfiehlt"],
  "变位 · geben": ["du / er, sie, es", "geben → gibst / gibt"],
  "变位 · sprechen": ["du / er, sie, es", "sprechen → sprichst / spricht"],
  "变位 · lesen": ["du / er, sie, es", "lesen → liest / liest"],
  "变位 · behalten": ["du / er, sie, es", "behalten → behältst / behält"],
  "变位 · anfangen": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an", "fernsehen → sieht fern　mitnehmen → nimmt mit", "一般疑问句中变位动词置首，可分前缀留在句末。"],
  "变位 · fernsehen": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an", "fernsehen → sieht fern　mitnehmen → nimmt mit", "一般疑问句中变位动词置首，可分前缀留在句末。"],
  "疑问词 · 格与介词": ["第三格问人用 wem，第四格问人用 wen。", "mit wem 问同伴，womit 问工具。", "helfen + Dat.　besuchen + Akk."],
  "课堂词汇 · 搭配": ["anfangen / aufhören mit + Dat.　denken an + Akk.", "zu Hause bleiben　Gitarre spielen　fernsehen　das Licht ausmachen"],
  "笔记补充 · 固定搭配": ["aus + 第三格 · 行为的内在动机，常带有主动选择。", "vor + 第三格 · 情绪或身体感受引发的直接反应，常不由自主。", "Angst haben vor + Dat.　denken an + Akk.　jemanden zu + Dat. einladen", "auf + Akk. schreiben　etwas im Gedächtnis behalten　etwas aufschreiben", "beim + 名词化不定式 · 在做某事时　zum + 名词化不定式 · 为了做某事", "bei + Dat. 表所在，zu + Dat. 表目标。mit + 第三格复数，通常另加 -n。", "jemand / niemand　nicht nur …, sondern auch …", "etwas zu + Dat. verbinden　etwas kostet + 价格"],
  "笔记补充 · 阳性弱变化": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。", "der Herr → den / dem Herrn"],
  "笔记补充 · Herz": ["der Herr – den/dem Herrn（复 Herren）", "der Name – den/dem Namen", "das Herz – das Herz, dem Herzen。"]
};
// Lektion 10, pp. 307–311. The two columns can be reviewed independently of grading.
const extra=[
 ['介词补足语 · 动词搭配',[
 ['anfangen','mit etw. (D)','开始做某事'],
 ['antworten','[jdm.] + auf etw. (A)','就某事答复某人'],
 ['beginnen','mit etw. (D)','开始做某事'],
 ['berichten','[jdm.] + von jdm./etw. (D)','向某人讲述某人或某事'],
 ['berichten','[jdm.] + über jdn./etw. (A)','向某人报道某人或某事'],
 ['bitten','[jdn.] + um etw. (A)','请求某人给予某物或帮助'],
 ['danken','[jdm.] + für etw. (A)','因某事感谢某人'],
 ['denken','an jdn./etw. (A)','想到某人或某事'],
 ['einladen','jdn. + zu etw. (D)','邀请某人参加活动'],
 ['erzählen','[jdm.] + über jdn./etw. (A)','向某人讲述某人或某事'],
 ['erzählen','[jdm.] + von jdm./etw. (D)','向某人讲起某人或某事'],
 ['fragen','[jdn.] + nach jdm./etw. (D)','向某人打听某人或某事'],
 ['gratulieren','[jdm.] + zu etw. (D)','为某事祝贺某人'],
 ['helfen','[jdm.] + bei etw. (D)','帮某人做某事'],
 ['reden','über jdn./etw. (A)','谈论某人或某事'],
 ['reden','von jdm./etw. (D)','说起某人或某事'],
 ['reden','mit jdm.','与某人交谈'],
 ['schreiben','etw. (A)','写下某项内容'],
 ['schreiben','[etw. (A)] + an jdn.','给某人写信或留言'],
 ['schreiben','jdm. + [etw. (A)]','给某人写信或留言'],
 ['sprechen','über jdn./etw. (A)','谈论某人或某事'],
 ['sprechen','von jdm./etw. (D)','谈及某人或某事'],
 ['sprechen','mit jdm.','与某人交谈'],
 ['suchen','jdn./etw. (A)','寻找某人或某物'],
 ['suchen','nach jdm./etw. (D)','寻找某人或某物'],
 ['telefonieren','mit jdm.','与某人通电话'],
 ['träumen','von jdm./etw. (D)','梦见某人或某事'],
 ['träumen','einen Traum','做一个梦'],
 ['warten','auf jdn./etw. (A)','等待某人或某物']
 ]],
 ['介词补足语 · 提问',[
 ['问人 · 第四格','an wen / auf wen / über wen / für wen / um wen'],
 ['问人 · 第三格','nach wem / mit wem / von wem / bei wem / zu wem'],
 ['问事物 · wo + 介词','wobei / wofür / womit / wovon / wozu / wonach'],
 ['问事物 · wo + r + 元音开头的介词','woran / worauf / woraus / worüber / worum']
 ]],
 ['课文与课堂搭配',[
 ['mit jdm. Schluss machen','和某人分手'],
 ['mit jdm. Krach haben','与某人闹矛盾'],
 ['zu jdm./etw. (D) passen','与某人或某物相配'],
 ['zu Ende sein','结束'],
 ['in + 时间段 (D)','从现在起多久以后'],
 ['Ski fahren / Ski laufen','滑雪'],
 ['jdn. um Entschuldigung bitten','向某人道歉']
 ]],
 ['haben / sein · 过去时',[
 ['ich','hatte / war'],['du','hattest / warst'],['er / sie / es','hatte / war'],
 ['wir','hatten / waren'],['ihr','hattet / wart'],['sie / Sie','hatten / waren']
 ]]
];
const key='deutsch-lernen:overview:enabled';
let enabled=true;
try{enabled=localStorage.getItem(key)!=='off'}catch{}
const dialog=$('practiceSettings'),toggle=$('overviewToggle'),page=$('overviewPage');
function setPreference(value){
 enabled=value;
 try{localStorage.setItem(key,value?'on':'off');$('prefStatus').textContent='';}
 catch{$('prefStatus').textContent='此浏览器无法保存设置，本次打开期间有效。';}
}
toggle.checked=enabled;
toggle.onchange=()=>setPreference(toggle.checked);
document.querySelectorAll('[data-practice-settings]').forEach(b=>b.onclick=()=>dialog.showModal());
$('closePracticeSettings').onclick=()=>dialog.close();
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){enabled=e.newValue!=='off';toggle.checked=enabled;}});
const cardKey=q=>q.legacy?q.point:q.knowledgeId;
function decks(list){
 const groups=new Map(),seen=new Set();
 for(const q of list){
  const k=cardKey(q),lines=rules[k];
  if(!Array.isArray(lines))continue;
  const id=q.sectionId+'|'+k;
  if(seen.has(id))continue;
  seen.add(id);
  if(!groups.has(q.sectionId))groups.set(q.sectionId,[]);
  groups.get(q.sectionId).push({title:q.point,lines});
 }
 return [...groups].map(([id,items])=>({title:sectionLabel(getSection(id)),items}));
}
const htmlCard=({title,lines})=>'<article class="memory-card"><h3>'+esc(title)+'</h3><ul>'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></article>';
function recallForm(form){
 return form.split(' + ').map((part,i)=>'<span class="recall-part">'+(i?'+ ':'')+esc(part)+'</span>').join(' ');
}
function extraHTML(){
 return extra.map(([title,rows],i)=>'<details class="memory-group" '+(i===0?'open':'')+'><summary>'+esc(title)+'</summary>'+
 (i===0?'<div class="memory-row memory-key-row"><table class="memory-key" aria-label="人和事物的格"><thead><tr><th>格</th><th>人</th><th>事物</th></tr></thead><tbody><tr><th>一格</th><td>jd.</td><td>etw.</td></tr><tr><th>三格</th><td>jdm.</td><td>etw. (D)</td></tr><tr><th>四格</th><td>jdn.</td><td>etw. (A)</td></tr></tbody></table><span class="tiny">[ ] 内可省略，/ 表示二选一</span><button class="btn" data-recall-toggle aria-pressed="false">遮住搭配</button></div>':'')+
 '<dl class="memory-pairs">'+rows.map(([lemma,form,meaning],index)=>'<div><dt>'+esc(lemma)+(meaning?'<small>'+esc(meaning)+'</small>':'')+'</dt><dd>'+(i===0?'<button class="memory-recall" data-recall-row="'+index+'" disabled>'+recallForm(form)+'</button>':esc(form))+'</dd></div>').join('')+'</dl></details>').join('');
}
$('overviewContent').addEventListener('click',event=>{
 const control=event.target.closest('[data-recall-toggle]');
 const row=event.target.closest('[data-recall-row]');
 if(!control&&!row)return;
 const group=(control||row).closest('details');
 const toggle=group.querySelector('[data-recall-toggle]');
 const hide=control&&toggle.getAttribute('aria-pressed')!=='true';
 const buttons=[...group.querySelectorAll('[data-recall-row]')];
 for(const button of buttons){
  if(row&&button!==row)continue;
  const [word,form]=extra[0][1][Number(button.dataset.recallRow)];
  button.disabled=!hide;
  button.innerHTML=hide?'点击查看':recallForm(form);
  if(hide)button.setAttribute('aria-label','查看 '+word+' 的搭配');
  else button.removeAttribute('aria-label');
 }
 const masked=buttons.some(b=>!b.disabled);
 toggle.setAttribute('aria-pressed',String(masked));
 toggle.textContent=masked?'显示全部':'遮住搭配';
});
let pending=null;
function open(list,title,scope){
 if(!list.length&&scope!=='extra')return;
 if(!enabled&&scope!=='extra')return startQuiz(list,title,scope==='exam'?{origin:'home'}:{});
 const groups=decks(list),unit=list[0]?.unit||'L10',isUnit=scope==='unit',standalone=scope==='extra';
 if(!groups.length&&!standalone)return startQuiz(list,title,scope==='exam'?{origin:'home'}:{});
 pending={list,title,scope,focus:document.activeElement,y:window.scrollY};
 const heading=standalone?'固定搭配与过去时':isUnit?unitNames[unit]:title;
 $('overviewTitle').textContent=heading;
 $('overviewLabel').textContent=scope==='exam'?'知识点总览':(standalone||!isUnit?unitNames[unit]+' · ':'')+'知识点总览';
 $('overviewBack').textContent=scope==='exam'?'← 返回期末优先':isUnit||standalone?'← 返回课程目录':'← 返回知识点';
 $('overviewStart').hidden=standalone;
 $('overviewFinish').hidden=!standalone;
 $('overviewCount').textContent=standalone?'教材 307–311 页':list.length+' 道题';
 const html=groups.map((group,i)=>{
  const content='<div class="memory-grid">'+group.items.map(htmlCard).join('')+'</div>';
  return isUnit||scope==='exam'?'<details class="memory-group" '+(!i?'open':'')+'><summary>'+esc(group.title)+'</summary>'+content+'</details>':content;
 }).join('');
 $('overviewContent').innerHTML=html+(standalone?extraHTML():isUnit&&unit==='L10'?'<h3 class="memory-more">课本补充</h3>'+extraHTML():'');
 if(scope==='topic')page.querySelector('.memory-card h3').hidden=true;
 showPage('overview');
 $('overviewTitle').focus({preventScroll:true});
}
function back(){
 if(!pending)return;
 const {scope,focus,y}=pending;pending=null;
 showPage(scope==='exam'||scope==='unit'||scope==='extra'?'home':'section');
 if(focus?.isConnected)focus.focus({preventScroll:true});
 window.scrollTo(0,y);
}
$('overviewBack').onclick=$('overviewFinish').onclick=back;
$('overviewStart').onclick=()=>{
 if(!pending?.list.length)return;
 const {list,title,scope}=pending;pending=null;startQuiz(list,title,scope==='exam'?{origin:'home'}:{});
};
window.DLOverview={open,clear(){pending=null;$('overviewContent').replaceChildren();},decks};

})();
