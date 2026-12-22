"""Curated vocabulary-specific compound explanations. No substring inference.
Regenerate: python scripts/build-compounds.py (from repository root).
Rows: target | components (surface=lexeme; +s = linking element) | optional note
Target case distinguishes nouns, adjectives, and verbs. Explicit targets with
spaces cover selected vocabulary phrases; their compound is named in the note.
"""
from pathlib import Path
import json
from collections import defaultdict
root=Path(__file__).resolve().parents[1]
cards=json.loads((root/'words.json').read_text())
# For this annotation only: use the meaning relevant to the compound, not
# necessarily every sense of the base card. Supplemental bases do not become
# study cards. Nouns: article, lemma, full plural(s), Chinese; — = usually singular.
extra='''der Tisch|Tische|桌子
die Nacht|Nächte|夜晚
die Zeit|Zeiten|时间
die Schrift|Schriften|文字；出版物
die Wand|Wände|墙；板
die Hose|Hosen|裤子
die Küche|Küchen|厨房
der Schrank|Schränke|柜子
der Leiter|Leiter|负责人
die Stadt|Städte|城市
die Rundfahrt|Rundfahrten|环游
der Betrieb|Betriebe|企业
der Ski|Skier|滑雪板
der Schuh|Schuhe|鞋
der Club|Clubs|俱乐部
der Platz|Plätze|位置；名额
die Kunst|Künste|艺术
die Ausstellung|Ausstellungen|展览
die Sprache|Sprachen|语言
das Spiel|Spiele|游戏
der Urlaub|Urlaube|假期
das Blei||铅
die Karte|Karten|卡片；票；地图
die Post||邮政；邮局
die Heizung|Heizungen|供暖；暖气设备
das Heim|Heime|住所；宿舍
die Asche||灰；灰烬
der Hof|Höfe|院子
der Schalter|Schalter|柜台；开关
die Kartei|Karteien|卡片索引；卡片档案
die Perle|Perlen|珍珠
der Arm|Arme|手臂
das Zeug||用品；器具
die Leber|Lebern|肝脏
der Kredit|Kredite|信用；信贷
der Einkauf|Einkäufe|购物；采购
das Leben||生命；生活
das Mittel|Mittel|手段；用品
der Schein|Scheine|纸票；凭证
die Handlung|Handlungen|行为；（旧用法）商行
der Saft|Säfte|汁液；果汁
das Stäbchen|Stäbchen|细小的棍；小棒
der Brei|Breie|糊状食物；粥
die Geburt|Geburten|出生
die Mahlzeit|Mahlzeiten|一餐；饭
die Speise|Speisen|食物；菜肴
der Strauß|Sträuße|花束；一束
die Regel|Regeln|规则
die Grammatik|Grammatiken|语法
der Stich|Stiche|刺；记号（此词的构词成分）
die Skizze|Skizzen|草图；纲要
die Rede|Reden|言语；讲话
die Gemeinschaft|Gemeinschaften|共同体；团体
das Eigentum||所有权；财产
die Treppe|Treppen|楼梯
die Nische|Nischen|凹处；壁龛
das Becken|Becken|盆；池
der Schlitten|Schlitten|雪橇
die Sonne|Sonnen|太阳
der Donner||雷声
das Band|Bänder|带子；带状物
die Technik|Techniken|技术
das Wunder|Wunder|奇迹
der Wert|Werte|价值
der Trainer|Trainer|教练；训练器
die Hochzeit|Hochzeiten|婚礼
die Leitzahl|Leitzahlen|识别码；引导编号
'''
# Special bound elements/adjectives and contextual senses; POS labels are explicit.
other='''Pinn-|构词成分|钉住；固定
neu|形容词|新的
Groß-|构词成分|大的
Studien-|构词成分|大学学习
Tanz|名词构词成分|舞蹈
zentral|形容词|中央的；集中的（作状语：集中地）
hoch|形容词|高的
vorder-|形容词词干|前面的
rück-|构词成分|后方；背面
super-|构词成分|超级；大型
sonder-|构词成分|特殊的；特别的
haupt-|构词成分|主要的
mitt-|构词成分|中间的
fern|形容词/副词|远的；远处
home|英语构词成分|家；家庭
mini-|构词成分|小型的
voll|形容词|满的
schön|形容词|美丽的
selbst|代词/副词|自己；亲自
ständig|形容词|持续的；固定的
frei|形容词|自由的；空闲的
früh|形容词/副词|早的；早
klein|形容词|小的
rot|形容词|红色的
weiß|形容词|白色的
groß|形容词|大的
vor|介词/构词成分|在……之前
nach|介词/构词成分|在……之后
unter|介词/构词成分|在……下面；下一级
mit|介词/构词成分|与……一起
ein|数词/构词成分|一；一个
drei|数词|三
zwei|数词|二
mal|副词/构词成分|次；回
wo|疑问副词|哪里
her|方向副词|向这里
hin|方向副词|向那里
für|介词|为了；给
da|指示副词|这里；那里（代指事物）
über|介词|在……上方；关于
auf|介词/动词小品词|向上；开启
ab|动词小品词|离开；脱离
an|动词小品词|接近；开始
aus|动词小品词|向外；结束
ein-|动词小品词|向内；进入
um|动词小品词|改变；重新
weg|副词/动词小品词|离开；远去
zurück|副词/动词小品词|回来；返回
rein|方向副词（口语）|进入；进来
los|副词/动词小品词|开始；出发
zu|动词小品词|朝向；趋近
zusammen|副词|一起；合在一起
drauflos|副词|不加考虑地；径直地
wieder|副词|再一次；重新
einander|代词|彼此
leiten|动词|引导；指引
kühlen|动词|冷却；制冷
bereiten|动词|准备
rufen|动词|呼叫
kürzen|动词|缩短
räumen|动词|清理；腾空
ziehen|动词|拉；迁移
laden|动词|装载；（旧义）邀请
wunder|构词成分|极其；令人惊叹地
'''
# Noun and verb/adjective lexemes from the existing textbook, resolved by
# exact form and casing. Every component is explicitly selected below.
terms={}
for c in cards:
 if c['pos']=='noun':
  key=c['lemma']
  if key not in terms:
   terms[key]={k:c[k] for k in ['lemma','display','pos','posZh','zh','article','plural','pluralStatus'] if k in c}
 elif c['pos'] in ['verb','adjective','adverb','numeral','preposition','pronoun'] and c['display'] not in terms:
  terms[c['display']]={k:c[k] for k in ['display','pos','posZh','zh']}
