/* Knowledge IDs for current lessons, original topic labels for the archive. */
(function(){
'use strict';
const rules={
  "K-V-P-01": ["du 对一个熟人，ihr 对多个熟人。","Sie 是单复数通用的敬称，动词用第三人称复数形式。","敬称 Sie、Ihnen、Ihr- 大写。"],
  "K-V-P-02": ["heißen + 姓名","aus + 来源地 + kommen","sein + 身份或职业，单纯说明职业时通常用零冠词。"],
  "K-V-P-03": ["21–99 的非整十数按「个位 + und + 十位」连写，个位 1 用 ein。","特殊形式 · sechzehn、siebzehn、dreißig、sechzig、siebzig","电话号码可逐位读，0 读 null。"],
  "K-V-P-04": ["wo + wohnen 问住址，woher + kommen 问来源。","wie alt + sein 问年龄，年龄用数字 + Jahre alt。","was … von Beruf 问职业，haben 表拥有。"],
  "K-L01-G1-01": ["单数 · ich / du / er, sie, es","复数 · wir / ihr / sie　敬称 · Sie","指代物品时，单数代词通常与名词的语法性别一致。"],
  "K-L01-G2-01": ["ich → -e　du → -st　er / sie / es → -t","wir → -en　ihr → -t　sie / Sie → -en"],
  "K-L01-G2-04": ["顺序 · ich / du / er, sie, es / wir / ihr / sie, Sie","sein → bin / bist / ist / sind / seid / sind","haben → habe / hast / hat / haben / habt / haben","heißen → heiße / heißt / heißt / heißen / heißt / heißen","kommen → komme / kommst / kommt / kommen / kommt / kommen"],
  "K-L01-G2-02": ["词干末尾为 -t、-d 或部分辅音组合（-chn、-ffn、-tm）时，词尾前补 e。","du → -est　er / sie / es → -et　ihr → -et","arbeiten → arbeit*e*st / arbeit*e*t，öffnen → öffn*e*st / öffn*e*t"],
  "K-L01-G2-03": ["词干以 -s、-ß、-z、-x 结尾，du 只加 -t。","heißen → heißt　tanzen → tanzt　übersetzen → übersetzt"],
  "K-L01-G3-01": ["du 形式通常取命令式词干，可加 -e。规则词干末尾为 -d / -t 时通常保留 -e。","ihr 形式用现在时第二人称复数。两种形式通常省去主语。","sein → sei / seid","du 命令式通常不保留 a → ä、au → äu 的变音，但保留 e → i / ie 的换音。"],
  "K-L01-G3-02": ["敬称命令式 · 动词 + Sie","共同提议 · 动词 + wir","动词通常与不定式同形。sein 用 seien，bitte 可缓和语气。"],
  "K-L01-G4-01": ["顺序 · 阳性 / 阴性 / 中性 / 复数","第一格定冠词 · der / die / das / die","第一格不定冠词 · ein / eine / ein / —"],
  "K-L01-G4-02": ["复数定冠词第一格为 die。","复数可加 -e、-er、-n、-en、-s 或不加词尾，部分词同时发生变音。","很多是阴性，复数加 *-n*。也有阳性弱变化名词，如 der Junge、der Kollege。","许多表示人的阳性 -er 名词复数不加词尾，部分会变音。第三格复数通常再加 *-n*。","许多阳性或中性 -el、-en、-er 名词及 -chen、-lein 指小名词复数不加词尾。"],
  "K-L01-W1-01": ["名词、专有名词和句首字母大写。","德语特殊字母 · ä / ö / ü / ß","定冠词的形式随名词的性、数、格变化。"],
  "K-L02-G1-01": ["部分强变化动词只在 du 和 er / sie / es 中发生 e → i。","nehmen → nimmst / nimmt","sprechen → sprichst / spricht","essen → isst / isst"],
  "K-L02-G1-02": ["部分强变化动词在 du 和 er / sie / es 中发生 e → ie。","lesen → liest / liest","sehen → siehst / sieht","empfehlen → empfiehlst / empfiehlt"],
  "K-L02-G1-03": ["du 命令式保留 e → i / ie 的换音，通常不加 -e。","nehmen → nimm　sprechen → sprich　lesen → lies","ihr 用复数变位，Sie 用敬称命令式。","du 命令式通常不保留 a → ä、au → äu 的变音，但保留 e → i / ie 的换音。"],
  "K-L02-G2-01": ["阳 / 阴 / 中 / 复 · der / die / das / die","不定冠词 · ein / eine / ein / —","物主词根 · mein-, dein-, sein-, ihr-, unser-, euer-, Ihr-","物主词及 kein- 的第一格词尾 · — / -e / — / -e","加词尾时通常用 *eur-*，如 eure、euren、eurem、eurer。","先按所属者选词干，再按所修饰名词的性、数、格选词尾。"],
  "K-L02-G2-02": ["wer 问人，was 问事物。","主语 S 用第一格，wer 作主语时动词通常用第三人称单数。","介词 + *wen*（A）或 *wem*（D），回答用原介词 + 相应格的人称代词或名词。","常用 *wo(r)-* + 介词提问，*da(r)-* + 介词指代。介词以元音开头时加 r。"],
  "K-L02-G3-01": ["阳 / 阴 / 中 / 复 · den / die / das / die","不定冠词 · einen / eine / ein / —","与第一格相比，第四格冠词只有阳性单数改变。"],
  "K-L02-G3-03": ["第四格宾语 · wen 问人，was 问事物。","介词 + *wen*（A）或 *wem*（D），回答用原介词 + 相应格的人称代词或名词。","常用 *wo(r)-* + 介词提问，*da(r)-* + 介词指代。介词以元音开头时加 r。"],
  "K-L02-G3-02": ["阳 / 阴 / 中 / 复 · -en / -e / — / -e","meinen / meine / mein / meine","keinen / keine / kein / keine","加词尾时通常用 *eur-*，如 eure、euren、eurem、eurer。","先按所属者选词干，再按所修饰名词的性、数、格选词尾。"],
  "K-L02-G4-01": ["lernen/lesen/haben/suchen/finden/fragen/besuchen 等在相关用法支配 A","S 和 A 由动词及句意确定。","询问某人用 *jdn.* fragen，帮助某人用 *jdm.* helfen。"],
  "K-L02-W1-01": ["denn 在问句中可缓和语气或表示好奇。","doch 可反驳否定、加强请求或催促。","Ach so 表恍然大悟，Aha 表领会，Na ja 表保留态度。"],
  "K-L03-G1-01": ["部分强变化动词在 du 和 er / sie / es 中变音。","fahren → fährst / fährt　schlafen → schläfst / schläft","laufen → läufst / läuft　anfangen → fängst an / fängt an","du 命令式通常不保留 a → ä、au → äu 的变音，但保留 e → i / ie 的换音。"],
  "K-L03-G2-01": ["人名、多数城市名和中性国名通常用零冠词。","表职业或身份、泛指不可数物质或复数事物时常用零冠词。"],
  "K-L03-G3-01": ["wohin 问去向。","nach + 无冠词地名，nach Hause","zu + 第三格，常用于人或机构","in + 第四格，表示进入某地","表示进入时用 *in + A*。阴性或复数用 in die，阳性用 in den。","in die Schweiz / Türkei / Slowakei / Mongolei，in die USA / Niederlande / Philippinen，in den Iran / Irak / Sudan（按带冠词用法）。"],
  "K-L03-G3-02": ["aus + D 表示从内部出来，或说明籍贯、来源国。","von + D 表示从某人处、某场所或活动回来。"],
  "K-L03-G4-01": ["wo 问位置。wohnen、liegen、sich befinden 等常要求地点补足语。","in + D 表所在范围，bei + D 可指在某人处或某处附近。"],
  "K-L03-G4-02": ["wann 问时间，wie lange 问时长，bis wann 问截止时间。","dauern 要求的时长成分属于时间补足语 Sit_t。"],
  "K-L03-W1-01": ["正式时刻按 24 小时制，小时 + Uhr + 分钟。","nach 表过了几分，vor 表还差几分。","halb + 下一整点，Viertel 表一刻钟。"],
  "K-L03-W1-02": ["wie spät / wie viel Uhr 问现在几点，um wie viel Uhr 问约定时间。","um + 确切时刻　gegen + 大约时刻","von … bis … 表起止时间"],
  "K-L03-W2-01": ["am Morgen/Montag/Wochenende","in der Nacht","morgens/montags频率副词。"],
  "K-L03-W3-01": ["im + 月份或季节　am + 日期","年份可单独使用，也可用 im Jahr + 年份。"],
  "K-L04-G1-01": ["变位动词占第二个句子成分的位置。","主语、时间、地点或宾语等。","中性语序中常紧跟变位动词。"],
  "K-L04-G1-02": ["特殊疑问句 · 疑问成分 + 变位动词 + 其余成分","一般疑问句 · 变位动词 + 主语 + 其余成分","命令式通常以动词开头。"],
  "K-L04-G1-03": ["und 并列，oder 选择，aber 转折，denn 原因，sondern 否定后的纠正。","连接两个陈述主句时，连词不占后一个主句的首位，变位动词仍在第二位。","nicht …, sondern … 表纠正。nicht nur …, sondern auch … 表递进。"],
  "K-L04-G2-01": ["S 为主语，用第一格，与变位动词在人称和数上一致。","A 为第四格宾语，由动词支配，问人用 wen，问物用 was。"],
  "K-L04-G2-02": ["sein、werden、bleiben 等可以接名词或形容词作表语。","名词表语用第一格，与主语指同一对象。"],
  "K-L04-G2-03": ["表示去向或来源的方向补足语。","动词所要求的地点、时长等状态补足语。","先判断动词的意思是否需要这个成分才能完整，再看它表示方向还是状态。"],
  "K-L04-G3-01": ["S–V 表示主语和谓语。","S–V–A 接第四格宾语，S–V–N / Adj 接名词或形容词补足语。","S–V–Dir 接方向补足语，S–V–Sit 接状态补足语。"],
  "K-L04-G3-02": ["主语问人用 wer，第四格问人用 wen，第三格问人用 wem。问事物用 was（第一、四格）。","wo 问位置，wohin 问去向，woher 问来源。","wann 问时间点，wie lange 问时长。","wie viel + 不可数名词，wie viele + 可数名词复数。","变位动词随主语的人称和数变化。","介词 + *wen*（A）或 *wem*（D），回答用原介词 + 相应格的人称代词或名词。","常用 *wo(r)-* + 介词提问，*da(r)-* + 介词指代。介词以元音开头时加 r。"],
  "K-L04-W1-01": ["名词大写，动词随主语变位。","形容词修饰名词时通常有词尾，作表语或修饰动作时通常不变格。"],
  "K-L05-G1-01": ["möchten 表愿望或礼貌请求，可接名词或不定式。","ich möchte　du möchtest　er / sie / es möchte","wir möchten　ihr möchtet　sie / Sie möchten","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L05-G1-02": ["müssen 表必须，nicht müssen 表不必。","ich muss　du musst　er / sie / es muss","wir müssen　ihr müsst　sie / Sie müssen","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L05-G1-03": ["情态动词变位，实义动词以不带 zu 的不定式置于句末。","一般疑问句中情态动词居首，特殊疑问句中紧跟疑问成分。实义动词在句末。"],
  "K-L05-G2-01": ["für + 第四格 · 对象、目的、用途或预定时长","für wen 问人，wofür 问事物或目的。","bis、durch、für、gegen、ohne、um、entlang。表“沿着”时，课堂用法为第四格名词 + *entlang*。bis 与另一介词连用时看后一个介词。","指人保留介词和人称代词，指事物常用 da(r)- + 介词。"],
  "K-L05-G3-01": ["welch- 询问选择，dies- 指明对象。两者用定冠词型词尾。","阳 / 阴 / 中 / 复","第一格 · -er / -e / -es / -e","第四格 · -en / -e / -es / -e","阳 / 阴 / 中 / 复 · *-em* / *-er* / *-em* / *-en*"],
  "K-L05-G3-02": ["独立使用指向已明确名词","第四格阳性 den。"],
  "K-L05-G4-01": ["kein- 否定带不定冠词或零冠词的名词。","词尾受名词的性、数、格支配，有复数形式。"],
  "K-L05-G4-03": ["肯定回答用 ja，否定回答用 nein。","反驳否定用 *doch*，确认否定用 *nein*。"],
  "K-L05-G4-02": ["只否定某个成分时，通常放在该成分前。否定整句时通常靠后，但在句末的不定式、可分前缀或第二分词之前。","*nicht mehr* 表示不再。"],
  "K-L05-W1-01": ["千位 + tausend + 百位 + hundert + 余数","百以下的非整十两位数仍用「个位 + und + 十位」。","小于一百万的整数通常连写。"],
  "K-L05-W2-01": ["was / wie viel + kosten 问价格，动词随商品的单复数变化。","价格 · Euro / Cent　单价 · je / pro","数量与重量 · ein Stück / ein Liter / ein Kilo"],
  "K-L06-G1-01": ["können 表能力、可能性，也可用于请求。","ich kann　du kannst　er / sie / es kann","wir können　ihr könnt　sie / Sie können","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L06-G1-02": ["wollen 表明确意愿或打算，礼貌表达愿望常用 möchten。","ich will　du willst　er / sie / es will","wir wollen　ihr wollt　sie / Sie wollen","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L06-G1-03": ["mögen 表喜好，可直接接第四格名词。","ich mag　du magst　er / sie / es mag","wir mögen　ihr mögt　sie / Sie mögen","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L06-G1-04": ["können 表能力，wollen 表意愿，mögen 表喜好，möchten 表愿望，müssen 表必要。","实义动词以不定式置于句末。语境明确时可省略。","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L06-G2-01": ["ich → mich　du → dich　er → ihn　sie → sie　es → es","wir → uns　ihr → euch　sie → sie　Sie → Sie"],
  "K-L06-G3-01": ["陈述句 · 变位动词第二位，前缀置于句末。","一般疑问句 · 变位动词第一位，前缀置于句末。","常见可分前缀 · an-, auf-, ein-, mit-, vor-, zurück-","etw. (A) vorhaben，jdn. zu etw. (D) einladen","jdn. abholen，etw. (A) ausmachen"],
  "K-L06-G3-02": ["带情态时可分动词完整不定式置于句末。"],
  "K-L06-G3-03": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an","fernsehen → sieht fern　mitnehmen → nimmt mit","一般疑问句中变位动词置首，可分前缀留在句末。"],
  "K-L06-W1-01": ["复合名词最后一个名词决定词性、复数形式和核心含义。","前面的成分限定词义，成分间可有 -s-、-n- 等连接成分。","很多是阴性，复数加 *-n*。也有阳性弱变化名词，如 der Junge、der Kollege。"],
  "K-L06-W3-01": ["zum Frühstück　zu Mittag essen　zu Abend essen","点餐 · möchten + 第四格　偏好 · gern + 动词","结账 · zahlen / bezahlen　分开付 · getrennt　一起付 · zusammen"],
  "K-L07-G1-01": ["ich → mir　du → dir　er → ihm　sie → ihr　es → ihm","wir → uns　ihr → euch　sie → ihnen　Sie → Ihnen"],
  "K-L07-G2-01": ["wem 问第三格的人。","helfen / danken / gefallen / gehören / schmecken / passen / fehlen / gratulieren + D","passen、gefallen、fehlen、schmecken 等按第一格主语变位。感受者用 jdm.，即使放在句首也不控制变位。","jdm. antworten · 回答某人，etw. (A) beantworten · 回答某个问题。"],
  "K-L07-G2-02": ["es geht jdm. gut / schlecht","jdm. Spaß machen · 给某人带来乐趣。jdm. auf die Nerven gehen · 使某人心烦","jdm. ist langweilig · 某人觉得无聊。etw. ist jdm. zu + 形容词 · 某人觉得某事太……","passen、gefallen、fehlen、schmecken 等按第一格主语变位。感受者用 jdm.，即使放在句首也不控制变位。"],
  "K-L07-G3-01": ["阳 / 阴 / 中 / 复","第三格定冠词 · dem / der / dem / den","第三格不定冠词 · einem / einer / einem / —"],
  "K-L07-G3-02": ["阳 / 阴 / 中 / 复 · -em / -er / -em / -en","meinem / meiner / meinem / meinen","keinem / keiner / keinem / keinen","加词尾时通常用 *eur-*，如 eure、euren、eurem、eurer。","先按所属者选词干，再按所修饰名词的性、数、格选词尾。"],
  "K-L07-G3-03": ["第三格复数的名词通常加 *-n*。复数已以 -n、-s 结尾时不再加。其他形式按名词变格处理。"],
  "K-L07-G4-01": ["陪同/工具/交通方式","mit wem 问人，womit 问工具。","介词 + *wen*（A）或 *wem*（D），回答用原介词 + 相应格的人称代词或名词。","常用 *wo(r)-* + 介词提问，*da(r)-* + 介词指代。介词以元音开头时加 r。","指人保留介词和人称代词，指事物常用 da(r)- + 介词。"],
  "K-L07-G5-01": ["在这类双宾语结构里，接受者用 jdm.，事物用 etw. (A)。是否能省略接受者取决于动词和语境。"],
  "K-L07-G5-02": ["中性语序通常先 D 后 A。","非重读人称代词一般在名词之前。","先 A 后 D。","变换语序不会改变宾语的格。接受者和事物各用什么格，先看动词配价。"],
  "K-L07-W1-01": ["eigentlich 表「其实」，也可缓和提问语气。","jdm. zum Geburtstag gratulieren","jdm. alles Gute wünschen","爱好 · gern + 动词，am liebsten 表最喜欢","Schach spielen，Karten spielen","Sport treiben / machen，am Computer sitzen","mit etw. (D) aufhören"],
  "K-L07-X-01": ["jemand / niemand","A 为 jemanden / niemanden，D 为 jemandem / niemandem。也可以不加词尾。"],
  "K-L08-G1-01": ["时间状语回答 wann/wie lange/bis wann/von wann bis wann","不属于该动词所需的配价。"],
  "K-L08-G1-02": ["自由地点说明语回答 wo，补充动作发生的地点。","由动词本身要求的地点成分归为地点补足语 Sit_l。"],
  "K-L08-G2-01": ["am + 星期、日期、周末或多数日段","im + 月份、季节，im Jahr + 年份","in der Nacht"],
  "K-L08-G2-02": ["vor + 第三格 · 某事之前，或距今多久以前","nach + 第三格 · 某事之后","in + 第三格时间段 · 从现在起多久以后"],
  "K-L08-G2-03": ["zu + D 常表示去某人处、参加活动或前往机构。","zum = zu dem，zur = zu der。","zu Hause 表在家，nach Hause 表回家。"],
  "K-L08-G2-04": ["nach + 无冠词的国名、城市名、洲名，也可接方向词。","nach + D 表在……之后或按照……。表示依据时也可后置，如 meiner Meinung nach。","表示进入时用 *in + A*。阴性或复数用 in die，阳性用 in den。","in die Schweiz / Türkei / Slowakei / Mongolei，in die USA / Niederlande / Philippinen，in den Iran / Irak / Sudan（按带冠词用法）。","nach Norden / Süden / Osten / Westen，nach links / rechts / oben / unten","nach Hause"],
  "K-L08-G2-05": ["从内部出来、表示籍贯或材料，接 D。","来自某人、某场所或某项活动，接 D。","vom = von dem。"],
  "K-L08-G2-06": ["bei + D 表在某人处、在某机构、在附近或在某项活动中。","beim = bei dem。人称代词前不加冠词，如 bei mir。"],
  "K-L08-G2-07": ["in + D 常指内部，an + D 常指边缘、接触面或所在机构。","im = in dem，am = an dem。阴性第三格如 an der Universität。"],
  "K-L08-G2-08": ["ab + D · 从某个起点起　seit + D · 从过去持续到现在","außer + D · 除……以外　gegenüber + D · 在……对面","ab、aus、außer、bei、mit、nach、seit、von、zu、gegenüber。","名词前后都可用。搭配人称代词时常后置，如 mir gegenüber。"],
  "K-L08-G2-09": ["im=in dem, am=an dem, beim=bei dem, vom=von dem, zum=zu dem, zur=zu der","定指强调时不一定缩合。"],
  "K-L08-G2-10": ["aus + 第三格 · 行为的内在动机，常带有主动选择。","vor + 第三格 · 情绪或身体感受引发的直接反应，常不由自主。"],
  "K-L08-G3-04": ["bis 表终点，常无冠词","bis zu +D/bis an 等组合由后介词支配。","bis、durch、für、gegen、ohne、um、entlang。表“沿着”时，课堂用法为第四格名词 + *entlang*。bis 与另一介词连用时看后一个介词。"],
  "K-L08-G3-01": ["in + 第四格表示进入新空间。","阳性 · in den / in einen　阴性 · in die / in eine","中性 · ins / in ein　复数 · in die","表示进入时用 *in + A*。阴性或复数用 in die，阳性用 in den。","in die Schweiz / Türkei / Slowakei / Mongolei，in die USA / Niederlande / Philippinen，in den Iran / Irak / Sudan（按带冠词用法）。"],
  "K-L08-G3-02": ["*um* + 准确时刻，*gegen* + 大约时刻或临近的时段。"],
  "K-L08-G3-03": ["für 表目的/归属/计划持续期","für immer。"],
  "K-L08-G3-05": ["durch 穿过、经由","gegen 碰撞、反对、朝向。","bis、durch、für、gegen、ohne、um、entlang。表“沿着”时，课堂用法为第四格名词 + *entlang*。bis 与另一介词连用时看后一个介词。"],
  "K-L08-G3-06": ["um + 第四格 · 环绕、转弯","第四格名词 + entlang · 沿着","bis、durch、für、gegen、ohne、um、entlang。表“沿着”时，课堂用法为第四格名词 + *entlang*。bis 与另一介词连用时看后一个介词。"],
  "K-L08-G3-07": ["ohne + A 表示没有、不带。mit + D 表示带有、和……一起。","人用 ohne jdn.，事物用 ohne etw. (A)。","bis、durch、für、gegen、ohne、um、entlang。表“沿着”时，课堂用法为第四格名词 + *entlang*。bis 与另一介词连用时看后一个介词。"],
  "K-L08-G4-01": ["时间、地点、主语、宾语等都可前置。陈述主句中的变位动词仍在第二位。","中性语序中，主语通常紧跟变位动词。"],
  "K-L08-G4-02": ["非强调语序中，时间通常先于方式和地点。","非重读人称代词通常较靠前，语序也受信息重点影响。"],
  "K-L08-T-02": ["Stichpunkte notieren · 记关键词","eine Dialogskizze machen · 拟对话提纲","Redemittel sammeln · 收集表达方式","Wörter im Kontext lernen · 结合语境学词","das Gelernte anwenden · 运用所学"],
  "K-L08-T-01": ["jdn. fragen / besuchen / kennen，etw. (A) anwenden","jdm. glauben，etw. (A) glauben，etw. gehört jdm.","an jdn./etw. (A) denken，Angst vor jdm./etw. (D) haben","einen Brief an jdn. schreiben，jdn. zu etw. (D) einladen","etw. (A) vorbereiten，sich auf etw. (A) vorbereiten","介词 + *wen*（A）或 *wem*（D），回答用原介词 + 相应格的人称代词或名词。","常用 *wo(r)-* + 介词提问，*da(r)-* + 介词指代。介词以元音开头时加 r。","方括号表示可省略的成分，斜杠分隔可替换的形式。"],
  "K-L08-T-03": ["es gibt+A 表有","in+时间段表多久以后","seit+D表持续","nach+D表某事件之后。"],
  "K-L08-W1-01": ["das + Infinitiv","大写、通常中性且无复数","beim = bei dem（做…时），zum = zu dem（为了/去做…）。"],
  "K-L08-W3-01": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。","许多表示人的阳性 -er 名词复数不加词尾，部分会变音。第三格复数通常再加 *-n*。","dem Student*en* / den Student*en*，dem Junge*n* / den Junge*n*。"],
  "K-L08-W3-02": ["der Herr – den/dem Herrn（复 Herren）","der Name – den/dem Namen","das Herz – das Herz, dem Herzen。"],
  "K-L09-G1-01": ["an / auf / hinter / in / neben / über / unter / vor / zwischen","wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。","wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "K-L09-G1-02": ["an + 第三格 · 紧靠表面或边缘","an + 第四格 · 移到边上或贴到表面"],
  "K-L09-G1-03": ["auf + 第三格 · 表面接触或承托","auf + 第四格 · 放到表面上"],
  "K-L09-G1-04": ["hinter + 第三格 · 在参照物后方","hinter + 第四格 · 移到后方"],
  "K-L09-G1-05": ["in + 第三格 · 在一个范围或容器内","in + 第四格 · 进入内部"],
  "K-L09-G1-06": ["neben + 第三格 · 在参照物旁边","neben + 第四格 · 移到旁边"],
  "K-L09-G1-07": ["über + 第三格 · 在上方，通常不接触","über + 第四格 · 移到上方"],
  "K-L09-G1-08": ["unter + 第三格 · 在下方或底下","unter + 第四格 · 移到下方"],
  "K-L09-G1-09": ["vor + 第三格 · 在参照物前方","vor + 第四格 · 移到前方"],
  "K-L09-G1-10": ["zwischen + 第三格 · 在多个参照物之间","zwischen + 第四格 · 移到其间"],
  "K-L09-G1-11": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。","放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。","坐下 · sich setzen + 目标"],
  "K-L09-G1-12": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。","schieben + 第四格宾语 + 方向补足语，表示推向目标。"],
  "K-L09-G1-13": ["im = in dem　ins = in das","am = an dem　ans = an das","位置用第三格，目标用第四格。第三格复数名词通常加 -n，已有 -n 或 -s 时不再加。"],
  "K-L09-G2-01": ["dürfen 表许可，nicht dürfen 表禁止。","ich darf　du darfst　er / sie / es darf","wir dürfen　ihr dürft　sie / Sie dürfen","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L09-G2-02": ["sollen 表转述要求、规定或建议，也可用于征求意见。","ich soll　du sollst　er / sie / es soll","wir sollen　ihr sollt　sie / Sie sollen","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L09-G2-03": ["können 能够　dürfen 获准　müssen 必须　sollen 应当","wollen 打算　mögen 喜欢　möchten 想要","情态动词变位，实义动词原形置于主句末尾。","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L09-G3-01": ["man 不定泛指，限定动词第三人称单数，不能用 man 作A或D","对应 einen/einem。"],
  "K-L09-G3-02": ["阳 / 阴 / 中 · 单独代替已知名词","第一格 · einer / eine / eins","第四格 · einen / eine / eins","第三格 · einem / einer / einem","泛指复数可用 welche。"],
  "K-L09-G3-03": ["阳 / 阴 / 中 / 复","第一格 · keiner / keine / keins / keine","第四格 · keinen / keine / keins / keine","第三格 · keinem / keiner / keinem / keinen"],
  "K-L09-T-02": ["wohnen in + D　bei + D wohnen　seit + D","sich etwas teilen　in der Nähe + 第二格","名词前置后，变位动词仍在第二位。指示代词按所指名词的性、数及句中所需的格变化。"],
  "K-L09-W1-01": ["in der Stadt / auf dem Land / im Wohnheim / in einer WG wohnen","etwas + 形容词 + finden　jdm. gefallen","Recht haben　nach vorn　zum Schluss"],
  "K-L09-C26-M": ["dürfen 表许可，nicht dürfen 表禁止，nicht müssen 表不必。","sollen 转述要求，müssen 表必要，können 表能力或可能。","wollen 表意愿，möchten 用于委婉请求。","dass 从句 · 实义动词原形 + 变位情态动词","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L09-C26-U": ["禁止标语 · 动作 + verboten","泛指 · man darf … nicht + 不定式","敬称 · Sie dürfen … nicht + 不定式","敬称命令式 · Bitte + 动词 + Sie + nicht …，可分前缀置末。"],
  "K-L9-V15-W1–2-T-aa9fe5c": ["etw. schmeckt jdm.，etw. gefällt jdm.，jdm. etw. (A) kaufen","jdm. zu etw. (D) gratulieren","mit etw. (D) zufrieden sein，Kontakt mit jdm. haben"],
  "K-L9-V15-W1–2-T-5ee6bd5": ["bei + D ein Zimmer mieten　aus + D ausziehen","nach Hause 表回家，zu Hause 表在家。","sein 的敬称命令式 · seien Sie"],
  "K-L9-V15-T3-d9762fc": ["müssen 表必须，sollen 转达要求，nicht dürfen 表禁止。","ab + 时刻 表从该时刻起，vor + 时刻 表此前。","keinen Lärm machen　zweimal pro Woche","konnte、durfte、musste、sollte、wollte、mochte。第一、三人称单数同形。","喜欢用 *mochte*（mögen 的过去时）。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。"],
  "K-L10-V15-G1-f6874d5": ["现在完成时 · haben / sein 的现在时变位 + 第二分词（Partizip II）","ich / du / er, sie, es / wir / ihr / sie, Sie","haben → habe / hast / hat / haben / habt / haben","sein → bin / bist / ist / sind / seid / sind","hatte 和 war 是过去时。构成现在完成时时，助动词用现在时。"],
  "K-L10-V15-G1-b05c004": ["陈述句 · 首位成分 + 变位助动词 + … + 第二分词","一般疑问句 · 变位助动词 + 主语 + … + 第二分词","特殊疑问句 · 疑问成分 + 变位助动词 + … + 第二分词","wenn / dass 从句 · 从属连词 + 主语 + … + 第二分词 + 变位助动词","整个从句占主句第一位，逗号后紧接主句的变位动词。"],
  "K-L10-V15-G1-d985581": ["表示已经发生或完成的动作。","表示过去的行为对现在产生的影响。","在将来的时间或条件语境中，表示先于另一动作完成的事。"],
  "K-L10-V15-G2-9b05fec": ["及物动词带第四格宾语、反身动词和无人称天气动词通常用 haben。","没有位置或状态变化的持续活动通常也用 haben。"],
  "K-L10-V15-G2-76dca50": ["不及物动词表示位置转移或状态改变时常用 sein。","sein → ist gewesen　bleiben → ist geblieben　werden → ist geworden"],
  "K-L10-V15-G2-e86f9a1": ["fahren 表不及物的位移时用 sein，及物地驾驶某辆车时用 haben。","schlafen 表持续状态，用 haben。einschlafen / aufwachen 表状态改变，用 sein。"],
  "K-L10-V15-G3-3c8643d": ["普通规则动词 · ge- + 词干 + -t","去掉不定式词尾 -en 或 -n 得到词干。-eln 动词保留词干中的 -el。"],
  "K-L10-V15-G3-2009c29": ["规则动词的词干以 -d、-t 或部分难发音的辅音组合结尾，第二分词用 -et。","普通形式 · ge- + 词干 + -et"],
  "K-L10-V15-G4-0c12aba": ["可分前缀 + ge- + 基本动词的分词词干 + -t / -et / -en","基本动词本身不带 ge- 时，组合后也不插入 ge-。"],
  "K-L10-V15-G5-aaacc24": ["不可分前缀 · be-, emp-, ent-, er-, ge-, miss-, ver-, zer-","分词开头不另加 ge-，词尾按动词类型变化。","wiederholen 取「复习、重复」义时不可分。"],
  "K-L10-V15-G5-ef613e8": ["外来动词的重读词尾 -ieren 变成 -iert。","第二分词不加 ge-。"],
  "K-L10-V15-G6-3a92324": ["强变化动词的第二分词以 -en 结尾，词干元音可能变化。","lesen → gelesen　essen → gegessen","schreiben → geschrieben　bitten → gebeten","finden → gefunden　sprechen → gesprochen"],
  "K-L10-V15-G6-9c0faa9": ["混合变化动词改变词干，第二分词用 -t。","bringen → gebracht　denken → gedacht","wissen → gewusst　kennen → gekannt"],
  "K-L10-V15-G6-f64dc20": ["及物，表示把物品挂起来 · hängen → hat gehängt","不及物，表示物品处于悬挂状态 · hängen → hat gehangen"],
  "K-L10-V15-Ü4-e681f4e": ["助动词与第一格主语的人称和数一致。","etw. schmeckt jdm.，jdm. etw. (A) schenken，einen Ausflug machen","bezahlen → bezahlt　hören → gehört　machen → gemacht"],
  "动词支配格 · glauben / fragen": ["jdm. glauben · 相信某人","jdn. fragen · 询问某人"],
  "动词支配格 · besuchen": ["jdn. / etwas besuchen · 拜访或参观，接第四格。"],
  "动词支配格 · gehören": ["jdm. gehören · 属于某人，所有者用第三格。"],
  "动词支配格 · fragen": ["jdn. fragen · 问某人","nach + D fragen · 打听某事"],
  "动词支配格 · kennen": ["jdn. / etwas kennen · 认识或熟悉，接第四格。"],
  "固定搭配 · mit dem Fahrrad": ["mit + D 表交通方式。","mit dem Fahrrad fahren"],
  "固定搭配 · sprechen": ["du / er, sie, es","sprechen → sprichst / spricht"],
  "固定搭配 · einladen": ["jdn. zu + D einladen · 邀请某人参加活动","einladen → lädt … ein"],
  "地点表达 · an der Universität": ["an + D 表机构所在地。","an der Universität studieren"],
  "地点表达 · in die Vorlesung": ["in + A 表进入的目标。","in die Vorlesung gehen"],
  "固定表达 · zu Abend essen": ["zu Mittag essen　zu Abend essen　zum Frühstück"],
  "出行表达 · nach Amerika": ["nach + 无冠词地名　in + 第四格带冠词国名"],
  "bis · 时间/地点终点": ["bis 表终点，常无冠词","bis zu +D/bis an 等组合由后介词支配。"],
  "für · 为了/给": ["für + 第四格 · 对象、目的、用途或预定时长","für wen 问人，wofür 问事物或目的。"],
  "gegen · 朝向/反对": ["gegen + 第四格 · 朝向、碰撞或反对","gegen + 时刻 · 大约"],
  "gegen · 反对": ["gegen + 第四格 · 朝向、碰撞或反对","gegen + 时刻 · 大约"],
  "gegen · 大约时间": ["gegen + 第四格 · 朝向、碰撞或反对","gegen + 时刻 · 大约"],
  "ohne · 没有": ["ohne + 第四格 · 没有、缺少"],
  "um · 环绕/拐过": ["um + 第四格 · 环绕、拐过","um + 时刻 · 在准确时间"],
  "durch · 穿过": ["durch + 第四格 · 从内部穿过、经由"],
  "entlang · 沿着": ["第四格名词 + entlang · 沿着"],
  "ab · 从……起": ["ab + 第三格 · 从某时或某地起"],
  "aus · 来自内部": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "aus · 材料": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "aus · 来源/时期": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "außer · 除了": ["außer + 第三格 · 除……以外"],
  "bei · 在某人处": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "bei · 在某地附近": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "bei · 在某机构工作": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "bei · 情境/活动": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "mit · 和某人一起": ["mit + 第三格 · 陪同、交通方式、工具或配料","mit wem 问人，womit 问工具。"],
  "mit · 交通工具": ["mit + 第三格 · 陪同、交通方式、工具或配料","mit wem 问人，womit 问工具。"],
  "mit · 连同/配料": ["mit + 第三格 · 陪同、交通方式、工具或配料","mit wem 问人，womit 问工具。"],
  "nach · 前往国家": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "in die · 前往带冠词国家": ["in + 第四格 · 前往带冠词的国名","阴性单数与复数均用 in die。"],
  "nach · 方向": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · 在……之后": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · 按照/依照": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "nach · nach Hause": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "seit · 自从/持续至今": ["seit + 第三格 · 过去开始并持续到现在，德语常用现在时。"],
  "von · 从……来": ["von + 第三格 · 来自某人、某处或活动","von … bis … · 从……到……"],
  "zu · 去某人那里": ["往人、活动、机构","zum=zu dem，zur=zu der","zu Hause 为固定静态表达。"],
  "zu · 去某个机构": ["往人、活动、机构","zum=zu dem，zur=zu der","zu Hause 为固定静态表达。"],
  "zu · 目的/活动": ["往人、活动、机构","zum=zu dem，zur=zu der","zu Hause 为固定静态表达。"],
  "gegenüber · 在……对面": ["gegenüber + 第三格 · 在……对面","搭配人称代词时，通常用第三格代词 + gegenüber。"],
  "gegenüber · 与代词连用": ["gegenüber + 第三格 · 在……对面","搭配人称代词时，通常用第三格代词 + gegenüber。"],
  "an · 静态位置": ["an + 第三格 · 紧靠表面或边缘","an + 第四格 · 移到边上或贴到表面"],
  "an · 方向/目标": ["an + 第三格 · 紧靠表面或边缘","an + 第四格 · 移到边上或贴到表面"],
  "auf · 静态位置": ["auf + 第三格 · 表面接触或承托","auf + 第四格 · 放到表面上"],
  "auf · 方向/目标": ["auf + 第三格 · 表面接触或承托","auf + 第四格 · 放到表面上"],
  "hinter · 静态位置": ["hinter + 第三格 · 在参照物后方","hinter + 第四格 · 移到后方"],
  "hinter · 方向/目标": ["hinter + 第三格 · 在参照物后方","hinter + 第四格 · 移到后方"],
  "in · 静态位置": ["in + 第三格 · 在一个范围或容器内","in + 第四格 · 进入内部"],
  "in · 方向/目标": ["in + 第三格 · 在一个范围或容器内","in + 第四格 · 进入内部"],
  "neben · 静态位置": ["neben + 第三格 · 在参照物旁边","neben + 第四格 · 移到旁边"],
  "neben · 方向/目标": ["neben + 第三格 · 在参照物旁边","neben + 第四格 · 移到旁边"],
  "über · 静态位置": ["über + 第三格 · 在上方，通常不接触","über + 第四格 · 移到上方"],
  "über · 方向/目标": ["über + 第三格 · 在上方，通常不接触","über + 第四格 · 移到上方"],
  "unter · 静态位置": ["unter + 第三格 · 在下方或底下","unter + 第四格 · 移到下方"],
  "unter · 方向/目标": ["unter + 第三格 · 在下方或底下","unter + 第四格 · 移到下方"],
  "vor · 静态位置": ["vor + 第三格 · 在参照物前方","vor + 第四格 · 移到前方"],
  "vor · 方向/目标": ["vor + 第三格 · 在参照物前方","vor + 第四格 · 移到前方"],
  "zwischen · 静态位置": ["zwischen + 第三格 · 在多个参照物之间","zwischen + 第四格 · 移到其间"],
  "zwischen · 方向/目标": ["zwischen + 第三格 · 在多个参照物之间","zwischen + 第四格 · 移到其间"],
  "sitzen / sich setzen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。","放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。","坐下 · sich setzen + 目标"],
  "stehen / stellen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。","放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。","坐下 · sich setzen + 目标"],
  "liegen / legen": ["位置 · stehen / liegen / sitzen + 地点，双向介词接第三格。","放置 · stellen / legen + 第四格宾语 + 目标，双向介词接第四格。","坐下 · sich setzen + 目标"],
  "bleiben · 保持状态": ["bleiben 表停留，双向介词描述所在位置时接第三格。"],
  "hängen · 静态状态": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。","schieben + 第四格宾语 + 方向补足语，表示推向目标。","wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。"],
  "hängen · 放置动作": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。","schieben + 第四格宾语 + 方向补足语，表示推向目标。","wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "stecken · 静态状态": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。","schieben + 第四格宾语 + 方向补足语，表示推向目标。","wo · 第三格，描述已存在的空间关系，包括在同一范围内活动。"],
  "stecken · 放入动作": ["hängen / stecken 既可表示所在位置，也可表示把物品放到目标位置。","schieben + 第四格宾语 + 方向补足语，表示推向目标。","wohin · 第四格，表示建立新的空间关系或到达目标。"],
  "Ü5.1 · bei": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "Ü5.1 · Von": ["von + 第三格 · 来自某人、某处或活动","von … bis … · 从……到……"],
  "Ü5.1 · zur": ["zu der → zur，表前往阴性目标。"],
  "Ü5.1 · vor": ["vor + 第三格 · 在某时之前"],
  "Ü5.1 · aus": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "Ü5.1 · mit": ["mit + 第三格 · 陪同、交通方式、工具或配料","mit wem 问人，womit 问工具。"],
  "Ü5.1 · von": ["von + 第三格 · 来自某人、某处或活动","von … bis … · 从……到……"],
  "Ü5.1 · nach": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "Ü5.1 · zu": ["往人、活动、机构","zum=zu dem，zur=zu der","zu Hause 为固定静态表达。"],
  "Ü5.1 · zum": ["zu dem → zum，表前往阳性或中性目标。"],
  "Ü5.1 · vom": ["von dem → vom，表来源。"],
  "Ü5.2 · nach": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "Ü5.2 · zu": ["往人、活动、机构","zum=zu dem，zur=zu der","zu Hause 为固定静态表达。"],
  "Ü5.2 · an": ["an + 第三格 · 机构所在地","an der Universität"],
  "Ü5.2 · mit": ["mit + 第三格 · 陪同、交通方式、工具或配料","mit wem 问人，womit 问工具。"],
  "Ü5.2 · aus": ["aus + 第三格 · 从内部出来、来自某地或某时期、由某材料制成"],
  "Ü5.2 · in": ["in + D · 所在地点　in + A · 进入某地","in der Nähe + 第二格 · 在……附近"],
  "Ü5.2 · Am": ["an dem → am，常搭配星期、周末或日段。"],
  "Ü5.2 · bei": ["bei + 第三格 · 在某人处、某地附近、某机构任职或进行某项活动","bei dem → beim"],
  "Ü5.2 · zur": ["zu der → zur，表前往阴性目标。"],
  "Ü5.2 · In": ["in + D · 所在地点　in + A · 进入某地","in der Nähe + 第二格 · 在……附近"],
  "Ü5.2 · Nach": ["nach + 无冠词地名，nach Hause，nach vorn","nach + 第三格也可表时间先后。表「依照」时可后置，常用 meiner Meinung nach。"],
  "练习纸 · durch": ["durch + 第四格 · 从内部穿过、经由"],
  "练习纸 · für": ["für + 第四格 · 对象、目的、用途或预定时长","für wen 问人，wofür 问事物或目的。"],
  "练习纸 · bis": ["bis 表终点，常无冠词","bis zu +D/bis an 等组合由后介词支配。"],
  "练习纸 · Durch": ["durch + 第四格 · 从内部穿过、经由"],
  "练习纸 · um": ["um + 第四格 · 环绕、拐过","um + 时刻 · 在准确时间"],
  "练习纸 · Bis": ["bis 表终点，常无冠词","bis zu +D/bis an 等组合由后介词支配。"],
  "练习纸 · gegen": ["gegen + 第四格 · 朝向、碰撞或反对","gegen + 时刻 · 大约"],
  "练习纸 · ohne": ["ohne + 第四格 · 没有、缺少"],
  "练习纸 · entlang": ["第四格名词 + entlang · 沿着"],
  "搭配 · um": ["um + 第四格 · 环绕、拐过","um + 时刻 · 在准确时间"],
  "搭配 · über": ["mit + D über + A reden · 与某人谈论某事"],
  "搭配 · für": ["für + 第四格 · 对象、目的、用途或预定时长","für wen 问人，wofür 问事物或目的。"],
  "语序 · 陈述句": ["限定动词第二句法成分位","首位可为 S/时间/地点/宾语","S 若非首位通常紧跟 V。"],
  "搭配 · 可分离动词": ["主句中变位动词居第二位，可分前缀置末。","jdm. zuhören　etwas mitnehmen　etwas vorbereiten　etwas zurückbringen"],
  "搭配 · verbinden": ["etwas mit + D verbinden · 把某物与另一物相连"],
  "搭配 · 弱变化": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。","der Herr → den / dem Herrn"],
  "搭配 · gegen": ["gegen + 第四格 · 朝向、碰撞或反对","gegen + 时刻 · 大约"],
  "Dativ动词 · passen": ["jdm. passen · 合某人的身或适合某人"],
  "Dativ动词 · gefallen": ["jdm. gefallen · 让某人喜欢，受喜爱的对象作主语。"],
  "Dativ动词 · danken": ["jdm. für + A danken · 因某事感谢某人"],
  "Dativ动词 · fehlen": ["jdm. fehlen · 让某人想念或为某人所缺"],
  "Dativ动词 · helfen": ["du / er, sie, es","helfen → hilfst / hilft"],
  "Dativ动词 · schmecken": ["jdm. schmecken · 合某人的口味，食物作主语。"],
  "Dativ动词 · gratulieren": ["jdm. zu + D gratulieren · 为某事祝贺某人"],
  "Dativ动词 · Es geht": ["es geht + 第三格 + gut / schlecht · 表示某人的近况"],
  "Dativ动词 · Spaß machen": ["jdm. Spaß machen · 使某人感到有趣"],
  "Dativ动词 · langweilig": ["第三格 + sein + langweilig · 某人感到无聊"],
  "Dativ动词 · auf die Nerven gehen": ["jdm. auf die Nerven gehen · 令某人心烦"],
  "Dativ动词 · trainieren": ["jdn. trainieren · 训练某人，受训者用第四格。"],
  "Dativ动词 · wünschen": ["jdm. etwas wünschen · 第三格表示接受者，第四格表示祝愿的内容。"],
  "人称代词 · ich": ["第一格 → 第四格 → 第三格","ich → mich → mir"],
  "人称代词 · du": ["第一格 → 第四格 → 第三格","du → dich → dir"],
  "人称代词 · er": ["第一格 → 第四格 → 第三格","er → ihn → ihm"],
  "人称代词 · sie (Sg.)": ["第一格 → 第四格 → 第三格","sie (Sg.) → sie → ihr"],
  "人称代词 · es": ["第一格 → 第四格 → 第三格","es → es → ihm"],
  "人称代词 · wir": ["第一格 → 第四格 → 第三格","wir → uns → uns"],
  "人称代词 · ihr": ["第一格 → 第四格 → 第三格","ihr → euch → euch"],
  "人称代词 · sie (Pl.)": ["第一格 → 第四格 → 第三格","sie (Pl.) → sie → ihnen"],
  "人称代词 · Sie": ["第一格 → 第四格 → 第三格","Sie → Sie → Ihnen"],
  "人称代词 · wer": ["第一格 → 第四格 → 第三格","wer → wen → wem"],
  "双宾语 · geben": ["geben/schenken/zeigen/erklären/erzählen/empfehlen/wünschen/bringen：D接受者，A事物。","两个普通名词 D通常先A","一个代词通常在名词之前","两个非重读人称代词通常 A先D。"],
  "双宾语 · 支配格": ["geben/schenken/zeigen/erklären/erzählen/empfehlen/wünschen/bringen：D接受者，A事物。","两个普通名词 D通常先A","一个代词通常在名词之前","两个非重读人称代词通常 A先D。"],
  "冠词 · 定冠词": ["阳 / 阴 / 中 / 复","第三格定冠词 · dem / der / dem / den","第三格不定冠词 · einem / einer / einem / —"],
  "冠词 · 不定冠词": ["阳 / 阴 / 中 / 复","第三格定冠词 · dem / der / dem / den","第三格不定冠词 · einem / einer / einem / —"],
  "冠词 · 否定冠词": ["阳 / 阴 / 中 / 复 · -em / -er / -em / -en","meinem / meiner / meinem / meinen","keinem / keiner / keinem / keinen"],
  "物主 · ich": ["ich → mein-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · du": ["du → dein-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · er/es/man": ["er/es/man → sein-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · sie (Sg.)": ["sie (Sg.) → ihr-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · wir": ["wir → unser-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · ihr": ["ihr → euer- / eur-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · sie (Pl.)": ["sie (Pl.) → ihr-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "物主 · Sie": ["Sie → Ihr-","第三格词尾 · 阳 / 阴 / 中 / 复 → -em / -er / -em / -en"],
  "变位 · essen": ["du / er, sie, es","essen → isst / isst"],
  "变位 · helfen": ["du / er, sie, es","helfen → hilfst / hilft"],
  "变位 · empfehlen": ["du / er, sie, es","empfehlen → empfiehlst / empfiehlt"],
  "变位 · geben": ["du / er, sie, es","geben → gibst / gibt"],
  "变位 · sprechen": ["du / er, sie, es","sprechen → sprichst / spricht"],
  "变位 · lesen": ["du / er, sie, es","lesen → liest / liest"],
  "变位 · behalten": ["du / er, sie, es","behalten → behältst / behält"],
  "变位 · anfangen": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an","fernsehen → sieht fern　mitnehmen → nimmt mit","一般疑问句中变位动词置首，可分前缀留在句末。"],
  "变位 · fernsehen": ["第三人称单数 · einladen → lädt ein　anfangen → fängt an","fernsehen → sieht fern　mitnehmen → nimmt mit","一般疑问句中变位动词置首，可分前缀留在句末。"],
  "疑问词 · 格与介词": ["第三格问人用 wem，第四格问人用 wen。","mit wem 问同伴，womit 问工具。","helfen + D　besuchen + A"],
  "课堂词汇 · 搭配": ["anfangen / aufhören mit + D　denken an + A","zu Hause bleiben　Gitarre spielen　fernsehen　das Licht ausmachen"],
  "笔记补充 · 固定搭配": ["aus + 第三格 · 行为的内在动机，常带有主动选择。","vor + 第三格 · 情绪或身体感受引发的直接反应，常不由自主。","Angst haben vor + D　denken an + A　jdn. zu + D einladen","auf + A schreiben　etwas im Gedächtnis behalten　etwas aufschreiben","beim + 名词化不定式 · 在做某事时　zum + 名词化不定式 · 为了做某事","bei + D 表所在，zu + D 表目标。mit + 第三格复数，通常另加 -n。","jemand / niemand　nicht nur …, sondern auch …","etwas zu + D verbinden　etwas kostet + 价格"],
  "笔记补充 · 阳性弱变化": ["阳性弱变化名词除单数N以外通常 -n/-en：Student, Präsident, Junge, Kunde, Kollege, Mensch, Automat。","der Herr → den / dem Herrn"],
  "笔记补充 · Herz": ["der Herr – den/dem Herrn（复 Herren）","der Name – den/dem Namen","das Herz – das Herz, dem Herzen。"]
};
const prompts={
  "K-V-P-01": {"c":["熟人怎么称呼","敬称配什么动词形式","敬称如何拼写"]},
  "K-V-P-02": {"c":["询问姓名","说明来源","职业与身份"]},
  "K-V-P-03": {"c":["两位数的顺序","特殊数词","电话号码"]},
  "K-V-P-04": {"c":["住址和来源","年龄","职业与拥有"]},
  "K-L01-G1-01": {"c":["单数","复数与敬称","指代物品"],"t":["person"]},
  "K-L01-G2-01": {"c":["单数词尾","复数与敬称词尾"],"t":["base0","base3"]},
  "K-L01-G2-04": {"c":["人称顺序","sein","haben","heißen","kommen"],"t":["base0","base3"]},
  "K-L01-G2-02": {"c":["哪些词干要补 e","哪些人称补 e","词干示范"]},
  "K-L01-G2-03": {"c":["du 的特殊词尾","heißen、tanzen、übersetzen"]},
  "K-L01-G3-01": {"c":["du 的构成","ihr 与主语省略","sein 的两种形式","a / au 与 e 换音的区别"]},
  "K-L01-G3-02": {"c":["敬称命令","共同提议","特殊形式与语气"]},
  "K-L01-G4-01": {"c":["形式顺序","定冠词","不定冠词"],"t":["def","indef"]},
  "K-L01-G4-02": {"c":["复数定冠词","常见复数形式","词尾 -e 的名词","词尾 -er 的名词","无新增词尾的常见类型"]},
  "K-L01-W1-01": {"c":["哪些要大写","特殊字母","冠词变化的依据"]},
  "K-L02-G1-01": {"c":["哪些人称换音","nehmen","sprechen","essen"],"t":["stem0","stem3"]},
  "K-L02-G1-02": {"c":["哪些人称换音","lesen","sehen","empfehlen"],"t":["stem0","stem3"]},
  "K-L02-G1-03": {"c":["du 命令式是否换音","nehmen、sprechen、lesen","ihr 与 Sie","a / au 与 e 换音的区别"],"t":["stem0","stem3"]},
  "K-L02-G2-01": {"c":["定冠词","不定冠词","物主词词干","物主词与否定冠词的词尾","euer 的变化","如何选择物主冠词"],"t":["possN","possA","possD","neg"]},
  "K-L02-G2-02": {"c":["对主语提问","wer 与动词变位","介词后问人","介词后问事物"],"t":["person"]},
  "K-L02-G3-01": {"c":["定冠词","不定冠词","与第一格的区别"],"t":["def","indef"]},
  "K-L02-G3-03": {"c":["问人和问物","介词后问人","介词后问事物"],"t":["person"]},
  "K-L02-G3-02": {"c":["物主词词尾","mein-","kein-","euer 的变化","如何选择物主冠词"],"t":["possN","possA","possD","neg"]},
  "K-L02-G4-01": {"c":["哪些动词支配第四格","如何判断主语和宾语","问人和帮助人"]},
  "K-L02-W1-01": {"c":["denn","doch","领会或迟疑"]},
  "K-L03-G1-01": {"c":["哪些人称变音","fahren、schlafen","laufen、anfangen","a / au 与 e 换音的区别"],"t":["umlaut0","umlaut3"]},
  "K-L03-G2-01": {"c":["专有名词","职业、物质与复数"]},
  "K-L03-G3-01": {"c":["去向疑问词","无冠词地名与回家","人或机构","进入某处","有冠词的国名 · 去往","课件中的国名"]},
  "K-L03-G3-02": {"c":["aus","von"]},
  "K-L03-G4-01": {"c":["问法与常用动词","地点介词"]},
  "K-L03-G4-02": {"c":["时间、时长与截止","dauern 的补足语"]},
  "K-L03-W1-01": {"c":["正式读法","过几分与差几分","半点与一刻钟"]},
  "K-L03-W1-02": {"c":["当前时间和约定时间","准确和大致时刻","起止时刻"]},
  "K-L03-W2-01": {"c":["日段与星期","夜间","重复频率"]},
  "K-L03-W3-01": {"c":["月份、季节与日期","年份"]},
  "K-L04-G1-01": {"c":["变位动词的位置","首位可以放什么","主语不在首位时"]},
  "K-L04-G1-02": {"c":["特殊疑问句","一般疑问句","命令句"]},
  "K-L04-G1-03": {"c":["五个并列连词的含义","连词占不占首位","否定后的纠正与补充"]},
  "K-L04-G2-01": {"c":["S 的格与动词","A 及其问法"]},
  "K-L04-G2-02": {"c":["哪些动词接表语","名词表语的格"]},
  "K-L04-G2-03": {"c":["Dir","Sit","如何判断"]},
  "K-L04-G3-01": {"c":["基本结构","A、N、Adj","Dir 与 Sit"]},
  "K-L04-G3-02": {"c":["人与事物","空间","时间","数量","主谓一致","介词后问人","介词后问事物"],"t":["askWho","askWhat"]},
  "K-L04-W1-01": {"c":["名词与动词","形容词"]},
  "K-L05-G1-01": {"c":["语气与搭配","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L05-G1-02": {"c":["肯定与否定","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L05-G1-03": {"c":["陈述句中的句框","疑问句中的句框"],"t":["modal0","modal3","past0","past3"]},
  "K-L05-G2-01": {"c":["所支配的格与含义","问人和问物","课堂归纳 · 七个第四格介词","代词怎样替代介词宾语"]},
  "K-L05-G3-01": {"c":["两者的作用","形式顺序","第一格词尾","第四格词尾","第三格词尾"],"t":["def","dies","welch"]},
  "K-L05-G3-02": {"c":["独立指代","阳性第四格"],"t":["def","dies"]},
  "K-L05-G4-01": {"c":["否定什么","如何变格"],"t":["neg"]},
  "K-L05-G4-03": {"c":["肯定问句","否定问句"]},
  "K-L05-G4-02": {"c":["否定范围与位置","不再"]},
  "K-L05-W1-01": {"c":["千、百、余数","非整十数","如何拼写"]},
  "K-L05-W2-01": {"c":["问价与变位","价格与单价","数量与重量"]},
  "K-L06-G1-01": {"c":["含义与用法","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L06-G1-02": {"c":["意愿与礼貌程度","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L06-G1-03": {"c":["含义与宾语","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L06-G1-04": {"c":["区分五种情态","实义动词的位置与省略","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L06-G2-01": {"c":["单数","复数与敬称"],"t":["person"]},
  "K-L06-G3-01": {"c":["陈述句","一般疑问句","常见前缀","打算和邀请","接人和关掉电器"],"t":["split"]},
  "K-L06-G3-02": {"c":["前缀是否分开"],"t":["split"]},
  "K-L06-G3-03": {"c":["einladen、anfangen","fernsehen、mitnehmen","一般疑问句"],"t":["split"]},
  "K-L06-W1-01": {"c":["性、数和核心含义由谁决定","限定与连接成分","词尾 -e 的名词"]},
  "K-L06-W3-01": {"c":["三餐表达","点餐与偏好","结账"]},
  "K-L07-G1-01": {"c":["单数","复数与敬称"],"t":["person"]},
  "K-L07-G2-01": {"c":["对第三格的人提问","哪些动词支配第三格","谁决定动词变位","形式相近的动词"],"t":["dat"]},
  "K-L07-G2-02": {"c":["询问近况","乐趣与烦恼","感受与程度","谁决定动词变位"],"t":["dat"]},
  "K-L07-G3-01": {"c":["形式顺序","定冠词","不定冠词"],"t":["def","indef"]},
  "K-L07-G3-02": {"c":["词尾","mein-","kein-","euer 的变化","如何选择物主冠词"],"t":["possN","possA","possD","neg"]},
  "K-L07-G3-03": {"c":["什么时候加 -n"]},
  "K-L07-G4-01": {"c":["常见含义","问同伴与问工具","介词后问人","介词后问事物","代词怎样替代介词宾语"],"t":["askWho","askWhat"]},
  "K-L07-G5-01": {"c":["接受者与事物各用什么格"],"t":["double"]},
  "K-L07-G5-02": {"c":["两个名词","一个代词、一个名词","两个非重读代词","如何判断 D 和 A"],"t":["double"]},
  "K-L07-W1-01": {"c":["eigentlich","祝贺生日","表达祝愿","表达爱好","下棋与打牌","运动与电脑","停止某事"]},
  "K-L07-X-01": {"c":["第一格","第四格和第三格"],"t":["person"]},
  "K-L08-G1-01": {"c":["用什么提问","与动词的关系"]},
  "K-L08-G1-02": {"c":["自由地点说明语","地点补足语"]},
  "K-L08-G2-01": {"c":["am","im","夜间"]},
  "K-L08-G2-02": {"c":["在此之前或多久以前","在此之后","从现在起多久以后"]},
  "K-L08-G2-03": {"c":["常见目标","缩合","在家"]},
  "K-L08-G2-04": {"c":["去向与方向","时间和依据","有冠词的国名 · 去往","课件中的国名","方位和转向","回家"]},
  "K-L08-G2-05": {"c":["aus","von","缩合"]},
  "K-L08-G2-06": {"c":["常见情境","缩合与代词"]},
  "K-L08-G2-07": {"c":["如何选介词","常见形式"]},
  "K-L08-G2-08": {"c":["起点和持续","排除和相对位置","课堂归纳 · 常见第三格介词","gegenüber 的位置"]},
  "K-L08-G2-09": {"c":["六组缩合","何时保留原形"]},
  "K-L08-G2-10": {"c":["行为动机","不由自主的反应"]},
  "K-L08-G3-04": {"c":["表示终点","与其他介词组合","课堂归纳 · 七个第四格介词"]},
  "K-L08-G3-01": {"c":["何时用第四格","阳性与阴性","中性与复数","有冠词的国名 · 去往","课件中的国名"]},
  "K-L08-G3-02": {"c":["准确与大致时刻"]},
  "K-L08-G3-03": {"c":["常见含义","永久"]},
  "K-L08-G3-05": {"c":["穿过或经由","碰撞、反对或朝向","课堂归纳 · 七个第四格介词"]},
  "K-L08-G3-06": {"c":["环绕或转弯","沿着","课堂归纳 · 七个第四格介词"]},
  "K-L08-G3-07": {"c":["表示缺少","与代词连用","课堂归纳 · 七个第四格介词"]},
  "K-L08-G4-01": {"c":["句首和动词位置","主语位置"]},
  "K-L08-G4-02": {"c":["时间、方式、地点","代词与信息重点"]},
  "K-L08-T-02": {"c":["记关键词","拟对话提纲","收集表达","结合语境学词","运用所学"]},
  "K-L08-T-01": {"c":["问、拜访、认识、运用","相信与归属","想到与害怕","写信与邀请","准备","介词后问人","介词后问事物","符号"],"t":["askWho","askWhat"]},
  "K-L08-T-03": {"c":["表示存在","多久以后","持续至今","某事之后"]},
  "K-L08-W1-01": {"c":["构成","书写、词性与数","活动与目的"]},
  "K-L08-W3-01": {"c":["哪些格要加词尾","词尾 -er 的名词","第三格单复数对照"]},
  "K-L08-W3-02": {"c":["Herr","Name","Herz"]},
  "K-L09-G1-01": {"c":["九个双向介词","位置与范围内活动","目标与位置关系改变"]},
  "K-L09-G1-02": {"c":["所在位置","目标"]},
  "K-L09-G1-03": {"c":["所在位置","目标"]},
  "K-L09-G1-04": {"c":["所在位置","目标"]},
  "K-L09-G1-05": {"c":["所在位置","目标"]},
  "K-L09-G1-06": {"c":["所在位置","目标"]},
  "K-L09-G1-07": {"c":["所在位置","目标"]},
  "K-L09-G1-08": {"c":["所在位置","目标"]},
  "K-L09-G1-09": {"c":["所在位置","目标"]},
  "K-L09-G1-10": {"c":["所在位置","目标"]},
  "K-L09-G1-11": {"c":["位置动词","放置动词","坐下"]},
  "K-L09-G1-12": {"c":["两个双用动词","推向目标"]},
  "K-L09-G1-13": {"c":["in 的缩合","an 的缩合","格与复数词尾"]},
  "K-L09-G2-01": {"c":["许可与禁止","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L09-G2-02": {"c":["常见语气","单数","复数与敬称","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L09-G2-03": {"c":["能力、许可、必要和要求","意愿、喜好与愿望","句框","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L09-G3-01": {"c":["泛指主语与变位","第四格和第三格"]},
  "K-L09-G3-02": {"c":["独立用法","第一格","第四格","第三格","复数替代"],"t":["ein"]},
  "K-L09-G3-03": {"c":["形式顺序","第一格","第四格","第三格"],"t":["kein"]},
  "K-L09-T-02": {"c":["居住与时长","合住与附近","语序与指代"]},
  "K-L09-W1-01": {"c":["居住地点","表达评价","常用短语"]},
  "K-L09-C26-M": {"c":["允许、禁止、不必","要求、必要、能力","意愿与喜好","句框与变位","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L09-C26-U": {"c":["禁止标语","泛指","敬称陈述","敬称命令式"],"t":["modal0","modal3","past0","past3"]},
  "K-L9-V15-W1–2-T-aa9fe5c": {"c":["合口味、喜欢和购买","祝贺","满意与联系"],"t":["dat"]},
  "K-L9-V15-W1–2-T-5ee6bd5": {"c":["租房和搬出","回家和在家","敬称命令"]},
  "K-L9-V15-T3-d9762fc": {"c":["必须、要求和禁止","时刻限制","噪声与频率","情态动词的过去时","过去的“喜欢”和“想要”"],"t":["modal0","modal3","past0","past3"]},
  "K-L10-V15-G1-f6874d5": {"c":["完成时结构","人称顺序","haben","sein","haben 和 sein 的过去时"],"t":["base0","base3","was0","was3","perf"]},
  "K-L10-V15-G1-b05c004": {"c":["陈述句","一般疑问句","特殊疑问句","wenn / dass 从句","从句在前时主句怎么排"]},
  "K-L10-V15-G1-d985581": {"c":["已完成的事","对现在的影响","将来的先后关系"]},
  "K-L10-V15-G2-9b05fec": {"c":["常用 haben 的情形","持续性活动"]},
  "K-L10-V15-G2-76dca50": {"c":["常用 sein 的情形","三个常用特例"]},
  "K-L10-V15-G2-e86f9a1": {"c":["fahren 的两种用法","持续状态和状态改变"]},
  "K-L10-V15-G3-3c8643d": {"c":["构成","如何提取词干"],"t":["perf"]},
  "K-L10-V15-G3-2009c29": {"c":["哪些词干补 e","分词结构"],"t":["perf"]},
  "K-L10-V15-G4-0c12aba": {"c":["前缀与 ge- 的位置","基本动词没有 ge- 时"],"t":["perf"]},
  "K-L10-V15-G5-aaacc24": {"c":["常见不可分前缀","如何构成分词","wiederholen"],"t":["perf"]},
  "K-L10-V15-G5-ef613e8": {"c":["特殊词尾","是否加 ge-"],"t":["perf"]},
  "K-L10-V15-G6-3a92324": {"c":["词干与词尾","lesen、essen","schreiben、bitten","finden、sprechen"],"t":["perf"]},
  "K-L10-V15-G6-9c0faa9": {"c":["词干与词尾","bringen、denken","wissen、kennen"],"t":["perf"]},
  "K-L10-V15-G6-f64dc20": {"c":["挂起的动作","悬挂的状态"]},
  "K-L10-V15-Ü4-e681f4e": {"c":["助动词变位","常见搭配","三个分词"],"t":["perf"]}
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
  groups.get(q.sectionId).push({key:k,title:q.point,unit:q.unit,lines});
 }
 return [...groups].map(([id,items])=>({title:sectionLabel(getSection(id)),unit:items[0].unit,items}));
}
// Rows use the same gender order throughout. Asterisks mark the form to stress after reveal.
const tables={};
function table(id,title,cols,rows){tables[id]={title,cols,rows};}
const pron=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
function verbs(id,title,data,highlight=[]){
 const rows=Object.entries(data).map(([v,forms])=>[v,...forms.split(' ')]);
 for(const [i,people] of [[0,'单数'],[3,'复数与敬称']]){
  table(id+i,title+' · '+people,['人称',...pron.slice(i,i+3)],rows.map(r=>[r[0],...r.slice(i+1,i+4).map((x,j)=>highlight.includes(i+j)?'*'+x+'*':x)]));
 }
}
verbs('base','现在时',{sein:'bin bist ist sind seid sind',haben:'habe hast hat haben habt haben',heißen:'heiße heißt heißt heißen heißt heißen',kommen:'komme kommst kommt kommen kommt kommen'},[1,2]);
verbs('stem','换音动词',{essen:'esse isst isst essen esst essen',helfen:'helfe hilfst hilft helfen helft helfen',nehmen:'nehme nimmst nimmt nehmen nehmt nehmen',geben:'gebe gibst gibt geben gebt geben',sprechen:'spreche sprichst spricht sprechen sprecht sprechen',empfehlen:'empfehle empfiehlst empfiehlt empfehlen empfehlt empfehlen',lesen:'lese liest liest lesen lest lesen',sehen:'sehe siehst sieht sehen seht sehen'},[1,2]);
verbs('umlaut','变音动词',{fahren:'fahre fährst fährt fahren fahrt fahren',schlafen:'schlafe schläfst schläft schlafen schlaft schlafen',laufen:'laufe läufst läuft laufen lauft laufen',tragen:'trage trägst trägt tragen tragt tragen'},[1,2]);
verbs('modal','情态表达 · 现在',{wollen:'will willst will wollen wollt wollen',möchten:'möchte möchtest möchte möchten möchtet möchten',sollen:'soll sollst soll sollen sollt sollen',dürfen:'darf darfst darf dürfen dürft dürfen',müssen:'muss musst muss müssen müsst müssen',können:'kann kannst kann können könnt können',mögen:'mag magst mag mögen mögt mögen'},[0,2]);
verbs('past','情态动词 · 过去时',{können:'konnte konntest konnte konnten konntet konnten',dürfen:'durfte durftest durfte durften durftet durften',müssen:'musste musstest musste mussten musstet mussten',sollen:'sollte solltest sollte sollten solltet sollten',wollen:'wollte wolltest wollte wollten wolltet wollten',mögen:'mochte mochtest mochte mochten mochtet mochten'},[0,2]);
verbs('was','过去时',{sein:'war warst war waren wart waren',haben:'hatte hattest hatte hatten hattet hatten'},[0,2]);
table('person','人称代词和疑问代词',['指代','N · 一格','A · 四格','D · 三格'],[
 ['我','ich','mich','mir'],['你','du','dich','dir'],['他','er','ihn','ihm'],['她','sie','sie','ihr'],['它','es','es','ihm'],['我们','wir','uns','uns'],['你们','ihr','euch','euch'],['他们','sie','sie','ihnen'],['您 / 诸位','Sie','Sie','Ihnen'],['谁','wer','wen','wem']
]);
const genders=['格','阳','阴','中','复'];
for(const [id,name,n,a,d] of [
 ['def','定冠词','der die das die','den die das die','dem der dem den'],
 ['indef','不定冠词','ein eine ein —','einen eine ein —','einem einer einem —'],
 ['neg','否定冠词','kein keine kein keine','keinen keine kein keine','keinem keiner keinem keinen'],
 ['dies','指示词','dieser diese dieses diese','diesen diese dieses diese','diesem dieser diesem diesen'],
 ['welch','疑问冠词','welcher welche welches welche','welchen welche welches welche','welchem welcher welchem welchen'],
 ['ein','独立代词 · ein-','einer eine eins —','einen eine eins —','einem einer einem —'],
 ['kein','独立代词 · kein-','keiner keine keins keine','keinen keine keins keine','keinem keiner keinem keinen']
]){
 table(id,name,genders,[n,a,d].map((s,i)=>[['N','A','D'][i],...s.split(' ').map((x,j)=>x!=='—'&&(i===2||i===1&&!j)?'*'+x+'*':x)]));
}
for(const [id,title,suffixes] of [
 ['possN','第一格',['','e','','e']],['possA','第四格',['en','e','','e']],['possD','第三格',['em','er','em','en']]
]){
 const owners={'ich':'mein','du':'dein','er / es / man':'sein','sie（她）':'ihr','wir':'unser','ihr':'euer','sie（他们）':'ihr','Sie':'Ihr'};
 table(id,'物主冠词 · '+title,['所属者',...genders.slice(1)],Object.entries(owners).map(([key,base])=>[key,...suffixes.map(s=>!s?base:(base==='euer'?'eur':base)+'*'+s+'*')]));
}
table('split','可分动词',['原形','du','er / sie / es'],[
 ['vorhaben','hast vor','hat vor'],['fernsehen','s*ie*hst fern','s*ie*ht fern'],['mitkommen','kommst mit','kommt mit'],['anfangen','f*ä*ngst an','f*ä*ngt an'],['abholen','holst ab','holt ab'],['einladen','l*ä*dst ein','l*ä*dt ein'],['mitnehmen','n*imm*st mit','n*imm*t mit']
]);
table('askWho','介词补足语 · 问人',['动词','问谁','代词回答'],[
 ['denken','an wen','an ihn'],['warten','auf wen','auf sie'],['fragen','nach wem','nach ihr'],['telefonieren','mit wem','mit ihm'],['sprechen','über wen','über ihn'],['erzählen','von wem','von ihnen']
]);
table('askWhat','介词补足语 · 问事物',['动词','提问','代词回答'],[
 ['denken','wo*r*an','da*r*an'],['warten','wo*r*auf','da*r*auf'],['fragen','wonach','danach'],['beginnen','womit','damit'],['sprechen','wo*r*über','da*r*über'],['erzählen','wovon','davon']
]);
table('dat','固定支配第三格',['动词','结构'],[
 ['passen','etw. passt jdm.'],['gefallen','jd./etw. gefällt jdm.'],['danken','jdm. [für etw. (A)] danken'],['fehlen','jd./etw. fehlt jdm.'],['helfen','jdm. [bei etw. (D)] helfen'],['schmecken','etw. schmeckt jdm.'],['gratulieren','jdm. [zu etw. (D)] gratulieren'],['gehören','etw. gehört jdm.'],['antworten','jdm. [auf etw. (A)] antworten']
]);
table('double','双宾语 · 课件中的常见结构',['动词','结构'],['bringen','empfehlen','erklären','erzählen','geben','kaufen','schenken','wünschen','zeigen'].map((v,i)=>[v,([4,6,7].includes(i)?'jdm.':'[jdm.]')+' etw. (A) '+v]));
table('perf','第二分词 · 形式对照',['类型','动词','第二分词'],[
 ['规则','machen','*ge*mach*t*'],['补 e','arbeiten','*ge*arbeit*et*'],['可分','einkaufen','ein*ge*kauft'],['不可分','besuchen','besucht'],['-ieren','studieren','stud*iert*'],['强变化','schreiben','geschr*ie*ben'],['混合','bringen','ge*brach*t']
]);
const cell=(cue,answer,small=false)=>{
 const value=esc(answer).replace(/\*([^*]+)\*/g,'<em>$1</em>');
 return '<button type="button" class="mem-cell" aria-expanded="false"><span class="mem-cue">'+esc(cue)+'</span><span class="mem-hidden">'+(small?'···':'点击查看')+'</span><span class="mem-value">'+value+'</span></button>';
};
const tools=()=>'<div class="mem-tools"><button type="button" data-mem="yes">全部显示</button><button type="button" data-mem="no">重新遮住</button></div>';
function htmlCard({key,title,lines},seen){
 const cues=prompts[key]?.c;
 const parts=cues?lines.map((s,i)=>{
  const token=cues[i]+'|'+s;
  if(i>0&&seen.has(token))return '';
  seen.add(token);
  return cell(cues[i],s);
 }).join(''):cell('回忆用法',lines.join('\n'));
 return '<article class="memory-card"><h3>'+esc(title)+'</h3>'+parts+'</article>';
}
function gridHTML(id,open=false){
 const {title,cols,rows}=tables[id];
 const wide=/^(poss|stem|welch)/.test(id);
 return '<details class="mem-chart'+(wide?' wide':'')+'" style="--columns:'+(cols.length-1)+'" '+(open?'open':'')+'><summary>'+esc(title)+'</summary>'+tools()+
 '<div class="mem-scroll"><table aria-label="'+esc(title)+'"><thead><tr>'+cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(([label,...forms])=>'<tr><th scope="row">'+esc(label)+'</th>'+forms.map((x,i)=>'<td data-col="'+esc(cols[i+1])+'">'+(x==='—'?x:cell(label+' · '+cols[i+1],x,true))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
function groupHTML(group){
 const seen=new Set();
 const ids=new Set(group.items.flatMap(x=>prompts[x.key]?.t||[]));
 const fixed=group.items.some(x=>x.key==='K-L08-T-01')?'<details class="mem-chart"><summary>固定搭配 · 29 组</summary>'+tools()+extra[0][1].map(([v,f,m])=>cell(v+' · '+m,f)).join('')+'</details>':'';
 return '<div class="mem-block">'+tools()+'<div class="memory-grid">'+group.items.map(item=>htmlCard(item,seen)).join('')+'</div>'+
 [...ids].map(id=>gridHTML(id)).join('')+fixed+'</div>';
}
$('overviewContent').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.matches('.mem-cell')){
  b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));
 }else if(b.hasAttribute('data-mem')){
  const section=b.closest('.mem-chart,.mem-block');
  const reveal=b.dataset.mem==='yes';
  section.querySelectorAll('.mem-cell').forEach(x=>x.setAttribute('aria-expanded',String(reveal)));
  if(reveal)section.querySelectorAll('details.mem-chart').forEach(x=>x.open=true);
 }
});
function pastHTML(){
 return '<div class="mem-block">'+tools()+cell('过去时词尾 · 六个人称','*-te* / -test / *-te* / -ten / -tet / -ten')+
 cell('mögen 和 möchten 的过去表达','过去喜欢用 *mochte*。möchte 是 mögen 的第二虚拟式。按课件，过去想做某事通常用 *wollte*。')+
 gridHTML('past0',true)+gridHTML('past3',true)+gridHTML('was0')+gridHTML('was3')+'</div>';
}
function recallForm(form){
 return form.split(' + ').map((part,i)=>'<span class="recall-part">'+(i?'+ ':'')+esc(part)+'</span>').join(' ');
}
function extraHTML(){
 return extra.map(([title,rows],i)=>i?'<details class="memory-group"><summary>'+esc(title)+'</summary><div class="mem-block">'+tools()+rows.map(([cue,ans])=>cell(cue,ans)).join('')+(i===1?gridHTML('askWho')+gridHTML('askWhat'):'')+'</div></details>':'<details class="memory-group" '+(i===0?'open':'')+'><summary>'+esc(title)+'</summary>'+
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
function open(list,title,scope,options={}){
 const manual=scope==='read',past=scope==='past',standalone=scope==='extra',isUnit=scope==='unit'||manual;
 const onlyRead=manual||past||standalone,exam=scope==='exam';
 const launch=exam?{origin:'home',retry:!!options.retry}:{};
 if(!list.length&&!standalone&&!past)return;
 if(!enabled&&!onlyRead)return startQuiz(list,title,launch);
 const groups=decks(list),unit=list[0]?.unit||'L10';
 if(!groups.length&&!onlyRead)return startQuiz(list,title,launch);
 const home=isUnit||standalone||past||exam;
 pending={list:onlyRead?[]:list,title,launch,home,focus:document.activeElement,y:window.scrollY};
 const heading=standalone?'固定搭配与过去时':past?'情态动词过去时':isUnit?unitNames[unit]+(manual?' · 语法背诵':''):title;
 $('overviewTitle').textContent=heading;
 $('overviewLabel').textContent=past?'期末优先':(exam||isUnit?'':unitNames[unit]+' · ')+'知识点总览';
 $('overviewBack').textContent=exam||past?'← 返回期末优先':home?'← 返回课程目录':'← 返回知识点';
 $('overviewStart').hidden=onlyRead;
 $('overviewFinish').hidden=!onlyRead;
 $('overviewFinish').textContent=past?'返回期末优先':'返回课程目录';
 $('overviewCount').textContent=standalone?'教材 307–311 页':past?'课堂补充':manual?groups.reduce((s,g)=>s+g.items.length,0)+' 个知识点':list.length+' 道题';
 let html=groups.map((group,i)=>{
  const content=groupHTML(group);
  const name=(exam?group.unit+' · ':'')+group.title;
  return isUnit||exam?'<details class="memory-group" '+(!i?'open':'')+'><summary>'+esc(name)+'</summary>'+content+'</details>':content;
 }).join('');
 if(past)html=pastHTML();
 if(standalone||isUnit&&unit==='L10')html+=(standalone?'':'<h3 class="memory-more">课本补充</h3>')+extraHTML();
 $('overviewContent').innerHTML=html;
 if(scope==='topic')page.querySelector('.memory-card h3').hidden=true;
 showPage('overview');
 $('overviewTitle').focus({preventScroll:true});
}
function back(){
 if(!pending)return;
 const {home,focus,y}=pending;pending=null;
 showPage(home?'home':'section');
 if(focus?.isConnected)focus.focus({preventScroll:true});
 window.scrollTo(0,y);
}
$('overviewBack').onclick=$('overviewFinish').onclick=back;
$('overviewStart').onclick=()=>{
 if(!pending?.list.length)return;
 const {list,title,launch}=pending;pending=null;startQuiz(list,title,launch);
};
window.DLOverview={open,clear(){pending=null;$('overviewContent').replaceChildren();},decks};
})();