for line in extra.strip().splitlines():
 de,plural,zh=line.split('|');article,lemma=de.split(' ',1)
 terms[lemma]={'display':de,'lemma':lemma,'pos':'noun','posZh':'名词','article':article,'plural':plural.split('/') if plural else [],'pluralStatus':'textbook' if plural else 'usually_singular','zh':zh}
for line in other.strip().splitlines():
 de,pos,zh=line.split('|');terms[de]={'display':de,'posZh':pos,'zh':zh}
# Context-specific glosses for the base lexemes.
for key,zh in {
 'Wort':'词；单词','Fach':'学科；专业','Land':'国家；土地','Kugel':'球体；小球',
 'Punkt':'点；要点','Buch':'书','Schule':'学校','Klasse':'班级',
 'Essen':'饭菜；餐食','Fahrt':'行程；乘车旅行','Rind':'牛','Rock':'摇滚乐',
 'Tennis':'网球运动','Schach':'国际象棋','Eis':'冰淇淋（此处）',
 'Braten':'烤肉','Gericht':'菜肴；一道菜','Nummer':'号码',
 'Mensa':'（大学）食堂','Bahn':'铁路','Deutsch':'德语','Studium':'大学学习',
 'Kassette':'盒式磁带','Fleisch':'肉','Geschäft':'生意；商店',
 'Rekorder':'录音机','Huhn':'鸡','Bank':'银行','Hof':'院子；场地',
 'Spiel':'游戏；比赛','Stück':'一块；一份','Saal':'大厅；礼堂',
 'Freund':'朋友（男性）','Kollege':'同事；同学（男性）','stehen':'站；站立','Platz':'场地；位置',
 'Stunde':'小时；课时','Schluss':'结束','Brühe':'清汤；肉汤',
 'wohnen':'居住','fahren':'乘车；行驶','hören':'听','lehren':'教；教授',
 'lernen':'学习','schreiben':'写','lesen':'读','essen':'吃',
 'waschen':'洗','schlafen':'睡觉','kochen':'做饭','stecken':'插入',
 'kaufen':'购买','trinken':'喝','spielen':'玩；进行比赛',
 'Bedeutung':'意义；含义','Freizeit':'业余时间','Tisch':'桌子',
 'Teller':'盘子','Zentralheizung':'集中供暖',
 }.items():
 if key in terms: terms[key]=dict(terms[key],zh=zh)
# Supplemental lexemes: these do not occur in the base vocabulary as individual cards.
for de,pl,zh in [
 ('die Kugel','Kugeln','球；小球'),('der Schreiber','Schreiber','书写者；书写器具'),
 ('der Saal','Säle','大厅；礼堂'),('das Rad','Räder','轮子；自行车'),
 ('das Spiel','Spiele','游戏；比赛'),('die Heizung','Heizungen','供暖；暖气设备'),
 ('die Geburt','Geburten','出生'),('der Tag','Tage','日；天'),
 ('das Ende','Enden','结束；末尾'),('der Mittag','Mittage','中午'),
 ('der Ausweis','Ausweise','证件'),('die Blume','Blumen','花'),
 ('der Schalter','Schalter','开关；柜台'),('die Speise','Speisen','菜肴'),
 ('der Schrank','Schränke','柜子'),('der Volleyball','Volleybälle','排球'),
 ('die Ente','Enten','鸭子；鸭肉'),('der Spielplatz','Spielplätze','游戏场')
]:
 article,lemma=de.split(' ',1);terms[lemma]={'display':de,'lemma':lemma,'pos':'noun','posZh':'名词','article':article,'plural':pl.split('/'),'pluralStatus':'textbook','zh':zh}
terms['lehren']={'display':'lehren','posZh':'动词','zh':'教；教授'}
terms['Beijing']={'display':'Beijing','posZh':'专名','zh':'北京'}
# Each target is checked against actual spelling and catalog identity. Capitalized
# nouns are separated from lower-case verbs/adjectives and phrase-level entries.
raw='''Bleistift|Blei Stift|名称保留了铅的叫法，现代铅笔的笔芯通常是石墨。
Kugelschreiber|Kugel Schreiber
Hausnummer|Haus Nummer
Postleitzahl|Post Leit=leiten Zahl|直接结构为 Post + Leitzahl（识别编号）；Leitzahl 又由 leit- 和 Zahl 构成。
Telefonnummer|Telefon Nummer
Handynummer|Handy Nummer
Hochschule|Hoch=hoch Schule
Klassenzimmer|Klassen=Klasse Zimmer
Landkarte|Land Karte
Familienfoto|Familien=Familie Foto
Geschäftsmann|Geschäft +s Mann
Geschäftsfrau|Geschäft +s Frau
Wohnort|Wohn=wohnen Ort
Hausfrau|Haus Frau
Studienfreund|Studien=Studium Freund
Studienkollege|Studien=Studium Kollege
Fußball|Fuß Ball
Hörsaal|Hör=hören Saal
Studentenwohnheim|Studenten=Student wohn=wohnen Heim|直接结构为 Studenten- + Wohnheim（宿舍）。
Deutschabteilung|Deutsch Abteilung
Sportplatz|Sport Platz
Fahrrad|Fahr=fahren Rad
Deutschlehrer|Deutsch Lehrer
Lehrbuch|Lehr=lehren Buch
Computertechnik|Computer Technik
Wörterbuch|Wörter=Wort Buch
Mensakarte|Mensa Karte
Studentenausweis|Studenten=Student Ausweis
Kassettenrekorder|Kassetten=Kassette Rekorder
Schreibtisch|Schreib=schreiben Tisch
Aschenbecher|Aschen=Asche Becher
Tennisball|Tennis Ball
Feuerzeug|Feuer Zeug|固定词义为打火机，不泛指所有用火的器具。
Nachmittag|Nach=nach Mittag
Großeltern|Groß=groß Eltern
Großvater|Groß=groß Vater
Großmutter|Groß=groß Mutter
Hausarbeit|Haus Arbeit
Handtasche|Hand Tasche
Bahnhof|Bahn Hof
Armbanduhr|Arm Band Uhr|直接结构为 Armband（腕带）+ Uhr（钟表）。
Vormittag|Vor=vor Mittag
Mitstudent|Mit=mit Student
Mitstudentin|Mit=mit Studentin
Dreiviertelstunde|Drei=drei Viertel Stunde
Fahrkarte|Fahr=fahren Karte
Fahrkartenschalter|Fahr=fahren karten=Karte Schalter|直接结构为 Fahrkarten（车票的复数）+ Schalter（柜台）。
Viertelstunde|Viertel Stunde
Fernsehen|Fern=fern sehen|整体是动词 fernsehen（看电视）的名词化形式，使用 das。
Schultag|Schul=Schule Tag
Unterrichtsstunde|Unterricht +s Stunde
Wochenende|Wochen=Woche Ende
Hausaufgabe|Haus Aufgabe
Donnerstag|Donner +s Tag|固定的星期名称，历史上与雷神有关，不表示天气。
Sonnabend|Sonn=Sonne Abend|固定的星期名称，德国部分地区用来称星期六。
Sonntag|Sonn=Sonne Tag|固定的星期名称，表示星期日。
Uhrzeit|Uhr Zeit
Mittagessen|Mittag Essen
Tischtennis|Tisch Tennis
Fußballspiel|Fuß Ball Spiel|直接结构为 Fußball + Spiel。
Lernmethode|Lern=lernen Methode
Wortgruppe|Wort Gruppe
Busfahrkarte|Bus Fahr=fahren Karte|直接结构为 Bus + Fahrkarte。
Wortschatz|Wort Schatz|固定词义为词汇总量或词汇集合。
Lernkartei|Lern=lernen Kartei
Karteikasten|Kartei Kasten
Karteikarte|Kartei Karte
Vorderseite|Vorder=vorder- Seite
Rückseite|Rück=rück- Seite
Arbeitszeit|Arbeit +s Zeit
Unterrichtsbeginn|Unterricht +s Beginn
Supermarkt|Super=super- Markt
Sprachwissenschaft|Sprach=Sprache Wissenschaft
Sprachlabor|Sprach=Sprache Labor
Tageszeit|Tag +es Zeit
Wochentag|Wochen=Woche Tag
Fernsehfilm|Fern=fern seh=sehen Film|直接结构为 Fernseh-（电视的）+ Film。
Perlenkette|Perlen=Perle Kette
Armband|Arm Band
Geschenktipp|Geschenk Tipp
Kaufhaus|Kauf Haus
Lebensmittel|Leben +s Mittel|固定词义为食品；本课常用复数形式。
Abschiedsfeier|Abschied +s Feier
Geldautomat|Geld Automat
Einkaufsviertel|Einkauf +s Viertel
Kreditkarte|Kredit Karte
Rockmusik|Rock Musik
Lebensmittelgeschäft|Leben +s Mittel Geschäft|直接结构为 Lebensmittel + Geschäft。
Sonderangebot|Sonder=sonder- Angebot
Leberwurst|Leber Wurst
Suppenfleisch|Suppen=Suppe Fleisch
Gemüsemarkt|Gemüse Markt
Marktfrau|Markt Frau
Kleingeld|Klein=klein Geld
Tischtennisball|Tisch Tennis Ball|直接结构为 Tischtennis + Ball。
Literflasche|Liter Flasche
Geldstück|Geld Stück
Geldschein|Geld Schein
Rindfleisch|Rind Fleisch
Buchhandlung|Buch Handlung
Schultasche|Schul=Schule Tasche
Mineralwasser|Mineral Wasser
Orangensaft|Orangen=Orange Saft
Essstäbchen|Ess=essen Stäbchen
Reisbrei|Reis Brei
Salzgemüse|Salz Gemüse
Frühstück|Früh=früh Stück|已固定表示早餐，不按字面翻译。
Medizinstudentin|Medizin Studentin
Wurstbrot|Wurst Brot
Käsebrot|Käse Brot
Hauptmahlzeit|Haupt=haupt- Mahlzeit
Abendessen|Abend Essen
Eintopf|Ein=ein Topf|固定词义为一锅煮的炖菜，而不是锅本身。
Bohneneintopf|Bohnen=Bohne ein=ein Topf|直接结构为 Bohnen + Eintopf。
Fischfilet|Fisch Filet
Schweinebraten|Schweine=Schwein Braten
Apfelsaft|Apfel Saft
Schweinefilet|Schweine=Schwein Filet
Apfelkuchen|Apfel Kuchen
Vorspeise|Vor=vor Speise
Hauptgericht|Haupt=haupt- Gericht
Nachspeise|Nach=nach Speise
Hühnerbrühe|Hühner=Huhn Brühe
Rinderbrühe|Rinder=Rind Brühe
Speisekarte|Speise Karte
Rindersteak|Rinder=Rind Steak
Rotwein|Rot=rot Wein
Nachtisch|Nach=nach Tisch|是饭后甜点。不要与 Nachttisch（床头柜，Nacht + Tisch）混淆。
Eisbecher|Eis Becher
Trinkgeld|Trink=trinken Geld|固定词义为小费。
Weißwein|Weiß=weiß Wein
Beijing-Ente|Beijing +- Ente
Hometrainer|Home=home Trainer|Home 是英语成分，整个词指家用训练器。
Computerspiel|Computer Spiel
Minidialog|Mini=mini- Dialog
Katzenmusik|Katzen=Katze Musik|固定比喻义为难听、刺耳的音乐。
Klaviermusik|Klavier Musik
Geburtstag|Geburt +s Tag
Geburtstagsparty|Geburt +s Tag +s Party|直接结构为 Geburtstag + -s- + Party。
Geburtstagsgeschenk|Geburt +s Tag +s Geschenk|直接结构为 Geburtstag + -s- + Geschenk。
Geburtstagskind|Geburt +s Tag +s Kind|直接结构为 Geburtstag + -s- + Kind。
Blumenstrauß|Blumen=Blume Strauß
Weinglas|Wein Glas
Lernprogramm|Lern=lernen Programm
Geburtstagstorte|Geburt +s Tag +s Torte|直接结构为 Geburtstag + -s- + Torte。
Glückwunsch|Glück Wunsch
Mensa-Essen|Mensa +- Essen
Volleyballspiel|Volleyball Spiel
Gemäldeausstellung|Gemälde Ausstellung
Blumenvase|Blumen=Blume Vase
Spielplatz|Spiel Platz
Freizeit|Frei=frei Zeit
Sprichwort|Sprich=sprechen Wort|Sprich- 对应 sprechen 的变音词干；固定词义为谚语。
Wortbedeutung|Wort Bedeutung
Grammatikregel|Grammatik Regel
Hauptsache|Haupt=haupt- Sache
Stichpunkt|Stich Punkt|整体表示记录或提示中的要点。
Dialogskizze|Dialog Skizze
Redemittel|Rede Mittel
Redemittelkartei|Rede Mittel Kartei|直接结构为 Redemittel（表达手段）+ Kartei。
Jahreszeit|Jahr +es Zeit
Fachhochschule|Fach hoch=hoch Schule|直接结构为 Fach + Hochschule。
Kindergarten|Kinder=Kind Garten
Hochzeit|Hoch=hoch Zeit|固定词义为婚礼，不能按“高的时间”直译。
Kühlschrank|Kühl=kühlen Schrank
Wohnzimmer|Wohn=wohnen Zimmer
Bücherregal|Bücher=Buch Regal
Steckdose|Steck=stecken Dose
Kochnische|Koch=kochen Nische
Wohnheim|Wohn=wohnen Heim
Wohngemeinschaft|Wohn=wohnen Gemeinschaft
Waschbecken|Wasch=waschen Becken
Schlafzimmer|Schlaf=schlafen Zimmer
Semesterferien|Semester Ferien
Mietwohnung|Miet=mieten Wohnung
Eigentumswohnung|Eigentum +s Wohnung
Untermiete|Unter=unter Miete
Gemeinschaftsraum|Gemeinschaft +s Raum
Musikstudent|Musik Student
Schlittschuh|Schlitt=schlitt- Schuh|Schlitt- 是历史构词成分；受 Schlitten（雪橇）影响，不能视作两个现代独立词直接拼接。
Zentralheizung|Zentral=zentral Heizung
Einfamilienhaus|Ein=ein Familien=Familie Haus
Esszimmer|Ess=essen Zimmer
Kleiderschrank|Kleider=Kleid Schrank
Waschmaschine|Wasch=waschen Maschine
Treppenhaus|Treppen=Treppe Haus
Theaterkarte|Theater Karte
Lesesaal|Lese=lesen Saal
Arbeitszimmer|Arbeit +s Zimmer
wertvoll|Wert voll
wunderschön|Wunder schön|Wunder 在这里起加强语气的作用，表示极其美丽。
selbstständig|selbst ständig|固定含义为独立自主；不要理解为“自己持续”。
woher|wo her
wohin|wo hin
wofür|wo für|疑问代副词，指事物；询问人通常用 für wen。
womit|wo mit|疑问代副词，指事物；询问人通常用 mit wem。
dabei|da bei|指示代副词，常指在此过程中、与此相关。
dafür|da für|指示代副词，表示为了这个、对此等。
damit|da mit|指示代副词，表示用这个、借此等。
darüber|dar=da über|da 遇元音开头的介词时采用 dar-，此词中多表示关于此事。
danach|da nach
einmal|ein mal
zweimal|zwei mal
manchmal|manch=manch mal
zurzeit|zur=zur Zeit|zur 是 zu der 的缩合形式。
eineinhalb|ein ein halb|固定数词，表示一个半（1.5）。
# Selected phrases whose lexical target is a compound, not sentence-wide analysis.
Schweinefleisch süß-sauer|Schweine=Schwein Fleisch|这里只拆名词 Schweinefleisch（猪肉）；süß-sauer 表示酸甜的。
ein Wurstbrötchen|Wurst Brötchen|复合词为 Wurstbrötchen（夹香肠的小面包）。
eine Perlenkette|Perlen=Perle Kette|复合词为 Perlenkette（珍珠项链）。
ein Armband|Arm Band|复合词为 Armband（手镯；腕带）。
ein Schachspiel|Schach Spiel|复合词为 Schachspiel（国际象棋游戏）。
12 Weingläser|Wein gläser=Glas|复合词为 Weinglas（葡萄酒杯）；Weingläser 是复数。
ein Rotwein|Rot=rot Wein|复合词为 Rotwein（红葡萄酒）。
'''
# Additional bases with unambiguous forms. These are not new memorization cards.
for de,pl,zh in [
 ('der Ort','Orte','地方；地点'),('das Feuer','','火'),('der Schatz','Schätze','宝藏；财富'),
 ('der Kasten','Kästen','箱子；盒子'),('der Kauf','Käufe','购买；交易'),
 ('das Mahl','Mahle/Mähler','餐；饭'),('die Weile','Weilen','一会儿；一段时间')
]:
 article,lemma=de.split(' ',1);terms[lemma]={'display':de,'lemma':lemma,'pos':'noun','posZh':'名词','article':article,'plural':pl.split('/') if pl else [],'pluralStatus':'textbook' if pl else 'usually_singular','zh':zh}
terms.update({
 'schlitt-':{'display':'Schlitt-','posZh':'历史构词成分','zh':'与 Schlitten（雪橇）相关'},
 'manch':{'display':'manch-','posZh':'限定词词干','zh':'某些；有些'},
 'zur':{'display':'zur','posZh':'介词缩合','zh':'zu der（用于阴性第三格）'},
})
# Ordinary derivatives and opaque historical words (e.g. Fernseher, Mittag,
# langweilig, Haushalt, Freitag) are intentionally not split here.
# Particle verbs: distinguish the particle from the independent verb and avoid
# presenting idiomatic meanings as compositional translations.
particles='''reinkommen|rein kommen
mitkommen|mit kommen
nachgehen|nach gehen
vorgehen|vor gehen
anfangen|an fangen|整体表示开始。
aufstehen|auf stehen
freihaben|frei haben
weggehen|weg gehen
fernsehen|fern sehen
vorhaben|vor haben|整体表示打算、计划。
mitfahren|mit fahren
aufschreiben|auf schreiben
ansehen|an sehen
einkaufen|ein=ein- kaufen
abkürzen|ab kürzen
mitgehen|mit gehen
zusammenstellen|zusammen stellen
aussehen|aus sehen
einladen|ein=ein- laden
abholen|ab holen
zurückkommen|zurück kommen
losgehen|los gehen
abfahren|ab fahren
mitbringen|mit bringen
aufmachen|auf machen
vorlesen|vor lesen
ausgehen|aus gehen
aufhören|auf hören|整体表示停止，不能按 hören 的“听”直译。
ausmachen|aus machen
ankommen|an kommen|本课的 ankommen auf + Akk. 是固定搭配，表示关键在于……；另有到达的常用义。
anrufen|an rufen
zuhören|zu hören
anwenden|an wenden
drauflosreden|drauflos reden
vorbereiten|vor bereiten
mitnehmen|mit nehmen
zurückbringen|zurück bringen
ausschauen|aus schauen
umräumen|um räumen
aufräumen|auf räumen
umziehen|um ziehen
einziehen|ein=ein- ziehen
abschließen|ab schließen
ausziehen|aus ziehen
nachschauen|nach schauen
zurückrufen|zurück rufen
'''
terms['fangen']={'display':'fangen','posZh':'动词','zh':'抓住；捕捉'}
terms['wenden']={'display':'wenden','posZh':'动词','zh':'转向；翻转'}
# New L10 entries, explicit curated decompositions.
raw += """\nNachttisch|Nacht Tisch
Zeitschrift|Zeit Schrift
Pinnwand|Pinn=Pinn- Wand
Hosentasche|Hosen=Hose Tasche
Küchenschrank|Küchen=Küche Schrank
Abteilungsleiter|Abteilung +s Leiter
Arbeitsessen|Arbeit +s Essen
Stadtrundfahrt|Stadt Rundfahrt
Großbetrieb|Groß=Groß- Betrieb
Sprachspiel|Sprach=Sprache Spiel
Skischuh|Ski Schuh
Computerclub|Computer club=Club
Studienplatz|Studien=Studien- platz=Platz
Tanzparty|Tanz party=Party
Kunstausstellung|Kunst ausstellung=Ausstellung
Neujahr|Neu=neu Jahr
Schiurlaub machen|Schi=Schi Urlaub|复合词 Schiurlaub（滑雪假期）。
"""
particles += "\nzusammenbleiben|zusammen bleiben\n"
# Rule: no automatic token finding. A row must match at least one source card,
# and its exact case-folded surface concatenation must match the lexical target.
annotations={}
bykey=defaultdict(list)
for c in cards:
 key=c.get('lemma',c['display']) if c['pos']=='noun' else c['display']
 bykey[key].append(c)
for kind,rows in [('compound',raw),('particle',particles)]:
 for line in rows.strip().splitlines():
  if not line.strip() or line.startswith('#'):continue
  target,tokens,*note=line.split('|')
  parts=[]
  for token in tokens.split():
   if token.startswith('+'):
    parts.append({'surface':token[1:],'connector':True});continue
   surface,_,key=token.partition('=');key=key or surface
   assert key in terms, (target,key)
   c=terms[key]
   parts.append({'surface':surface,'word':c})
  surface=''.join(p['surface'] for p in parts)
  matches=bykey[target]
  assert matches,(target,'missing source card')
  assert surface.casefold() in target.casefold(),(target,surface)
  if ' ' not in target:assert surface.casefold()==target.casefold(),(target,surface)
  for c in matches:
   assert c['id'] not in annotations,c
   row={'kind':kind,'surface':surface,'parts':parts}
   if note:row['note']=note[0]
   # Rightmost independent noun controls the gender in ordinary determinative
   # compounds. Avoid wrong generic statements about plural/nominalised forms.
   last=parts[-1].get('word',{})
   if kind=='compound' and c['pos']=='noun' and last.get('pos')=='noun' and c['article']==last.get('article') and c['pluralStatus']!='plural_only_in_textbook':
    row['genderNote']='词性随最后一个名词 '+last['display']+'，所以使用 '+c['article']+'。'
   annotations[c['id']]=row
out='// Generated from scripts/build-compounds.py; no heuristic splits.\nexport const compoundAnnotations='+json.dumps(annotations,ensure_ascii=False,separators=(',',':'))+';\n'
(root/'compound-data.js').write_text(out)
print(f'{len(cards)} vocabulary cards screened; {len(annotations)} annotated; {sum(x["kind"]=="particle" for x in annotations.values())} particle verbs.')
