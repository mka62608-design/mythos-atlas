export type FigureGroup = "creation" | "preservation" | "transformation" | "devotion";

export type FigureRecord = {
  zh: string; en: string; native: string; roleZh: string; roleEn: string;
  summaryZh: string; summaryEn: string; source: string; group: FigureGroup;
  graph: boolean; x: number; y: number;
  contentId?: string; category?: string; traditionLayer?: string;
  variantNotes?: string; aliases?: string[]; primarySources?: string[];
  supplementalRelations?: SupplementalRelation[];
  detailZh?: string; detailEn?: string;
};

export type RelationEdge = { from: string; to: string; zh: string; en: string; kind: string };
export type SupplementalRelation = {
  relationType: string; targetZh: string; targetEn?: string; tradition: string;
  sourceId: string; resolvedKey?: string;
};
export type RawRelation = {
  sourceId: string; sourceNameZh: string; relationType: string;
  targetNameZh: string; tradition: string; resolvedSourceKey?: string; resolvedTargetKey?: string;
};
export type GraphLens = { zh: string; en: string; keys: string[] };
export type StoryStep = { labelZh: string; labelEn: string; zh: string; en: string };
export type StoryRecord = {
  number: string; titleZh: string; titleEn: string; leadZh: string; leadEn: string;
  outline: StoryStep[]; source: string; href: string; tags: string[];
  contentId?: string; participants?: string[]; editorialNote?: string; primarySources?: string[];
  categoryKey?: StoryCategoryKey; categoryZh?: string; categoryEn?: string;
  detailZh?: string; detailEn?: string;
};
export type StoryCategoryKey = "origins" | "divine" | "heroic" | "underworld" | "ritual";
export type ConceptRecord = {
  zh: string; en: string; native: string; summaryZh: string; summaryEn: string; source: string;
  contentId?: string; editorialNote?: string; primarySources?: string[];
};
export type MythDataset = {
  figures: Record<string, FigureRecord>;
  edges: RelationEdge[];
  lenses: Record<string, GraphLens>;
  stories: StoryRecord[];
  concepts: ConceptRecord[];
  rawRelations?: RawRelation[];
  sourceRegistry?: string[];
  ui: {
    graphTitleZh: string; graphTitleEn: string; graphHintZh: string; graphHintEn: string;
    storiesIntroZh: string; storiesIntroEn: string; indexIntroZh: string; indexIntroEn: string;
    conceptsIntroZh: string; conceptsIntroEn: string; noteZh: string; noteEn: string;
    filtersZh: [string, string, string, string]; filtersEn: [string, string, string, string];
  };
};

type FigureSeed = [string, string, string, string, string, string, string, string, string, FigureGroup];
type StepSeed = [string, string, string, string];
type StorySeed = [string, string, string, string, string, string, string, string[], StepSeed[]];

const figuresFrom = (rows: FigureSeed[]): Record<string, FigureRecord> => Object.fromEntries(rows.map(([id, zh, en, native, roleZh, roleEn, summaryZh, summaryEn, source, group]) => [id, {
  zh, en, native, roleZh, roleEn, summaryZh, summaryEn, source, group, graph: false, x: 0, y: 0,
}]));

const storiesFrom = (rows: StorySeed[]): StoryRecord[] => rows.map(([number, titleZh, titleEn, leadZh, leadEn, source, href, tags, steps]) => ({
  number, titleZh, titleEn, leadZh, leadEn, source, href, tags,
  outline: steps.map(([labelZh, labelEn, zh, en]) => ({ labelZh, labelEn, zh, en })),
}));

const greekFigures = figuresFrom([
  ["chaos", "卡俄斯", "Chaos", "Χάος", "最初的裂隙与空间", "Primordial gap and space", "《神谱》以卡俄斯作为最早出现的存在之一；它不是人格化的混乱之神，更接近世界展开前的裂隙或空隙。", "In the Theogony, Chaos is among the first beings—not simply a god of disorder, but a yawning gap before the ordered world unfolds.", "Hesiod · Theogony 116–125", "creation"],
  ["gaia", "盖娅", "Gaia", "Γαῖα", "大地与神族祖母", "Earth and ancestral mother", "自生的大地，生出乌拉诺斯、山岳与海，并成为泰坦、独眼巨人和百臂巨人的母亲。她既孕育王权，也参与推翻压迫性统治。", "Self-born Earth, mother of Uranus, mountains and sea, then of Titans, Cyclopes and Hundred-Handers. She generates divine rule and helps overturn oppressive rulers.", "Hesiod · Theogony 116–210", "creation"],
  ["uranus", "乌拉诺斯", "Uranus", "Οὐρανός", "天空与第一代统治者", "Sky and first ruler", "盖娅所生并与之结合的天空神。他把部分子女压回大地内部，最终被克洛诺斯阉割，开启神权更替。", "Sky born from and joined with Gaia. By forcing children back within Earth, he provokes Cronus's attack and the first divine succession.", "Hesiod · Theogony 126–210", "creation"],
  ["cronus", "克洛诺斯", "Cronus", "Κρόνος", "泰坦王与吞子者", "Titan king and devourer", "推翻父亲乌拉诺斯后成为泰坦之王，却因预言吞下自己的子女；宙斯逃脱并最终取代他。", "He overthrows Uranus and rules the Titans, but swallows his children to evade prophecy. Zeus escapes and eventually replaces him.", "Hesiod · Theogony 453–506", "creation"],
  ["rhea", "瑞亚", "Rhea", "Ῥέα", "奥林匹斯诸神之母", "Mother of the Olympians", "克洛诺斯的配偶与宙斯、赫拉、波塞冬等神之母。她以襁褓中的石头替换宙斯，使新一代神得以反抗。", "Consort of Cronus and mother of Zeus, Hera, Poseidon and their siblings. She substitutes a wrapped stone for Zeus, preserving the next generation.", "Hesiod · Theogony 453–500", "creation"],
  ["zeus", "宙斯", "Zeus", "Ζεύς", "天雷、誓约与神王", "Sky, oath and divine kingship", "奥林匹斯神王，以雷霆维持秩序、宾主规范和誓约。他的众多结合连接出大量神祇与英雄谱系，也不断制造家族冲突。", "King of Olympus, enforcing order, hospitality and oaths with the thunderbolt. His many unions generate divine and heroic lineages—and recurring family conflict.", "Hesiod · Theogony · Homeric epics", "preservation"],
  ["hera", "赫拉", "Hera", "Ἥρα", "婚姻、王后与主权", "Marriage, queenship and sovereignty", "宙斯的姐姐与王后，守护婚姻和合法王权。史诗与赞歌常描写她对宙斯情人与子女的愤怒，也呈现她独立的政治意志。", "Sister and queen of Zeus, guardian of marriage and legitimate sovereignty. Texts stress both her anger at Zeus's affairs and her independent political will.", "Homer · Iliad · Homeric Hymns", "preservation"],
  ["poseidon", "波塞冬", "Poseidon", "Ποσειδῶν", "海洋、地震与马", "Sea, earthquake and horses", "宙斯之兄，分得海域，以三叉戟掀起风暴或震动大地；与雅典娜争夺雅典守护权，并长期阻挠奥德修斯归乡。", "Brother of Zeus who receives the sea, stirring storms and earthquakes with his trident. He contests Athens with Athena and obstructs Odysseus's return.", "Homer · Odyssey · Apollodorus", "preservation"],
  ["hades", "哈得斯", "Hades", "Ἅιδης", "冥界与亡者秩序", "Underworld and order of the dead", "宙斯之兄、冥界统治者。其名字也可指亡者领域；他并非死亡本身，而是维持死者不可轻易返回的边界。", "Brother of Zeus and ruler of the underworld. His name can also denote the realm; he is not Death itself but guardian of the boundary that holds the dead.", "Homeric Hymn to Demeter · Homer", "transformation"],
  ["demeter", "得墨忒耳", "Demeter", "Δημήτηρ", "谷物、农业与母性失落", "Grain, agriculture and maternal loss", "谷物女神与珀耳塞福涅之母。女儿失踪时她停止大地生长，迫使众神建立季节性往返与厄琉息斯祭仪的秩序。", "Goddess of grain and mother of Persephone. Her refusal to let crops grow forces a seasonal settlement and grounds the Eleusinian ritual tradition.", "Homeric Hymn to Demeter", "preservation"],
  ["persephone", "珀耳塞福涅", "Persephone", "Περσεφόνη", "冥后、季节与双重归属", "Underworld queen and divided belonging", "得墨忒耳之女，被哈得斯带入冥界并成为王后。石榴籽使她必须在冥界与母亲之间周期往返。", "Daughter of Demeter, taken to the underworld and made queen. Pomegranate seeds bind her to cyclical movement between Hades and her mother.", "Homeric Hymn to Demeter", "transformation"],
  ["athena", "雅典娜", "Athena", "Ἀθηνᾶ", "智慧、技艺与战略战争", "Wisdom, craft and strategic war", "从宙斯头颅中全副武装诞生的城邦守护神，关联织造、造船和有节制的战争。她持续帮助珀耳修斯、奥德修斯等英雄。", "Born armed from Zeus's head, she guards the city and governs weaving, shipbuilding and disciplined war. She repeatedly aids heroes such as Perseus and Odysseus.", "Hesiod · Theogony · Homeric epics", "preservation"],
  ["apollo", "阿波罗", "Apollo", "Ἀπόλλων", "预言、音乐、医治与疫病", "Prophecy, music, healing and plague", "勒托与宙斯之子、阿耳忒弥斯的孪生兄弟。德尔斐神谕、弓箭、竖琴和医治属于他，但《伊利亚特》也展示其降下疫病的一面。", "Son of Leto and Zeus and twin of Artemis. Delphi, archery, lyre and healing belong to him, while the Iliad also shows him sending plague.", "Homeric Hymn to Apollo · Iliad 1", "preservation"],
  ["artemis", "阿耳忒弥斯", "Artemis", "Ἄρτεμις", "荒野、狩猎与分娩", "Wild nature, hunting and childbirth", "阿波罗的孪生姐姐，守护野兽、少女和分娩。她既能保护生命，也会严厉惩罚窥视、傲慢或破坏神圣边界者。", "Apollo's twin, guardian of wild animals, young women and childbirth. She protects life yet punishes violated boundaries, arrogance and forbidden sight.", "Homeric Hymns · Callimachus", "preservation"],
  ["ares", "阿瑞斯", "Ares", "Ἄρης", "战争的冲动与暴力", "Battle fury and violence", "代表战争的血腥冲动，与雅典娜的战略秩序形成对照。《伊利亚特》描绘他易怒、易伤，并受情欲与阵营变化驱动。", "Embodies the violent impulse of war, contrasted with Athena's strategy. In the Iliad he is furious, vulnerable and driven by desire and shifting allegiance.", "Homer · Iliad", "transformation"],
  ["aphrodite", "阿佛洛狄忒", "Aphrodite", "Ἀφροδίτη", "爱欲、美与吸引力", "Desire, beauty and attraction", "《神谱》称她从乌拉诺斯被割下器官周围的海沫中诞生；其他传统称她为宙斯与狄俄涅之女。她的力量能扰动神与人。", "The Theogony makes her sea-foam-born from Uranus's severed body; other traditions call her daughter of Zeus and Dione. Her desire unsettles gods and mortals.", "Hesiod · Theogony 188–206 · Iliad 5", "transformation"],
  ["hephaestus", "赫淮斯托斯", "Hephaestus", "Ἥφαιστος", "火、锻造与神圣工艺", "Fire, smithing and divine craft", "神匠与火神，为众神打造武器、宫殿和自动机械。有关他被抛下奥林匹斯及其婚姻的版本各异。", "Divine smith and god of fire, making weapons, palaces and automata. Accounts vary on his fall from Olympus and his marriage.", "Homer · Iliad 18 · Odyssey 8", "transformation"],
  ["hermes", "赫尔墨斯", "Hermes", "Ἑρμῆς", "信使、边界、交易与机智", "Messenger, boundaries, trade and cunning", "出生当天便偷走阿波罗牛群，随后以里拉琴换取和解。他穿越神、人和亡者世界，成为旅行者、商人和灵魂的向导。", "On his birth-day he steals Apollo's cattle, then trades the lyre for reconciliation. He crosses divine, human and underworld boundaries as guide and messenger.", "Homeric Hymn to Hermes", "devotion"],
  ["dionysus", "狄俄尼索斯", "Dionysus", "Διόνυσος", "酒、戏剧、狂喜与身份变形", "Wine, theatre, ecstasy and altered identity", "宙斯与塞墨勒之子，经历第二次出生后游历传播葡萄酒与仪式。他能带来解放，也会使拒绝其神性者陷入失序。", "Son of Zeus and Semele, twice-born before traveling with wine and ritual. He brings release but can drive deniers of his divinity into destructive disorder.", "Homeric Hymn 7 · Euripides, Bacchae", "transformation"],
  ["hestia", "赫斯提亚", "Hestia", "Ἑστία", "炉火、家屋与共同体中心", "Hearth, household and civic center", "克洛诺斯与瑞亚的长女，保持独身并居于炉火中心。家庭与城邦祭祀常从她开始，也以她结束。", "Eldest daughter of Cronus and Rhea, remaining unmarried at the hearth. Household and civic offerings often begin and end with her.", "Homeric Hymns 24 and 29", "preservation"],
  ["prometheus", "普罗米修斯", "Prometheus", "Προμηθεύς", "先见、火种与人类处境", "Forethought, fire and the human condition", "泰坦伊阿珀托斯之子，以分配祭肉欺骗宙斯并盗火给人类。惩罚叙事解释人类技术、牺牲制度与苦难为何相伴。", "A son of Iapetus who deceives Zeus over sacrificial portions and steals fire for humans. His punishment links technology, sacrifice and suffering.", "Hesiod · Theogony 507–616 · Works and Days", "devotion"],
  ["pandora", "潘多拉", "Pandora", "Πανδώρα", "众神赠礼与苦难容器", "Divine gift and vessel of troubles", "宙斯命众神塑造的第一位女性，被赋予魅力与欺骗能力。她开启容器，使劳苦与疾病进入人间，只留下希望。", "The first woman fashioned at Zeus's command and endowed with charm and deception. Opening her jar releases toil and sickness into human life, leaving Hope behind.", "Hesiod · Works and Days 47–105", "devotion"],
  ["heracles", "赫拉克勒斯", "Heracles", "Ἡρακλῆς", "力量、劳役与神化英雄", "Strength, labor and apotheosis", "宙斯与阿尔克墨涅之子，被赫拉迫害并因疯狂犯下罪行。十二项劳役把赎罪、怪物征服与最终神化连接起来。", "Son of Zeus and Alcmene, persecuted by Hera and driven to crime in madness. His labors join atonement, monster-slaying and eventual apotheosis.", "Apollodorus · Library 2.4–7", "devotion"],
  ["perseus", "珀耳修斯", "Perseus", "Περσεύς", "斩杀美杜莎的英雄", "Slayer of Medusa", "达那厄与宙斯之子，在雅典娜与赫尔墨斯帮助下取得美杜莎首级，回程中救下安德洛墨达，并意外完成杀祖预言。", "Son of Danae and Zeus, aided by Athena and Hermes in taking Medusa's head. He rescues Andromeda and inadvertently fulfills the prophecy of killing his grandfather.", "Apollodorus · Library 2.4", "devotion"],
  ["theseus", "忒修斯", "Theseus", "Θησεύς", "雅典英雄与迷宫征服者", "Athenian hero and conqueror of the maze", "雅典王子，以道路上的试炼证明身份，借阿里阿德涅线团杀死弥诺陶洛斯。其后续故事也展示英雄成功后的遗忘与政治代价。", "Athenian prince who proves himself through road trials and kills the Minotaur using Ariadne's thread. Later episodes expose forgetfulness and political cost after victory.", "Plutarch · Theseus · Apollodorus", "devotion"],
  ["jason", "伊阿宋", "Jason", "Ἰάσων", "阿尔戈船长与王位追索者", "Argonaut captain and claimant", "为夺回伊奥尔科斯王位率英雄寻找金羊毛。他的成功依赖美狄亚的魔法与背叛，后来又因抛弃她而付出惨重代价。", "He leads the Argonauts for the Golden Fleece to reclaim Iolcus. His success depends on Medea's magic and betrayal, while his later abandonment of her brings catastrophe.", "Apollonius Rhodius · Argonautica", "devotion"],
  ["medea", "美狄亚", "Medea", "Μήδεια", "魔法、流亡与报复", "Magic, exile and revenge", "科尔喀斯公主、赫卡忒祭司，为伊阿宋背叛父国并助其夺取金羊毛。欧里庇得斯笔下，她在被抛弃后把才智与魔法转为极端复仇。", "Colchian princess and priestess of Hecate who betrays home for Jason and wins the Fleece. In Euripides, abandonment turns her intelligence and magic toward extreme revenge.", "Apollonius Rhodius · Euripides, Medea", "devotion"],
  ["orpheus", "俄耳甫斯", "Orpheus", "Ὀρφεύς", "音乐、哀悼与冥界之旅", "Music, mourning and descent", "其歌声能感动动物、树木与冥神。为带回欧律狄刻进入冥界，却因回望失去第二次机会。", "His music moves animals, trees and underworld powers. He descends for Eurydice but loses the second chance by looking back.", "Virgil · Georgics 4 · Ovid, Metamorphoses 10", "devotion"],
  ["odysseus", "奥德修斯", "Odysseus", "Ὀδυσσεύς", "机智、漂泊与归乡", "Cunning, wandering and homecoming", "伊塔刻国王与特洛伊英雄，以木马和语言机智著称。十年归途考验身份、记忆、宾主之道以及重建家庭秩序的代价。", "King of Ithaca and Trojan hero, famed for the wooden horse and verbal cunning. His ten-year return tests identity, memory, hospitality and the cost of restoring home.", "Homer · Odyssey", "devotion"],
  ["achilles", "阿喀琉斯", "Achilles", "Ἀχιλλεύς", "荣耀、愤怒与短暂生命", "Glory, wrath and brief life", "忒提斯与珀琉斯之子，《伊利亚特》的核心战士。他在长寿无名与短命盛名之间选择后者，愤怒及其后果推动史诗。", "Son of Thetis and Peleus and the Iliad's central warrior. He chooses brief fame over obscure longevity; his anger and its consequences drive the epic.", "Homer · Iliad", "devotion"],
]);

const greekEdges: RelationEdge[] = [
  ["chaos","gaia","相继出现","Primordial succession","origin"], ["gaia","uranus","母子与配偶","Mother, son & consort","family"],
  ["gaia","cronus","母子与同谋","Mother, son & ally","family"], ["uranus","cronus","父子与王权冲突","Father, son & succession","conflict"],
  ["cronus","rhea","配偶","Consorts","family"], ["cronus","zeus","父子与王权冲突","Father, son & succession","conflict"],
  ["rhea","zeus","母子与救助","Mother, son & rescue","family"], ["zeus","hera","兄妹与配偶","Siblings & consorts","family"],
  ["zeus","poseidon","兄弟与分治","Brothers & divided realms","family"], ["zeus","hades","兄弟与分治","Brothers & divided realms","family"],
  ["zeus","demeter","兄妹与珀耳塞福涅父母","Siblings & Persephone's parents","family"], ["demeter","persephone","母女","Mother · daughter","family"],
  ["hades","persephone","配偶与冥界共治","Consorts & underworld rule","family"], ["zeus","athena","父女与头颅诞生","Father · daughter","origin"],
  ["zeus","apollo","父子","Father · son","family"], ["zeus","artemis","父女","Father · daughter","family"],
  ["apollo","artemis","孪生兄妹","Twins","family"], ["zeus","ares","父子","Father · son","family"],
  ["hera","ares","母子","Mother · son","family"], ["ares","aphrodite","情人","Lovers","family"],
  ["hephaestus","aphrodite","婚姻传统","Marriage tradition","family"], ["zeus","hermes","父子","Father · son","family"],
  ["zeus","dionysus","父子与二次出生","Father · son & rebirth","origin"], ["zeus","heracles","神圣父子","Divine parentage","family"],
  ["hera","heracles","迫害与最终和解","Persecution & reconciliation","conflict"], ["athena","perseus","护佑与助战","Patron & helper","devotion"],
  ["hermes","perseus","赠予神具","Gives divine tools","devotion"], ["athena","odysseus","护佑与指引","Patron & guide","devotion"],
  ["poseidon","odysseus","阻挠归乡","Obstructs return","conflict"], ["aphrodite","jason","引发美狄亚爱欲","Causes Medea's desire","origin"],
  ["jason","medea","盟友、配偶与背叛","Allies, spouses & betrayal","conflict"], ["orpheus","hades","以音乐请求返魂","Appeals through music","devotion"],
  ["achilles","zeus","命运与荣耀的权衡","Fate and glory","cosmic"], ["athena","poseidon","雅典守护权竞争","Contest for Athens","conflict"],
].map(([from,to,zh,en,kind]) => ({from,to,zh,en,kind}));

const greekLenses: Record<string, GraphLens> = {
  origins: { zh: "原初神与神权更替", en: "Origins & succession", keys: ["chaos","gaia","uranus","cronus","rhea","zeus","hera","poseidon","hades","demeter","persephone","prometheus"] },
  olympians: { zh: "奥林匹斯诸神", en: "Olympian gods", keys: ["zeus","hera","poseidon","demeter","athena","apollo","artemis","ares","aphrodite","hephaestus","hermes","dionysus"] },
  underworld: { zh: "冥界、生命与边界", en: "Underworld & boundaries", keys: ["hades","persephone","demeter","hermes","orpheus","dionysus","zeus","hestia","prometheus","pandora","apollo","artemis"] },
  heroes: { zh: "英雄时代与远征", en: "Heroes & quests", keys: ["heracles","perseus","theseus","jason","medea","orpheus","odysseus","achilles","athena","hermes","poseidon","zeus"] },
};

const greekStories = storiesFrom([
  ["01","神权三代更替","Three Generations of Divine Rule","从乌拉诺斯到克洛诺斯再到宙斯，希腊创世并非平静铺展，而是一连串围绕生育、压制与预言的王权危机；新秩序从上一代试图阻止继承的失败中诞生。","From Uranus through Cronus to Zeus, Greek cosmogony unfolds as a succession crisis over birth, repression and prophecy; each ruler creates the rebellion he tries to prevent.","Hesiod · Theogony 116–885","https://chs.harvard.edu/primary-source/hesiod-theogony-sb/",["Gaia","Cronus","Zeus"],[
    ["天地生成","Earth and Sky emerge","卡俄斯之后，盖娅生成乌拉诺斯并与之结合，神族谱系由此展开。","After Chaos, Gaia produces Uranus and joins with him, beginning the divine genealogy."],
    ["子女遭压制","Children are confined","乌拉诺斯把令他恐惧的子女压回盖娅体内，大地因此承受痛苦。","Uranus forces feared children back inside Gaia, making Earth suffer their confinement."],
    ["克洛诺斯夺权","Cronus seizes rule","盖娅提供镰刀，克洛诺斯伏击父亲；阉割产生复仇女神、巨人和阿佛洛狄忒等新存在。","Gaia supplies the sickle; Cronus attacks Uranus, and the severing generates new powers including Erinyes, Giants and Aphrodite."],
    ["吞子与石头","Children swallowed, stone substituted","克洛诺斯为逃避预言吞下子女，瑞亚却用石头替换新生的宙斯。","Cronus swallows his children to evade prophecy, but Rhea substitutes a stone for newborn Zeus."],
    ["泰坦战争与新秩序","Titan war and settlement","宙斯救出兄姐并联合被囚者战胜泰坦；分配荣誉和领域后，奥林匹斯秩序形成。","Zeus frees his siblings and allies with former prisoners to defeat the Titans, then distributes honors and realms into Olympian order."],
  ]],
  ["02","普罗米修斯与潘多拉","Prometheus and Pandora","火种故事把人类技术、祭祀制度和苦难放进同一因果链：普罗米修斯的机智给人类生存能力，也引来宙斯以潘多拉作为反制。","The fire myth binds technology, sacrifice and suffering into one chain: Prometheus gives humanity survival skills, and Zeus answers through Pandora.","Hesiod · Theogony 507–616 · Works and Days 42–105","https://chs.harvard.edu/primary-source/hesiod-works-and-days-sb/",["Prometheus","Pandora","Fire"],[
    ["祭肉分配","The sacrificial division","普罗米修斯把肉藏在难看的胃中，把骨头包在脂肪下，诱导宙斯选择神的祭份。","Prometheus hides meat in an ugly stomach and bones beneath shining fat, shaping the sacrificial division."],
    ["火被收回","Fire withheld","宙斯因欺骗而拒绝把火留给人类，使人无法烹饪和发展工艺。","Angered by the deception, Zeus withholds fire, denying cooking and craft."],
    ["盗取火种","Fire stolen","普罗米修斯把火藏在茴香茎中带回人间，技术文明由此可能。","Prometheus carries fire in a fennel stalk, making technical civilization possible."],
    ["潘多拉被造","Pandora fashioned","赫淮斯托斯塑形，诸神赋予美貌、技艺和诱惑；她被送往厄庇墨透斯。","Hephaestus shapes Pandora and the gods give beauty, skills and persuasion before sending her to Epimetheus."],
    ["容器开启","The jar opened","潘多拉开启容器，劳苦与疾病散入世界；希望为何仍留其中成为持续争论。","Her jar releases toil and sickness; why Hope remains inside becomes an enduring interpretive question."],
  ]],
  ["03","得墨忒耳寻找珀耳塞福涅","Demeter Searches for Persephone","女儿被劫使一位母神与整个神界对峙。饥荒迫使宙斯调停，但石榴籽让团聚只能以季节循环实现。","A daughter's abduction sets a mother goddess against the divine order. Famine forces mediation, but pomegranate seeds make reunion seasonal rather than complete.","Homeric Hymn to Demeter","https://chs.harvard.edu/primary-source/homeric-hymn-to-demeter-sb/",["Demeter","Persephone","Hades"],[
    ["花地被劫","Abduction in the meadow","珀耳塞福涅采花时大地裂开，哈得斯驾车将她带入冥界。","As Persephone gathers flowers, the earth opens and Hades carries her below."],
    ["母亲遍寻","The mother's search","得墨忒耳手持火炬九日寻女，赫卡忒与赫利俄斯帮助揭露真相。","Demeter searches nine days with torches until Hecate and Helios help disclose the truth."],
    ["化身凡人","Goddess in disguise","她在厄琉息斯化作老妇，试图使王子不死；身份暴露后要求建立神庙。","At Eleusis she appears as an old woman and attempts to immortalize a prince, then demands a temple when discovered."],
    ["大地绝收","Earth made barren","得墨忒耳停止谷物生长，祭祀与人类生存同时濒临崩溃，宙斯不得不让女儿返回。","Demeter stops grain, threatening both human life and divine offerings until Zeus orders Persephone's return."],
    ["石榴与周期","Pomegranate and cycle","因吃下石榴籽，珀耳塞福涅必须部分时间留在冥界；母女往返成为季节与秘仪的框架。","Because she ate pomegranate seeds, Persephone spends part of each cycle below, framing seasons and mystery rites."],
  ]],
  ["04","雅典娜争夺雅典","Athena and the Contest for Athens","雅典的守护神传说把城邦身份解释为一次礼物竞赛：海权与战马的力量对上橄榄树代表的生产、和平与长期繁荣。","Athens explains its civic identity through a contest of gifts: maritime and equestrian power against the olive's promise of production, peace and durable prosperity.","Apollodorus · Library 3.14.1 · later Attic traditions","https://www.theoi.com/Text/Apollodorus3.html",["Athena","Poseidon","Athens"],[
    ["新城需要守护者","A city seeks a patron","阿提卡新城的神圣归属尚未决定，波塞冬与雅典娜分别提出权利。","A new Attic city's divine patronage is unsettled, and Poseidon and Athena each claim it."],
    ["三叉戟击地","The trident strikes","波塞冬击打岩石，产生咸水泉；部分版本把礼物写作战马。","Poseidon strikes rock and produces a salt spring; some versions make the gift a horse."],
    ["橄榄树生长","The olive appears","雅典娜种下橄榄，提供木材、油料和食物，也象征可持续的城市生活。","Athena plants the olive, offering timber, oil and food as a basis for durable civic life."],
    ["城邦作出选择","The city chooses","诸神、国王或市民依版本不同作出裁决，雅典娜获胜，城市以她命名。","Gods, king or citizens judge depending on the version; Athena wins and the city takes her name."],
    ["竞争留下余波","The rivalry remains","波塞冬的愤怒以洪水或诅咒表现，提醒雅典身份仍须同时面对陆地与海洋力量。","Poseidon's anger appears as flood or curse, reminding Athens that its identity still depends on both land and sea."],
  ]],
  ["05","珀耳修斯与美杜莎","Perseus and Medusa","一项本意让英雄送死的任务，因神助、隐身与反射技术而逆转；美杜莎之首随后从威胁变成雅典娜胸甲上的护符。","A lethal assignment is reversed through divine tools, invisibility and reflected sight; Medusa's head then changes from threat into Athena's protective emblem.","Apollodorus · Library 2.4 · Ovid, Metamorphoses 4","https://www.theoi.com/Text/Apollodorus2.html",["Perseus","Athena","Medusa"],[
    ["不可能的贡礼","An impossible gift","波吕得克忒斯要求珀耳修斯带回美杜莎首级，希望借任务除掉他。","Polydectes demands Medusa's head, intending the quest to remove Perseus."],
    ["寻找格赖埃","Finding the Graeae","英雄夺取共享之眼，逼迫格赖埃指向能提供神具的宁芙。","He takes the Graeae's shared eye and forces them to reveal the nymphs who hold divine equipment."],
    ["借倒影接近","Approach by reflection","雅典娜让他通过光亮盾面观察，避免直视会使人石化的美杜莎。","Athena guides him by the shield's reflection so he never meets Medusa's petrifying gaze."],
    ["斩首与逃脱","Decapitation and escape","珀耳修斯在美杜莎沉睡时斩首，借隐身头盔逃离追击。","Perseus beheads her in sleep and escapes pursuit under the cap of invisibility."],
    ["武器变护符","Weapon becomes aegis","他用首级救出安德洛墨达并惩罚敌人，最后将其交给雅典娜置于埃癸斯上。","He uses the head to rescue Andromeda and punish enemies, then gives it to Athena for the aegis."],
  ]],
  ["06","赫拉克勒斯的十二劳役","The Twelve Labors of Heracles","十二劳役不是简单的怪物清单，而是一条赎罪路线：英雄必须接受较弱国王的命令，在世界边缘清理暴力，并逐渐取得通往神化的资格。","The labors are more than a monster list: an atonement route under an inferior king, carrying violence to the world's edges and gradually preparing apotheosis.","Apollodorus · Library 2.4.12–2.5","https://www.theoi.com/Text/Apollodorus2.html",["Heracles","Hera","Labors"],[
    ["疯狂与罪责","Madness and guilt","赫拉使赫拉克勒斯陷入疯狂并杀害家人；神谕命他服从欧律斯透斯以赎罪。","Hera drives Heracles mad and he kills his family; an oracle orders service to Eurystheus as atonement."],
    ["征服近域怪物","Nearby monsters","涅墨亚狮、九头蛇等任务检验蛮力，也迫使他学习火、计谋与协助。","The Nemean Lion and Hydra test strength while forcing him to use fire, planning and assistance."],
    ["捕获而非杀戮","Capture rather than kill","牝鹿、野猪和公牛等任务要求控制力量，不能只靠毁灭完成。","Hind, boar and bull require controlled force rather than simple destruction."],
    ["抵达世界边缘","Edges of the world","他前往亚马孙、赫斯珀里得斯花园和革律翁之岛，英雄地理扩展到已知世界之外。","Journeys to the Amazons, Hesperides and Geryon's island extend heroic geography beyond the familiar world."],
    ["冥界与神化","Underworld and apotheosis","最后带回刻耳柏洛斯，证明能越过生死边界；死后其神性升上奥林匹斯。","Bringing Cerberus up proves he can cross death's boundary; after mortal death his divine part reaches Olympus."],
  ]],
  ["07","忒修斯与弥诺陶洛斯","Theseus and the Minotaur","迷宫故事把个人英雄主义与雅典政治解放相连：忒修斯结束人质贡奉，却也因遗忘信号导致父王死亡。","The labyrinth joins individual heroism to Athenian liberation: Theseus ends the human tribute, but a forgotten signal kills his father.","Apollodorus · Epitome 1 · Plutarch, Theseus","https://www.theoi.com/Text/ApollodorusE.html",["Theseus","Ariadne","Minotaur"],[
    ["雅典缴纳人质","Athens sends tribute","战败后的雅典定期把少年少女送往克里特，成为迷宫中怪物的牺牲品。","Defeated Athens sends youths to Crete as victims for the creature in the labyrinth."],
    ["王子主动同行","The prince volunteers","忒修斯加入贡船，承诺杀死弥诺陶洛斯并终止屈辱。","Theseus joins the tribute ship, promising to kill the Minotaur and end the humiliation."],
    ["阿里阿德涅给线","Ariadne gives the thread","米诺斯之女爱上英雄，提供线团和脱身方案，要求他带自己离开。","Minos's daughter gives thread and an escape plan in exchange for passage away."],
    ["迷宫中的胜利","Victory in the maze","忒修斯杀死怪物并沿线返回，带走同伴与阿里阿德涅。","Theseus kills the monster, follows the thread out and escapes with the captives and Ariadne."],
    ["白帆被遗忘","The sail forgotten","返航时未换上约定的白帆，埃勾斯误以为儿子死亡而投海；胜利伴随王位继承。","He forgets the promised white sail; Aegeus leaps to his death, and liberation becomes succession."],
  ]],
  ["08","金羊毛远征","The Quest for the Golden Fleece","阿尔戈英雄的集体远征从王位争夺开始，却依靠一位异邦公主完成；成功的代价是美狄亚对家庭和故土的连续背叛。","The Argonauts' collective quest begins in a succession dispute but succeeds through a foreign princess, at the cost of Medea's successive betrayals of family and homeland.","Apollonius Rhodius · Argonautica","https://www.theoi.com/Text/ApolloniusRhodius1.html",["Jason","Medea","Argonauts"],[
    ["王位与任务","A throne and a task","珀利阿斯夺取王位，命伊阿宋去科尔喀斯取回金羊毛。","Pelias holds the throne and orders Jason to retrieve the Golden Fleece from Colchis."],
    ["英雄集结","Heroes assemble","阿尔戈船汇集赫拉克勒斯、俄耳甫斯等人物，穿越海峡、岛屿与怪物领域。","The Argo gathers figures such as Heracles and Orpheus and crosses straits, islands and monstrous zones."],
    ["美狄亚被爱欲击中","Medea falls in love","赫拉与阿佛洛狄忒安排美狄亚爱上伊阿宋，她以魔药保护他完成套牛和播种战士等任务。","Hera and Aphrodite make Medea love Jason; her drugs protect him through the bulls and earthborn warriors."],
    ["金羊毛被夺","The Fleece taken","美狄亚使守护龙沉睡，伊阿宋取走羊毛，两人连夜逃亡。","Medea puts the guardian serpent to sleep, Jason takes the Fleece and they flee by night."],
    ["归还并不等于复位","Return without restoration","远征成功并未带来稳定王权；谋杀、流亡和伊阿宋后来的背叛把胜利转为悲剧。","The successful return brings no stable kingship; murder, exile and Jason's later betrayal turn victory into tragedy."],
  ]],
  ["09","俄耳甫斯下冥界","Orpheus Descends for Eurydice","这则故事把艺术的力量推到生死边界：音乐能使冥界暂时改变规则，却无法消除人的怀疑、时间感与回望冲动。","The story tests art at the boundary of death: music can suspend underworld law, but cannot erase doubt, time or the impulse to look back.","Virgil · Georgics 4 · Ovid, Metamorphoses 10","https://www.theoi.com/Text/OvidMetamorphoses10.html",["Orpheus","Eurydice","Underworld"],[
    ["婚礼后的死亡","Death after the wedding","欧律狄刻被蛇咬死，俄耳甫斯拒绝让婚姻如此结束。","Eurydice dies from a snakebite, and Orpheus refuses to accept the marriage's abrupt end."],
    ["歌声打开道路","Song opens the way","他的音乐使亡灵、刑罚和守门怪物停下，抵达哈得斯与珀耳塞福涅面前。","His music stills shades, punishments and guardians, bringing him before Hades and Persephone."],
    ["冥王破例","The rulers make an exception","冥神允许欧律狄刻跟随返回，条件是到达人间前不得回头看她。","The rulers let Eurydice follow on condition that he not look back before reaching daylight."],
    ["临界处回望","The look at the threshold","接近出口时，俄耳甫斯因不安回头，欧律狄刻第二次被拉回死亡。","Near the exit, uncertainty makes him turn, and Eurydice is drawn back a second time."],
    ["哀悼成为余生","Mourning becomes a life","再次进入的请求被拒绝；俄耳甫斯的余生与死亡继续把音乐、失落和记忆绑在一起。","A second passage is refused; his later life and death keep music bound to loss and remembrance."],
  ]],
  ["10","阿喀琉斯的愤怒","The Wrath of Achilles","《伊利亚特》不叙述整场特洛伊战争，而聚焦阿喀琉斯退出战斗到重新理解敌人痛苦的短暂时期；荣耀的代价由愤怒、友谊和哀悼逐层揭开。","The Iliad does not narrate the whole Trojan War; it follows Achilles from withdrawal to recognition of an enemy's grief, exposing glory through anger, friendship and mourning.","Homer · Iliad","https://chs.harvard.edu/primary-source/homeric-iliad-sb/",["Achilles","Patroclus","Hector"],[
    ["战利品之争","The quarrel over prizes","阿伽门农夺走布里塞伊斯，阿喀琉斯认为荣誉被践踏，率部退出战斗。","Agamemnon takes Briseis; Achilles treats it as an assault on honor and withdraws."],
    ["希腊军崩退","The Greeks collapse","宙斯应忒提斯请求让特洛伊人占优，使联军明白缺少阿喀琉斯的代价。","At Thetis's request Zeus lets the Trojans prevail, exposing the cost of Achilles's absence."],
    ["帕特洛克罗斯战死","Patroclus falls","帕特洛克罗斯穿上好友铠甲救援，却被赫克托耳杀死，个人愤怒转为复仇。","Patroclus wears his friend's armor to rescue the Greeks but is killed by Hector, turning anger into revenge."],
    ["赫克托耳之死","Hector killed","阿喀琉斯重返战场杀死赫克托耳，并拖曳尸体，拒绝正常葬礼秩序。","Achilles returns, kills Hector and abuses the body, refusing ordinary funeral order."],
    ["普里阿摩斯的请求","Priam's appeal","老王亲吻杀子者的手，请求归还尸体；共同哀痛使阿喀琉斯短暂恢复人性边界。","The old king kisses his son's killer's hands and asks for the body; shared grief briefly restores a human boundary."],
  ]],
]);

const greekConcepts: ConceptRecord[] = [
  ["命运与份额","Moira · Fate","Μοῖρα","既是命定份额，也是人格化命运女神；宙斯权力极大，却不总能随意改写英雄的死亡节点。","A destined share and the personified Fates; Zeus is supreme, yet does not simply rewrite every appointed death.","Homer · Iliad · Hesiod, Theogony"],
  ["荣誉与盛名","Timē · Kleos","τιμή · κλέος","英雄社会以可见的荣誉份额衡量地位，以被后世传唱的盛名抵抗短暂生命；二者冲突推动《伊利亚特》。","Visible honor marks status, while remembered fame answers mortality; their conflict drives the Iliad.","Homeric epics"],
  ["宾主之道","Xenia","ξενία","陌生人、主人与宙斯之间的互惠规范。违背款待会把私人冒犯升级为神圣与政治危机。","Reciprocal obligations among stranger, host and Zeus; violating hospitality turns private offense into sacred and political crisis.","Odyssey · Iliad"],
  ["狂妄与报应","Hubris · Nemesis","ὕβρις · νέμεσις","越过人的尺度、羞辱他者或挑战神圣边界会引来纠正性反作用；并非所有灾难都可简化成这一公式。","Exceeding human measure or sacred boundaries invites corrective reaction, though not every tragedy reduces to this formula.","Archaic poetry · Attic tragedy"],
  ["净化与污染","Katharsis · Miasma","κάθαρσις · μίασμα","流血、亲族罪行和接触死亡可造成污染，需要流亡、仪式或审判恢复共同体秩序。","Bloodshed, kin-crime and death create pollution requiring exile, ritual or judgment to restore communal order.","Greek tragedy · ritual traditions"],
  ["英雄崇拜","Hero Cult","ἥρως","英雄死后可在墓地和地方祭祀中成为具有保护或危险力量的存在，与奥林匹斯神崇拜并不相同。","Dead heroes can become powerful local presences at tomb and cult site, distinct from Olympian worship.","Cult inscriptions · Pausanias"],
  ["冥界与亡灵","Underworld","Ἅιδης","亡者多作为无力的影子存在，但秘仪、英雄下冥界和哲学传统又提出惩罚、奖赏与净化的不同图景。","The dead are often weak shades, while mysteries, descents and philosophy add punishment, reward and purification.","Homer · Homeric Hymns · Orphic traditions"],
  ["口传、诗人与版本","Poets & Variants","ἀοιδός","荷马史诗、赫西俄德、赞歌、悲剧和地方祭仪并不组成单一教典；同一神话出现相互矛盾的谱系是常态。","Homer, Hesiod, hymns, tragedy and local cult never form one canon; contradictory genealogies are normal.","Cross-textual reading principle"],
].map(([zh,en,native,summaryZh,summaryEn,source])=>({zh,en,native,summaryZh,summaryEn,source}));

export const greekData: MythDataset = {
  figures: greekFigures, edges: greekEdges, lenses: greekLenses, stories: greekStories, concepts: greekConcepts,
  ui: {
    graphTitleZh: "希腊神族与英雄关系", graphTitleEn: "Greek gods and heroic lineages", graphHintZh: "切换神代、奥林匹斯与英雄谱系", graphHintEn: "Move across divine generations and heroic lines",
    storiesIntroZh: "以《神谱》、荷马史诗、赞歌、悲剧与神话汇编为主要线索；每则故事扩展为五段脉络，并标注文本差异。", storiesIntroEn: "Primary trails run through Hesiod, Homer, hymns, tragedy and mythographic handbooks; each story uses a five-part arc and flags variants.",
    indexIntroZh: "从原初神、泰坦、奥林匹斯诸神到英雄时代浏览人物，并查看跨世代亲缘、冲突与神助。", indexIntroEn: "Browse primordial beings, Titans, Olympians and heroic figures with cross-generational kinship, conflict and patronage.",
    conceptsIntroZh: "以命运、荣誉、宾主之道、污染与英雄崇拜理解故事背后的古希腊语境。", conceptsIntroEn: "Read the myths through fate, honor, hospitality, pollution and hero cult.",
    noteZh: "希腊神话没有统一教典。荷马、赫西俄德、悲剧诗人、地方祭祀与后世汇编常保留互不相同的出生、婚姻和结局版本。", noteEn: "Greek mythology has no single canon. Homer, Hesiod, tragedy, local cult and later handbooks preserve competing births, marriages and endings.",
    filtersZh: ["原初与泰坦","奥林匹斯神","变形与边界","英雄与远征"], filtersEn: ["Primordial & Titans","Olympian order","Transformation & limits","Heroes & quests"],
  },
};

const romanFigures = figuresFrom([
  ["jupiter", "朱庇特", "Jupiter", "Iuppiter", "天空、誓约与国家主权", "Sky, oaths and state sovereignty", "罗马最高天神，名字保留“天父”含义；在卡庇托利欧与朱诺、弥涅耳瓦组成国家三神。其形象后来大量吸收宙斯叙事，但公共誓约与凯旋仪式尤具罗马性。", "Rome's supreme sky god and 'sky-father,' worshiped with Juno and Minerva on the Capitoline. Later stories absorb Zeus, while oaths and triumph remain distinctly Roman.", "Livy · Roman cult and inscriptions", "preservation"],
  ["juno", "朱诺", "Juno", "Iuno", "女性生命、婚姻与国家守护", "Women's life, marriage and state protection", "兼具卢西娜、莫涅塔、雷吉娜等称号，守护分娩、婚姻和国家。在《埃涅阿斯纪》中，她因特洛伊旧怨持续阻碍埃涅阿斯。", "With titles such as Lucina, Moneta and Regina, she protects birth, marriage and state. In the Aeneid, old hostility to Troy makes her Aeneas's chief divine opponent.", "Virgil · Aeneid · Ovid, Fasti", "preservation"],
  ["minerva", "弥涅耳瓦", "Minerva", "Minerva", "智慧、技艺与城市防卫", "Wisdom, craft and civic defense", "卡庇托利欧三神之一，与手工业、学习和有策略的战争相关。她与雅典娜高度对应，但罗马节庆与行业团体赋予她独立礼仪位置。", "One of the Capitoline triad, linked to craft, learning and strategic war. Closely identified with Athena but independently rooted in Roman festivals and guilds.", "Ovid · Fasti 3 · Roman cult", "preservation"],
  ["mars", "玛尔斯", "Mars", "Mars", "战争、农地与罗马祖先", "War, fields and Roman ancestry", "不仅是战神，也与春季、农田和共同体边界相关；作为罗慕路斯与雷穆斯之父，他位于罗马起源神话核心。", "More than a war god, he belongs to spring, fields and communal boundaries. As father of Romulus and Remus he stands at the center of Roman origins.", "Livy 1 · Ovid, Fasti 3", "preservation"],
  ["venus", "维纳斯", "Venus", "Venus", "欲望、繁衍与罗马谱系", "Desire, generation and Roman lineage", "早期关联花园与繁衍，后与阿佛洛狄忒融合。作为埃涅阿斯之母和尤利乌斯家族祖先，她把爱欲转化为国家血统。", "Early goddess of growth and attraction, later fused with Aphrodite. As Aeneas's mother and Julian ancestor, she turns desire into state genealogy.", "Virgil · Aeneid · Lucretius 1", "transformation"],
  ["neptune", "尼普顿", "Neptune", "Neptunus", "水域、海洋与马", "Waters, sea and horses", "罗马水神，后与波塞冬深度融合而成为海王；《埃涅阿斯纪》中他平息朱诺引发的风暴，维护神圣航行秩序。", "Roman god of waters, later fused with Poseidon as sea ruler. In the Aeneid he stills Juno's storm and restores order to navigation.", "Virgil · Aeneid 1 · Roman cult", "preservation"],
  ["mercury", "墨丘利", "Mercury", "Mercurius", "交易、使令与跨界移动", "Trade, messages and movement", "商旅与利润之神，后来承担赫尔墨斯的使者和引魂功能。《埃涅阿斯纪》中他提醒埃涅阿斯离开迦太基、服从命运。", "God of commerce and profit who later takes Hermes' messenger and psychopomp roles. In the Aeneid he recalls Aeneas from Carthage to fate.", "Virgil · Aeneid 4 · Ovid, Fasti 5", "devotion"],
  ["vulcan", "伏尔甘", "Vulcan", "Vulcanus", "毁灭之火与锻造", "Destructive fire and smithcraft", "掌管危险火焰并通过祭礼被安抚，后与赫淮斯托斯融合为神匠。他为埃涅阿斯打造盾牌，盾上预示罗马未来。", "God of dangerous fire, ritually appeased and later fused with Hephaestus as smith. He forges Aeneas's shield, where Rome's future is pictured.", "Virgil · Aeneid 8 · Roman cult", "transformation"],
  ["vesta", "维斯塔", "Vesta", "Vesta", "炉火、家屋与国家连续性", "Hearth, household and civic continuity", "家庭与罗马国家炉火女神。维斯塔贞女守护永恒火焰，使家屋中心与城邦延续相互映照。", "Goddess of household and state hearth. The Vestal Virgins guard the undying flame, joining domestic center to civic continuity.", "Ovid · Fasti 6 · Roman cult", "preservation"],
  ["ceres", "刻瑞斯", "Ceres", "Ceres", "谷物、母性与平民秩序", "Grain, motherhood and plebeian order", "谷物女神，与利贝尔、利贝拉构成阿文提诺三神；后与得墨忒耳叙事融合，其失女故事解释农业周期。", "Goddess of grain and member of the Aventine triad with Liber and Libera. Later Demeter narratives frame her daughter's loss and the agricultural cycle.", "Ovid · Fasti 4 · Roman cult", "preservation"],
  ["proserpina", "普洛塞庇娜", "Proserpina", "Proserpina", "冥后与季节往返", "Underworld queen and seasonal return", "刻瑞斯之女，后与珀耳塞福涅相互认同。她被普路托带走、又周期返回母亲的故事进入罗马节庆和诗歌。", "Daughter of Ceres, identified with Persephone. Her abduction by Pluto and periodic return enter Roman festival and poetic traditions.", "Ovid · Fasti 4 · Metamorphoses 5", "transformation"],
  ["saturn", "萨图尔努斯", "Saturn", "Saturnus", "播种、黄金时代与旧王", "Sowing, Golden Age and old kingship", "古老播种神，后与克洛诺斯融合。传说他被朱庇特放逐后在拉丁姆开创黄金时代；农神节以角色倒置记忆其丰饶。", "Old sowing god later fused with Cronus. Exiled by Jupiter, he brings a Golden Age to Latium; Saturnalia remembers abundance through temporary reversals.", "Virgil · Aeneid 8 · Ovid, Fasti", "creation"],
  ["janus", "雅努斯", "Janus", "Ianus", "门、开端与时间转折", "Doorways, beginnings and transitions", "双面神凝视进入与离开，掌管门、月份开端和战争和平转换。其神庙之门在战争时开启、和平时关闭。", "Two-faced god of entry and exit, doorways, beginnings and shifts between war and peace. His shrine doors mark the state's condition.", "Ovid · Fasti 1 · Livy 1", "creation"],
  ["diana", "狄安娜", "Diana", "Diana", "月亮、荒野与女性庇护", "Moon, wild nature and women's protection", "意大利本土狩猎和荒野女神，内米湖祭祀尤重要；后与阿耳忒弥斯融合，也守护分娩和逃亡者。", "Italian goddess of hunt and wild nature with a major cult at Nemi, later fused with Artemis and protecting childbirth and fugitives.", "Ovid · Fasti · Roman cult", "preservation"],
  ["apollo_r", "阿波罗", "Apollo", "Apollo", "预言、医治与奥古斯都秩序", "Prophecy, healing and Augustan order", "少数直接保留希腊名的罗马神之一。瘟疫时期被引入，奥古斯都又把阿波罗塑造成秩序、胜利与诗艺的象征。", "One of few Roman gods retaining a Greek name. Introduced against plague and later made by Augustus a sign of order, victory and poetry.", "Livy · Virgil · Augustan cult", "preservation"],
  ["bellona", "贝洛娜", "Bellona", "Bellona", "战争宣告与狂烈", "Declaration and fury of war", "古老战争女神，与玛尔斯关系密切。罗马祭司可在其神庙附近象征性向敌境投矛，完成宣战仪式。", "Ancient war goddess closely linked to Mars. Near her temple, ritual spear-casting could symbolically declare war on foreign ground.", "Roman cult and inscriptions", "transformation"],
  ["fortuna", "福尔图娜", "Fortuna", "Fortuna", "机运、命运与社会位置", "Chance, fortune and social position", "以多种地方和职能称号掌管个人、城市与国家的变动命运。她的轮与舵象征局势迅速逆转和引导。", "Under many local and functional titles she governs shifting fortunes of persons, cities and state; wheel and rudder figure reversal and guidance.", "Cicero · De Divinatione · Roman cult", "transformation"],
  ["lares", "拉瑞斯", "Lares", "Lares", "家宅、道路与地方守护", "Household, roads and local guardians", "复数守护神，存在于家庭、十字路口、田地和国家层级。家祭把祖先记忆、居住空间与日常供奉连接起来。", "Plural guardian powers of household, crossroads, fields and state. Domestic ritual joins memory, inhabited space and everyday offerings.", "Plautus · Ovid, Fasti · domestic cult", "devotion"],
  ["penates", "佩那忒斯", "Penates", "Penates", "储藏、家族与迁徙中的神", "Stores, family and gods in migration", "守护食物储藏与家庭延续的神。埃涅阿斯从特洛伊带走佩那忒斯，使家神也成为国家迁徙与建城合法性的携带物。", "Gods of stores and household continuity. Aeneas carries them from Troy, turning household powers into portable legitimacy for migration and foundation.", "Virgil · Aeneid 2–3", "devotion"],
  ["aeneas", "埃涅阿斯", "Aeneas", "Aeneas", "流亡者、虔敬与罗马祖先", "Exile, piety and Roman ancestry", "维纳斯与安喀塞斯之子，从燃烧的特洛伊带走父亲、儿子和家神。其虔敬意味着把个人欲望置于家庭、神意与未来国家之后。", "Son of Venus and Anchises, carrying father, son and household gods from Troy. His pietas subordinates desire to family, divine command and a future polity.", "Virgil · Aeneid", "devotion"],
  ["dido", "狄多", "Dido", "Dido", "迦太基女王与被中断的建城者", "Carthaginian queen and interrupted founder", "逃亡后建立迦太基的女王。她与埃涅阿斯的结合被神意打断，死亡把私人背叛转化为罗马—迦太基敌对的神话前史。", "Exiled founder of Carthage. Her union with Aeneas is broken by divine destiny, and death turns private abandonment into mythic prehistory for Roman-Carthaginian hostility.", "Virgil · Aeneid 1 and 4", "devotion"],
  ["romulus", "罗慕路斯", "Romulus", "Romulus", "建城者、首王与奎里努斯", "Founder, first king and Quirinus", "玛尔斯与雷亚·西尔维娅之子，与雷穆斯共同获狼哺育。建城边界争执导致弑弟，死后又被神化为奎里努斯。", "Son of Mars and Rhea Silvia, nursed with Remus by a she-wolf. A boundary dispute ends in fratricide; after death he becomes Quirinus.", "Livy 1.3–16 · Plutarch, Romulus", "devotion"],
  ["remus", "雷穆斯", "Remus", "Remus", "双生建城者与边界牺牲", "Twin founder and boundary victim", "罗慕路斯的孪生兄弟，在选址与神兆竞争中失败。越过新城墙后被杀，使罗马边界从一开始便与亲族鲜血相连。", "Romulus's twin, defeated in augury over the foundation site. Killed after crossing the new wall, he binds Rome's boundary to kin-blood from the start.", "Livy 1.6–7 · Plutarch, Romulus", "devotion"],
  ["rhea_silvia", "雷亚·西尔维娅", "Rhea Silvia", "Rhea Silvia", "维斯塔贞女与双生子之母", "Vestal mother of the twins", "被迫成为维斯塔贞女以阻断王族后裔，却因玛尔斯怀孕生下双子。她的身体成为王朝压制与神圣续嗣的交点。", "Forced into Vestal service to prevent dynastic heirs, she bears twins by Mars; her body becomes the junction of political suppression and sacred succession.", "Livy 1.3–4", "devotion"],
  ["numa", "努马", "Numa Pompilius", "Numa Pompilius", "第二王与宗教制度建立者", "Second king and ritual lawgiver", "传说中的罗马第二王，以和平、历法、祭司团和仪式制度取代罗慕路斯式武力；宁芙埃革里娅被视为其神圣顾问。", "Rome's legendary second king, replacing Romulean force with peace, calendar, priesthoods and rites; the nymph Egeria serves as divine counselor.", "Livy 1.18–21 · Plutarch, Numa", "devotion"],
  ["egeria", "埃革里娅", "Egeria", "Egeria", "泉水、神谕与王权顾问", "Spring, prophecy and royal counsel", "与泉水和林地相关的宁芙，传说在夜间向努马传授宗教制度。她使法律能够被叙述为神人协商的结果。", "Nymph of springs and groves who instructs Numa by night, allowing ritual law to be narrated as negotiation between human ruler and divine wisdom.", "Livy 1.19 · Ovid, Metamorphoses 15", "devotion"],
  ["turnus", "图尔努斯", "Turnus", "Turnus", "拉丁战士与婚姻竞争者", "Latin warrior and marriage rival", "鲁图利人领袖，因拉维尼娅婚约与埃涅阿斯开战。他是阻碍特洛伊人定居的敌人，也是为本土荣誉而战的悲剧对手。", "Rutulian leader who wars with Aeneas over Lavinia. He is both obstacle to Trojan settlement and tragic defender of local honor.", "Virgil · Aeneid 7–12", "devotion"],
  ["camilla", "卡弥拉", "Camilla", "Camilla", "沃尔西女战士与狄安娜信徒", "Volscian warrior and devotee of Diana", "由父亲奉献给狄安娜、在荒野长大的女战士。她以速度和武艺抵抗特洛伊人，死亡又暴露战场荣耀与掠夺欲的张力。", "Dedicated to Diana and raised in the wild, she fights the Trojans with speed and skill. Her death exposes tension between martial glory and desire for spoil.", "Virgil · Aeneid 11", "devotion"],
]);

const romanEdges: RelationEdge[] = [
  ["saturn","jupiter","父子与神权更替","Father, son & succession","conflict"], ["jupiter","juno","兄妹与配偶","Siblings & consorts","family"],
  ["jupiter","minerva","父女与融合谱系","Father · daughter","family"], ["mars","rhea_silvia","双生子父母","Parents of the twins","family"],
  ["rhea_silvia","romulus","母子","Mother · son","family"], ["rhea_silvia","remus","母子","Mother · son","family"],
  ["romulus","remus","双生兄弟与建城冲突","Twins & foundation conflict","conflict"], ["venus","aeneas","母子与护佑","Mother · son & patronage","family"],
  ["aeneas","penates","携带家神","Carries household gods","devotion"], ["juno","aeneas","阻挠命运","Opposes destiny","conflict"],
  ["mercury","aeneas","传达离开命令","Delivers command to depart","devotion"], ["aeneas","dido","爱情与离弃","Love & abandonment","conflict"],
  ["aeneas","turnus","婚约与土地战争","War over marriage and land","conflict"], ["diana","camilla","奉献与护佑","Devotion & patronage","devotion"],
  ["ceres","proserpina","母女","Mother · daughter","family"], ["vulcan","venus","婚姻传统","Marriage tradition","family"],
  ["mars","venus","情人与罗马谱系","Lovers & Roman genealogy","family"], ["jupiter","neptune","神权同盟","Divine peers","family"],
  ["numa","egeria","王与神圣顾问","King & divine counselor","devotion"], ["romulus","numa","第一、第二王","First and second kings","source"],
  ["lares","penates","家祭并列","Household cult pair","devotion"], ["vesta","lares","炉火与家宅","Hearth & household","devotion"],
  ["jupiter","mars","国家主权与战争","Sovereignty & war","cosmic"], ["jupiter","minerva","卡庇托利欧三神","Capitoline triad","cosmic"],
  ["juno","minerva","卡庇托利欧三神","Capitoline triad","cosmic"], ["janus","vesta","仪式开端与中心","Ritual opening & center","devotion"],
].map(([from,to,zh,en,kind])=>({from,to,zh,en,kind}));

const romanLenses: Record<string, GraphLens> = {
  state: { zh: "国家诸神与公共秩序", en: "State gods & public order", keys: ["jupiter","juno","minerva","mars","venus","neptune","mercury","vulcan","vesta","apollo_r","diana","bellona"] },
  native: { zh: "本土神、家神与礼仪", en: "Italic gods & household cult", keys: ["janus","saturn","vesta","mars","ceres","fortuna","lares","penates","numa","egeria","jupiter","juno"] },
  aeneid: { zh: "《埃涅阿斯纪》谱系", en: "Aeneid lineages", keys: ["aeneas","venus","juno","jupiter","mercury","neptune","vulcan","dido","turnus","camilla","penates","mars"] },
  foundation: { zh: "罗马建城与早期王政", en: "Foundation & early kings", keys: ["mars","rhea_silvia","romulus","remus","jupiter","vesta","lares","penates","numa","egeria","janus","saturn"] },
};

const romanStories = storiesFrom([
  ["01","埃涅阿斯逃离特洛伊","Aeneas Escapes Troy","燃烧的特洛伊把英雄使命从战场胜负转向保存连续性：埃涅阿斯必须携带父亲、儿子与家神离开，同时接受妻子克瑞乌萨无法同行。","Burning Troy changes heroism from winning battle to preserving continuity: Aeneas carries father, son and gods, while accepting that Creusa cannot follow.","Virgil · Aeneid 2","https://scaife.perseus.org/library/urn:cts:latinLit:phi0690.phi003.perseus-eng2/",["Aeneas","Troy","Penates"],[
    ["木马进入城中","The horse enters Troy","特洛伊人把木马拖入城内，无视拉奥孔与卡珊德拉的警告。","The Trojans pull the horse inside despite warnings from Laocoon and Cassandra."],
    ["亡灵发出警告","A ghost warns","赫克托耳亡灵告诉埃涅阿斯城市已经失守，应保存特洛伊神圣遗产。","Hector's ghost tells Aeneas the city is lost and its sacred inheritance must be saved."],
    ["从战斗转向撤离","From battle to evacuation","埃涅阿斯最初投入巷战，随后理解继续战斗只是无意义死亡。","Aeneas first joins street fighting, then recognizes that resistance has become pointless death."],
    ["三代人离城","Three generations depart","他背负安喀塞斯、牵着阿斯卡尼俄斯，并带走佩那忒斯，形成罗马虔敬的经典图像。","He carries Anchises, leads Ascanius and bears the Penates—the classic image of Roman pietas."],
    ["克瑞乌萨失散","Creusa is lost","妻子在逃亡中消失，其亡灵预告意大利的新婚姻与王国；私人哀悼被迫让位于未来使命。","His lost wife's ghost foretells marriage and rule in Italy, forcing private grief beneath future mission."],
  ]],
  ["02","狄多与埃涅阿斯","Dido and Aeneas","两位流亡建城者的相遇本可形成另一种历史，却被神意和帝国未来拆散；爱情、责任与政治记忆在狄多之死中互相冲撞。","Two exiled founders might have made another history, but divine destiny separates them; love, duty and political memory collide in Dido's death.","Virgil · Aeneid 1 and 4","https://topostext.org/work/245",["Dido","Aeneas","Mercury"],[
    ["风暴抵达迦太基","Storm to Carthage","朱诺引发风暴，埃涅阿斯舰队被迫靠近狄多正在建设的新城。","Juno's storm drives Aeneas to Dido's rising city."],
    ["爱欲被安排","Desire arranged","维纳斯与朱诺以不同目的促成两人结合，洞穴事件的婚姻意义保持暧昧。","Venus and Juno arrange the union for different ends; the cave's marital meaning remains disputed."],
    ["城市建设停滞","Building stops","狄多把注意力转向埃涅阿斯，迦太基工程与政治声誉开始受损。","Dido turns toward Aeneas while Carthage's works and her public standing falter."],
    ["墨丘利催促离开","Mercury commands departure","朱庇特派墨丘利提醒埃涅阿斯意大利使命，他秘密准备启航。","Jupiter sends Mercury to recall Aeneas to Italy, and he prepares to sail secretly."],
    ["诅咒与死亡","Curse and death","狄多自杀并诅咒两族永远敌对；私人决裂被史诗改写为布匿战争的远因。","Dido kills herself and curses the peoples to enmity, turning private rupture into prehistory for the Punic Wars."],
  ]],
  ["03","埃涅阿斯下冥界","Aeneas Descends to the Underworld","冥界之旅把失去的父亲变成未来国家的解释者。埃涅阿斯不仅看见死者，也看见罗马历史被投射成尚未出生的灵魂队列。","The underworld turns a lost father into interpreter of a future state. Aeneas sees not only the dead but Roman history staged as souls awaiting birth.","Virgil · Aeneid 6","https://topostext.org/work/245",["Aeneas","Sibyl","Anchises"],[
    ["金枝作为通行证","The Golden Bough","库迈女预言者要求埃涅阿斯找到金枝并安葬同伴，才可进入亡者世界。","The Cumaean Sibyl requires the Golden Bough and burial of a companion before descent."],
    ["穿越亡灵区域","Regions of the dead","他经过夭折者、冤死者和因爱自尽者，看见狄多却无法修复旧伤。","He passes untimely dead, the falsely condemned and suicides for love, meeting Dido without repairing the wound."],
    ["惩罚与福地","Punishment and blessed fields","预言者解释塔耳塔罗斯与极乐地，使冥界呈现道德区分。","The Sibyl explains Tartarus and Elysium, giving the afterlife moral geography."],
    ["父子重逢","Father and son reunite","安喀塞斯说明灵魂净化与再生，并展示未来罗马英雄。","Anchises explains purification and rebirth, then displays future Roman figures."],
    ["从象牙门返回","Return through ivory","埃涅阿斯从象牙梦门返回，其暧昧性提醒读者未来预言既宏大也需要质疑。","Aeneas exits through the ivory gate of dreams, an ambiguity that keeps imperial prophecy open to doubt."],
  ]],
  ["04","拉丁姆战争与图尔努斯之死","War in Latium and the Death of Turnus","《埃涅阿斯纪》后半把建国使命变成对本土居民的战争。婚约、神意和复仇逐渐收束到埃涅阿斯是否饶恕图尔努斯的最后一刻。","The Aeneid's second half turns foundation into war against local peoples. Marriage, fate and revenge converge on whether Aeneas will spare Turnus.","Virgil · Aeneid 7–12","https://topostext.org/work/245",["Aeneas","Turnus","Latium"],[
    ["婚约引发冲突","Marriage triggers war","预言要求拉维尼娅嫁给外来者，图尔努斯的既有婚约和朱诺干预使局势爆炸。","A prophecy promises Lavinia to a foreigner; Turnus's claim and Juno's intervention ignite war."],
    ["盟友重新组合","Alliances form","埃涅阿斯寻求埃文德、伊特鲁里亚人与维纳斯神助，拉丁阵营也聚集诸族。","Aeneas gains Evander, Etruscans and Venus's aid as Turnus gathers Italian allies."],
    ["帕拉斯战死","Pallas is killed","图尔努斯杀死青年帕拉斯并夺取腰带，建立最后复仇的物证。","Turnus kills young Pallas and takes his belt, creating the token that will decide the ending."],
    ["决斗决定战争","Duel decides the war","双方约定单挑却再度混战，最终埃涅阿斯追上负伤的图尔努斯。","A duel agreement collapses into battle before Aeneas finally corners wounded Turnus."],
    ["怜悯被腰带打断","Mercy interrupted","埃涅阿斯一度犹豫，看到帕拉斯腰带后以复仇之名杀死求饶者，史诗戛然而止。","Aeneas hesitates, then sees Pallas's belt and kills the supplicant in vengeance; the poem stops abruptly."],
  ]],
  ["05","罗慕路斯与雷穆斯建城","Romulus and Remus Found a City","双生子从弃婴、牧人领袖成长为建城者，却在边界与神兆竞争中走向弑亲。罗马将自身起源叙述为神圣选择与内部暴力同时发生。","The twins rise from exposed infants to pastoral leaders and founders, then turn augury and boundary into fratricide. Rome narrates divine election and internal violence together.","Livy · History of Rome 1.3–7 · Plutarch, Romulus","https://topostext.org/work/165",["Romulus","Remus","Mars"],[
    ["王族双子被遗弃","Royal twins exposed","篡位者得知雷亚·西尔维娅生下玛尔斯之子，命人把双子投入台伯河。","A usurper orders the sons of Mars and Rhea Silvia cast into the Tiber."],
    ["母狼与牧人","Wolf and shepherd","水势把摇篮留在岸边，母狼哺育双子，牧人法乌斯图卢斯把他们养大。","The basket grounds on the bank; a she-wolf nurses the twins and Faustulus raises them."],
    ["恢复阿尔巴王位","Alba restored","兄弟得知身世，推翻篡位者并恢复外祖父努米托尔。","They discover their birth, overthrow the usurper and restore Numitor."],
    ["神兆竞争","The augury contest","选址与谁来命名新城的问题交给鸟兆，但双方对先后与数量的解释冲突。","Augury is used to choose site and name, but priority and number yield conflicting claims."],
    ["越墙与弑弟","Wall and fratricide","雷穆斯嘲讽并跨过新墙，随后被杀；城墙由此成为不可侵犯的政治边界。","Remus mocks and crosses the new wall, then is killed; the boundary becomes politically sacred."],
  ]],
  ["06","萨宾妇女与两个共同体","The Sabine Women and Two Communities","早期罗马缺少女眷，以诱骗和掳掠解决人口危机，引发萨宾战争；被掳妇女最终站在两军之间，使暴力婚姻转化为政治合并。","Early Rome answers its lack of women through deception and abduction, provoking Sabine war; the women themselves halt battle and turn coerced marriages into political union.","Livy · History of Rome 1.9–13","https://topostext.org/work/165",["Romulus","Sabines","Foundation"],[
    ["求婚遭拒","Marriage requests refused","邻邦拒绝与新城通婚，担心罗马出身混杂、缺乏合法性。","Neighboring peoples refuse intermarriage with the new and socially mixed city."],
    ["节庆中的掳掠","Abduction at the games","罗慕路斯邀请周边参加节庆，在信号下罗马人抢走年轻女子。","Romulus invites neighbors to games, then gives the signal for seizure."],
    ["婚姻与承诺","Marriage and promises","罗马人试图以公民权、财产和子女地位说服被掳者接受婚姻。","Romans promise citizenship, property and children's status to secure the marriages."],
    ["萨宾军进入城中","Sabines enter Rome","塔尔佩娅的背叛让萨宾军进入要塞，双方在谷地决战。","Tarpeia's betrayal opens the citadel and battle fills the valley."],
    ["妇女阻止战争","The women intervene","她们抱着子女冲入两军之间，拒绝选择父兄或丈夫，促成共治与合并。","With children in arms, they refuse to choose fathers over husbands and force union and shared rule."],
  ]],
  ["07","努马与埃革里娅","Numa and Egeria","罗马第二王的传说把国家稳定从征服转向仪式：历法、祭司、神庙和誓约被解释为一位和平国王与宁芙长期协商的成果。","The second king's legend moves stability from conquest to ritual: calendar, priesthoods, shrines and oaths emerge from sustained counsel with a nymph.","Livy 1.18–21 · Plutarch, Numa","https://topostext.org/work/165",["Numa","Egeria","Ritual"],[
    ["不愿接受王位","Reluctant kingship","贤者努马最初拒绝王位，认为罗马好战风俗不适合自己。","The sage initially refuses rule, judging Rome's warlike culture unsuited to him."],
    ["通过神兆确认","Augury confirms","接受之前，他要求鸟兆证明王权得到朱庇特认可。","Before accepting, he requires augury to confirm Jupiter's sanction."],
    ["与宁芙相会","Counsel with the nymph","传统称埃革里娅在林泉中向他传授神圣法度。","Tradition says Egeria teaches sacred law in a grove and spring."],
    ["制度化祭祀","Ritual institutions","努马设置祭司、贞女、历法和仪式，使神圣义务成为公共治理。","Numa organizes priests, Vestals, calendar and rites as public governance."],
    ["和平塑造习惯","Peace reshapes custom","雅努斯门在其统治期间关闭，长期和平被描述为通过习惯驯化暴力。","Janus's doors remain shut, and prolonged peace is said to retrain a violent people through habit."],
  ]],
  ["08","刻瑞斯寻找普洛塞庇娜","Ceres Searches for Proserpina","罗马诗人继承希腊母女故事，又把它嵌入西西里地景、节庆日期和农业礼仪。母亲的搜索同时解释季节、谷物与女性祭祀。","Roman poets inherit the Greek mother-daughter myth and place it within Sicilian landscape, festival dates and agrarian ritual.","Ovid · Fasti 4 · Metamorphoses 5","https://www.theoi.com/Text/OvidFasti4.html",["Ceres","Proserpina","Pluto"],[
    ["西西里花地","The Sicilian meadow","普洛塞庇娜采花时被冥王看见并带走，大地裂口随即关闭。","Proserpina is seen while gathering flowers and carried below as Earth closes."],
    ["母亲持炬巡行","The torch-lit search","刻瑞斯以火炬遍行海陆，地方地名成为其搜索路线的记忆。","Ceres crosses land and sea with torches, leaving the search embedded in local geography."],
    ["农业停止","Agriculture fails","她让种子腐烂、耕作失效，以世界饥荒迫使朱庇特回应。","She ruins seed and cultivation, using famine to compel Jupiter's response."],
    ["石榴阻止完全归还","Pomegranate prevents full return","普洛塞庇娜已吃下冥界食物，无法永久离开普路托。","Having eaten underworld food, Proserpina cannot leave Pluto permanently."],
    ["时间被分割","Time divided","一年在母亲与丈夫之间分配，悲伤和谷物复苏进入罗马节庆节奏。","The year is divided between mother and husband, placing grief and grain renewal within Roman festival time."],
  ]],
]);

const romanConcepts: ConceptRecord[] = [
  ["虔敬义务","Pietas","pietas","对神、家庭与国家的多向责任，而非单纯宗教虔诚。埃涅阿斯必须不断让个人欲望服从这些关系。","Relational duty to gods, family and polity, not mere devotion; Aeneas repeatedly subordinates desire to these claims.","Virgil · Aeneid"],
  ["诸神和平","Pax Deorum","pax deorum","通过正确祭礼、誓约与征兆维持人神关系的可运作状态；灾难常提示仪式或道德失衡。","A workable peace with the gods maintained through correct rite, vow and omen; disaster can signal imbalance.","Livy · Cicero · ritual records"],
  ["神意与帝国使命","Fatum","fatum","命运在《埃涅阿斯纪》中保证罗马终将建立，却不免除人物的痛苦、选择与责任。","In the Aeneid fate guarantees Rome's future without erasing suffering, choice or responsibility.","Virgil · Aeneid"],
  ["神祇对应与融合","Interpretatio","interpretatio","罗马人可把外来神与本土神按职能对应，但朱庇特不只是宙斯的翻译；名称、祭司和政治功能仍各有历史。","Romans align foreign and local gods by function, yet Jupiter is not merely Zeus translated; names, priests and civic roles retain histories.","Cross-cultural reading principle"],
  ["家神与祖先","Lares · Penates","Lares · Penates","日常家祭、食物储藏和居住空间中的保护力量；埃涅阿斯把家神携往意大利，使家庭连续性成为国家起源。","Protective powers of household, stores and place; Aeneas carries them to Italy, making domestic continuity a state origin.","Domestic cult · Aeneid"],
  ["神兆与占卜","Augury · Auspicia","auspicia","观察鸟类、雷电等征兆以确认公共行动是否获神认可；神兆解释权本身也可能引发政治冲突。","Reading birds, thunder and signs to confirm divine approval for public acts; control of interpretation can itself be political.","Livy · Cicero, De Divinatione"],
  ["建城与边界","Foundation · Pomerium","pomerium","城市边界是宗教和法律空间，不只是城墙。雷穆斯之死把越界与共同体暴力永久写入罗马起源。","The city boundary is religious and legal, not only a wall; Remus's death writes transgression and violence into foundation.","Livy 1 · Roman law"],
  ["祭历与公民时间","Fasti","fasti","节庆、可处理政务的日期和历史记忆共同组织罗马时间；奥维德借《岁时记》把神话逐月嵌入城市生活。","Festivals, legal days and historical memory organize Roman time; Ovid's Fasti embeds myth month by month in civic life.","Ovid · Fasti"],
].map(([zh,en,native,summaryZh,summaryEn,source])=>({zh,en,native,summaryZh,summaryEn,source}));

export const romanData: MythDataset = {
  figures: romanFigures, edges: romanEdges, lenses: romanLenses, stories: romanStories, concepts: romanConcepts,
  ui: {
    graphTitleZh: "罗马诸神、家神与建城谱系", graphTitleEn: "Roman gods, households and foundation", graphHintZh: "区分本土礼仪、希腊融合与国家起源", graphHintEn: "Separate Italic cult, Greek alignment and civic origins",
    storiesIntroZh: "以《埃涅阿斯纪》、李维、奥维德和罗马祭礼传统为线索，突出罗马神话与国家制度、家族义务和建城记忆的连接。", storiesIntroEn: "Virgil, Livy, Ovid and ritual traditions show Roman myth through state institutions, family duty and foundation memory.",
    indexIntroZh: "除朱庇特等熟悉神名外，也收录雅努斯、家神、维斯塔体系及早期建城人物，避免把罗马神话简化成希腊改名。", indexIntroEn: "Alongside familiar gods, the index includes Janus, household powers, Vestal tradition and founders—Roman myth is more than renamed Greece.",
    conceptsIntroZh: "从虔敬义务、诸神和平、神兆、家神与祭历理解罗马神话的公共和制度性。", conceptsIntroEn: "Pietas, pax deorum, omens, household gods and the ritual calendar reveal Rome's civic emphasis.",
    noteZh: "罗马宗教既保留意大利本土神和仪式，也长期吸收伊特鲁里亚与希腊传统。对应关系是历史融合，不应视作逐字替换。", noteEn: "Roman religion preserves Italic gods and rites while absorbing Etruscan and Greek traditions. Equivalences are historical fusions, not one-to-one translations.",
    filtersZh: ["古老与本土神","国家与秩序","变化、命运与边界","建城、家族与英雄"], filtersEn: ["Old & Italic gods","State & order","Change, fate & boundaries","Founders, family & heroes"],
  },
};

const norseFigures = figuresFrom([
  ["ymir", "尤弥尔", "Ymir", "Ýmir", "原初巨人与世界材料", "Primeval giant and world-material", "在金伦加鸿沟中由火与冰交汇生成的原初存在，霜巨人从其身体繁衍。奥丁兄弟杀死他，以血、肉、骨和头骨建成世界。", "The primeval being formed where fire and ice meet in Ginnungagap. Frost giants grow from him; Odin and his brothers kill him and make the world from his body.", "Völuspá · Gylfaginning 5–8", "creation"],
  ["audhumla", "欧德姆布拉", "Audhumla", "Auðhumla", "原初母牛与滋养", "Primeval cow and nourishment", "以乳汁养育尤弥尔，并舔食含盐冰石，三日后显露布里。她把宇宙最初的生存与另一条神族谱系连接起来。", "She nourishes Ymir with milk and licks salty ice until Buri emerges on the third day, linking primal sustenance to another divine lineage.", "Gylfaginning 6", "creation"],
  ["buri", "布里", "Buri", "Búri", "冰中出现的神祖", "Ancestor revealed from ice", "被欧德姆布拉从冰中舔出的神族祖先，是包尔之父、奥丁兄弟的曾祖。其故事只在斯诺里散文埃达中简短保存。", "Ancestor licked from ice by Audhumla, father of Bor and forebear of Odin's generation. His story survives briefly in Snorri.", "Gylfaginning 6", "creation"],
  ["odin", "奥丁", "Odin", "Óðinn", "王权、诗歌、战争与求知", "Kingship, poetry, war and knowledge", "阿萨神族主神，以一眼换取智慧，又悬挂世界树取得卢恩。他挑选部分阵亡者进入英灵殿，却无法阻止诸神黄昏。", "Chief of the Aesir who trades an eye for wisdom and hangs on the world-tree for runes. He selects some slain for Valhalla but cannot prevent Ragnarok.", "Hávamál · Völuspá · Gylfaginning", "preservation"],
  ["vili", "威利", "Vili", "Vili", "奥丁兄弟与创造意志", "Brother of Odin and creative will", "与奥丁、维共同杀死尤弥尔并塑造世界；三兄弟又赋予阿斯克与恩布拉生命和能力。不同诗文对兄弟名号略有差异。", "With Odin and Ve he kills Ymir, shapes the world and gives life and faculties to Ask and Embla. Sources vary on the brothers' names.", "Völuspá 17–18 · Gylfaginning 8–9", "creation"],
  ["ve", "维", "Ve", "Vé", "神圣空间与创造兄弟", "Sacred space and creative brother", "奥丁和威利的兄弟，参与创造世界与人类。其名字常与神圣地点相关，但独立神话很少保存。", "Brother of Odin and Vili in world and human creation. His name is associated with sacred space, though few independent myths survive.", "Völuspá · Gylfaginning", "creation"],
  ["frigg", "弗丽嘉", "Frigg", "Frigg", "婚姻、预知与王后", "Marriage, foresight and queenship", "奥丁的配偶，知晓命运却很少明言。她为保护巴德尔向万物索取誓言，却遗漏槲寄生，使预防行动成为悲剧条件。", "Odin's queen, knowing fate but seldom speaking it. She secures oaths for Baldr yet omits mistletoe, making protection itself part of tragedy.", "Lokasenna · Gylfaginning 22 and 49", "preservation"],
  ["thor", "索尔", "Thor", "Þórr", "雷霆、力量与人神保护", "Thunder, strength and protection", "奥丁之子、雷神，持妙尔尼尔锤抵御巨人。其故事常把强大力量与食欲、直率和受骗并置，也是人类世界的重要守护者。", "Odin's thunder-god son, wielding Mjolnir against giants. Tales pair strength with appetite, bluntness and deception; he is a major protector of human space.", "Þrymskviða · Hymiskviða · Gylfaginning", "preservation"],
  ["sif", "希芙", "Sif", "Sif", "金发、大地意象与索尔之妻", "Golden hair, earth imagery and Thor's wife", "以金发闻名的索尔配偶。洛基剪去其头发后，侏儒打造会生长的金发，也连带制造诸神重要宝物。", "Thor's wife, famed for golden hair. Loki cuts it off; dwarfs forge living gold hair and, through the wager, several major divine treasures.", "Skáldskaparmál 35", "preservation"],
  ["loki", "洛基", "Loki", "Loki", "诡计、越界与灾变催化者", "Trickery, boundary-crossing and catalyst", "与诸神同行又不断制造危机的边界人物，能改变性别与形态。他既帮助取得宝物，也策划巴德尔之死，并成为诸神黄昏的敌方领袖。", "A boundary-crosser who travels with the gods and repeatedly creates crises, shifting sex and shape. He wins treasures, engineers Baldr's death and leads enemies at Ragnarok.", "Lokasenna · Þrymskviða · Gylfaginning", "transformation"],
  ["baldr", "巴德尔", "Baldr", "Baldr", "光明、梦兆与无辜死亡", "Radiance, dreams and innocent death", "奥丁与弗丽嘉之子，因恶梦预见死亡。万物誓不伤他后，洛基利用槲寄生和盲神霍德尔杀死他。", "Son of Odin and Frigg whose dreams foretell death. After all things swear not to harm him, Loki exploits mistletoe and blind Hodr to kill him.", "Völuspá 31–33 · Gylfaginning 49", "transformation"],
  ["hodr", "霍德尔", "Hodr", "Hǫðr", "盲神与被利用的杀手", "Blind god and manipulated killer", "巴德尔的盲兄弟，在洛基引导下投出槲寄生枝。部分诗歌传统对其主动性和死亡叙述与斯诺里版本不同。", "Baldr's blind brother, guided by Loki to throw mistletoe. Poetic traditions differ from Snorri over his agency and later death.", "Baldrs draumar · Gylfaginning 49", "transformation"],
  ["tyr", "提尔", "Tyr", "Týr", "法律勇气、誓约与战争", "Legal courage, oaths and war", "以维护约定和牺牲闻名的神。在芬里尔绑缚事件中，他把手放入狼口作担保，并在骗局完成后失去右手。", "God of pledged courage and war. During Fenrir's binding he places his hand in the wolf's mouth as surety and loses it when the deception succeeds.", "Lokasenna 38 · Gylfaginning 25 and 34", "preservation"],
  ["heimdall", "海姆达尔", "Heimdall", "Heimdallr", "彩虹桥守望者与人类等级祖先", "Watchman and ancestor of social orders", "听觉与视力超常，守护比弗罗斯特并吹响加拉尔号角。诗歌《里格之歌》又把他与人类社会等级的建立联系起来。", "Supernaturally keen guardian of Bifrost who will sound Gjallarhorn. Rígsthula also links him to the ancestry of human social orders.", "Völuspá · Rígsthula · Gylfaginning", "preservation"],
  ["njord", "尼约德", "Njord", "Njǫrðr", "海运、财富与华纳神族", "Seafaring, wealth and Vanir", "华纳神族成员，在神族战争后作为人质来到阿萨神族。他掌管海风、船运和财富，与山地女神斯卡蒂的婚姻因居所冲突失败。", "A Vanir god sent among the Aesir after their war. He governs sea winds, shipping and wealth; his marriage to mountain goddess Skadi fails over incompatible homes.", "Vafþrúðnismál 39 · Gylfaginning 23", "preservation"],
  ["freyr", "弗雷", "Freyr", "Freyr", "丰饶、和平与王权", "Fertility, peace and sacral kingship", "尼约德之子、弗蕾亚之兄，关联丰收、阳光与和平。他为追求葛德交出能自动战斗的宝剑，导致诸神黄昏时缺少关键武器。", "Son of Njord and brother of Freyja, linked to harvest, sun and peace. He gives away his self-fighting sword to win Gerd, leaving himself exposed at Ragnarok.", "Skírnismál · Gylfaginning 24 and 37", "preservation"],
  ["freyja", "弗蕾亚", "Freyja", "Freyja", "爱欲、魔法、战争与死者", "Desire, magic, war and the slain", "华纳女神，掌握赛德魔法，乘猫车并拥有布里辛项链。她分得部分阵亡者到弗尔克范格，不能简化为单一爱情女神。", "Vanir goddess skilled in seidr, riding a cat-drawn car and owning Brisingamen. She receives part of the battle-slain in Folkvangr and exceeds a simple love-goddess role.", "Grímnismál 14 · Gylfaginning 24", "transformation"],
  ["skadi", "斯卡蒂", "Skadi", "Skaði", "山岳、滑雪与复仇婚姻", "Mountains, skiing and a revenge marriage", "巨人夏基之女，为父复仇来到诸神处并获赔偿。她仅凭双脚选夫而误选尼约德，海滨与雪山生活无法调和。", "Daughter of giant Thjazi who comes armed for compensation. Choosing a husband by feet alone gives her Njord; shore and snowy mountain prove incompatible.", "Skáldskaparmál 1 · Gylfaginning 23", "transformation"],
  ["idunn", "伊敦", "Idunn", "Iðunn", "青春苹果与诸神更新", "Apples of youth and divine renewal", "保管使诸神保持青春的苹果。洛基被迫协助巨人夏基绑架她，诸神迅速衰老，只得迫使洛基将她救回。", "Keeper of apples that renew the gods' youth. Loki helps Thjazi abduct her; the gods age rapidly and force Loki to retrieve her.", "Lokasenna · Skáldskaparmál 1", "preservation"],
  ["bragi", "布拉吉", "Bragi", "Bragi", "诗歌与雄辩", "Poetry and eloquence", "以诗艺和长须著称的神，常被称为伊敦的配偶。其神格可能与早期诗人布拉吉的记忆发生关联。", "God famed for poetry, eloquence and long beard, commonly husband of Idunn. His divinity may intersect with memory of an early poet named Bragi.", "Lokasenna · Gylfaginning 26", "devotion"],
  ["hel", "赫尔", "Hel", "Hel", "亡者领域及其女主人", "Realm and ruler of the dead", "洛基与安格尔波达之女，被奥丁置于地下，接收非战死者。她身体半明半暗，名字同时指其统治领域。", "Daughter of Loki and Angrboda, placed below by Odin to receive many who do not die in battle. Half bright and half dark, she shares her name with the realm.", "Gylfaginning 34", "transformation"],
  ["fenrir", "芬里尔", "Fenrir", "Fenrir", "巨狼、被欺骗的威胁与弑神者", "Wolf, deceived threat and god-slayer", "洛基之子，因预言令诸神恐惧。只有提尔愿意喂养他；诸神以柔软魔绳格莱普尼尔欺骗绑缚，诸神黄昏时他吞噬奥丁。", "Loki's wolf-son feared through prophecy. Tyr alone feeds him; the gods deceive him into Gleipnir, and at Ragnarok he swallows Odin.", "Völuspá · Gylfaginning 34 and 51", "transformation"],
  ["jormungandr", "耶梦加得", "Jormungandr", "Jǫrmungandr", "世界蛇与宇宙边界", "World-serpent and cosmic boundary", "洛基之子，被投入海中后环绕米德加尔特、咬住自己尾巴。索尔多次与其相遇，诸神黄昏时双方同归于尽。", "Loki's serpent-son cast into the sea until he encircles Midgard and bites his tail. Thor meets him repeatedly; at Ragnarok they kill each other.", "Hymiskviða · Gylfaginning 34, 48, 51", "transformation"],
  ["angrboda", "安格尔波达", "Angrboda", "Angrboða", "灾祸之母与巨人女", "Giantess and mother of calamities", "与洛基生下芬里尔、耶梦加得和赫尔的巨人女。保存材料对她描述不多，但其子女构成末世灾变核心。", "Giantess who bears Fenrir, Jormungandr and Hel with Loki. Sources say little else, but her children shape the catastrophe to come.", "Völuspá 40 · Gylfaginning 34", "transformation"],
  ["mimir", "密米尔", "Mimir", "Mímir", "智慧之泉与记忆之首", "Wisdom well and counsel-giving head", "守护世界树根下的智慧泉，奥丁以一眼换取饮水。神族战争后其首级仍被保存并向奥丁提供建议。", "Keeper of the wisdom well beneath the world-tree, where Odin trades an eye for a drink. After the gods' war his preserved head continues to counsel Odin.", "Völuspá 28 · Gylfaginning 15", "devotion"],
  ["norns", "诺恩三女神", "Norns", "Nornir", "命运、时间与世界树养护", "Fate, time and care of the world-tree", "乌尔德、薇儿丹蒂、斯库尔德居于世界树根旁，刻定生命份额并以水和泥养护树身。其他诺恩也可决定个体命运。", "Urd, Verdandi and Skuld dwell by the tree's root, allot lives and tend Yggdrasil with water and clay; other norns shape individual fates.", "Völuspá 19–20 · Gylfaginning 15", "creation"],
  ["surtr", "苏尔特", "Surtr", "Surtr", "穆斯贝尔火焰与终末焚烧者", "Muspel fire and final burning", "守卫火焰世界边界的巨人，持燃烧之剑。诸神黄昏时率穆斯贝尔之子越过桥梁，并以火焚烧世界。", "Fire-giant guarding Muspel's frontier with a flaming sword. At Ragnarok he leads Muspel's sons across and burns the world.", "Völuspá 52 · Gylfaginning 4 and 51", "transformation"],
  ["valkyries", "女武神", "Valkyries", "Valkyrjur", "战死者挑选与英灵殿侍者", "Choosers of the slain", "由奥丁派往战场挑选阵亡者的女性超自然存在，也在英灵殿侍酒。英雄诗歌中的女武神还可能与命运、爱情和王族女性重叠。", "Female supernatural figures sent by Odin to choose battle-slain and serve in Valhalla. Heroic poems also overlap them with fate, love and royal women.", "Grímnismál · Völuspá · heroic lays", "devotion"],
  ["sigurd", "西格鲁德", "Sigurd", "Sigurðr", "屠龙者与受诅黄金", "Dragon-slayer and cursed gold", "沃尔松家族英雄，杀死法夫尼尔并取得受诅黄金。饮龙血后听懂鸟语，却仍陷入遗忘、婚姻欺骗和亲族谋杀。", "Volsung hero who kills Fafnir and takes cursed gold. Dragon blood grants bird-speech, yet he falls into forgetting, marriage deception and kin-murder.", "Reginsmál · Fáfnismál · Völsunga saga", "devotion"],
  ["brynhild", "布伦希尔德", "Brynhild", "Brynhildr", "女武神、誓约与复仇", "Valkyrie, oaths and revenge", "被奥丁惩罚沉睡的女武神，由西格鲁德唤醒。遗忘魔药和身份替换破坏两人誓约，最终导致西格鲁德死亡与她自焚。", "A valkyrie punished by Odin into sleep and awakened by Sigurd. Forgetting and disguise break their vows, leading to his death and her pyre.", "Sigrdrífumál · Völsunga saga", "devotion"],
]);

const norseEdges: RelationEdge[] = [
  ["audhumla","ymir","原初滋养","Primeval nourishment","origin"], ["audhumla","buri","从冰中舔出","Reveals from ice","origin"],
  ["buri","odin","祖先谱系","Ancestor","family"], ["odin","vili","兄弟","Brothers","family"], ["odin","ve","兄弟","Brothers","family"],
  ["odin","ymir","杀死并造世","Kills and shapes world","conflict"], ["odin","frigg","配偶","Consorts","family"], ["odin","thor","父子","Father · son","family"],
  ["thor","sif","配偶","Consorts","family"], ["odin","baldr","父子","Father · son","family"], ["frigg","baldr","母子与保护","Mother · son & protection","family"],
  ["baldr","hodr","兄弟与致命误杀","Brothers & fatal act","conflict"], ["loki","hodr","操纵杀害巴德尔","Manipulates Baldr's death","conflict"],
  ["loki","fenrir","父子","Father · son","family"], ["loki","jormungandr","父子","Father · son","family"], ["loki","hel","父女","Father · daughter","family"],
  ["loki","angrboda","配偶传统","Partners","family"], ["tyr","fenrir","担保与断手","Pledge & lost hand","conflict"], ["odin","fenrir","诸神黄昏互为死敌","Ragnarok enemies","conflict"],
  ["thor","jormungandr","末日宿敌","Doomed enemies","conflict"], ["njord","freyr","父子","Father · son","family"], ["njord","freyja","父女","Father · daughter","family"],
  ["freyr","freyja","兄妹","Siblings","family"], ["njord","skadi","婚姻与居所冲突","Marriage & incompatible homes","conflict"],
  ["idunn","bragi","配偶","Consorts","family"], ["loki","idunn","绑架与救回","Abduction & rescue","conflict"], ["odin","mimir","以眼换取智慧","Eye for wisdom","devotion"],
  ["odin","valkyries","派遣挑选战死者","Sends to choose slain","devotion"], ["sigurd","brynhild","誓约、遗忘与悲剧","Vows, forgetting & tragedy","conflict"],
  ["norns","odin","命运超越个人权力","Fate beyond individual power","cosmic"], ["surtr","freyr","诸神黄昏决战","Ragnarok duel","conflict"],
].map(([from,to,zh,en,kind])=>({from,to,zh,en,kind}));

const norseLenses: Record<string, GraphLens> = {
  creation: { zh: "金伦加鸿沟与创世", en: "Ginnungagap & creation", keys: ["ymir","audhumla","buri","odin","vili","ve","norns","mimir","surtr","frigg","thor","loki"] },
  aesir: { zh: "阿萨神族与阿斯加德", en: "Aesir & Asgard", keys: ["odin","frigg","thor","sif","loki","baldr","hodr","tyr","heimdall","idunn","bragi","valkyries"] },
  vanir: { zh: "华纳神族、丰饶与魔法", en: "Vanir, fertility & magic", keys: ["njord","freyr","freyja","skadi","odin","frigg","loki","idunn","thor","mimir","norns","bragi"] },
  ragnarok: { zh: "末日谱系与诸神黄昏", en: "Ragnarok lineages", keys: ["odin","thor","loki","fenrir","jormungandr","hel","angrboda","tyr","heimdall","freyr","surtr","baldr"] },
  heroic: { zh: "英雄歌与沃尔松谱系", en: "Heroic lays & Volsungs", keys: ["sigurd","brynhild","odin","valkyries","norns","mimir","loki","thor","freyja","freyr","baldr","hel"] },
};

const norseStories = storiesFrom([
  ["01","从金伦加鸿沟到人类","From Ginnungagap to Humanity","北欧创世从冰与火之间的空隙开始。世界不是由无创造，而是以原初巨人的尸体改造；秩序从暴力中建立，也因此始终保留巨人和末日的阴影。","Norse creation begins in the gap between ice and fire. The world is refashioned from a primeval body, so order begins in violence and retains the shadow of giants and ending.","Völuspá 3–18 · Gylfaginning 4–9","https://sacred-texts.com/neu/poe/poe03.htm",["Ymir","Odin","Creation"],[
    ["冰火在鸿沟相遇","Ice and fire meet","尼福尔海姆的寒气与穆斯贝尔的热浪在金伦加鸿沟中相遇，融滴形成生命。","Cold from Niflheim and heat from Muspel meet in Ginnungagap, and melting drops quicken."],
    ["尤弥尔与母牛","Ymir and the cow","尤弥尔诞生并从身体繁衍巨人，欧德姆布拉以乳汁养育他。","Ymir is born and generates giants from his body while Audhumla feeds him."],
    ["布里从冰中显露","Buri emerges","母牛舔盐冰三日，显出布里，另一条通向奥丁的谱系由此形成。","The cow licks salty ice for three days and reveals Buri, beginning the line toward Odin."],
    ["巨人身体化为世界","The giant becomes world","奥丁、威利与维杀死尤弥尔，以肉造地、血造海、骨造山、头骨造天。","Odin, Vili and Ve kill Ymir, making earth, sea, mountains and sky from his body."],
    ["阿斯克与恩布拉","Ask and Embla","三神从海边树木创造第一对人，赋予气息、意识、感官与外貌。","The three gods make the first human pair from shore-trees and give breath, mind, senses and form."],
  ]],
  ["02","奥丁取得诗歌蜜酒","Odin Wins the Mead of Poetry","诗才来自一场跨越谋杀、交易、劳动、诱惑与变形的夺取。蜜酒既能制造真正诗人，也会以少量溅漏解释劣质诗歌。","Poetic skill comes through murder, bargain, labor, seduction and shape-shifting. The mead creates true poets, while spilled drops explain poor verse.","Hávamál 104–110 · Skáldskaparmál 5–6","https://sacred-texts.com/neu/poe/poe04.htm",["Odin","Poetry","Mead"],[
    ["克瓦希尔之血","Kvasir's blood","神族和解产生智者克瓦希尔；侏儒杀死他，以血和蜂蜜酿成诗歌蜜酒。","The gods' truce produces wise Kvasir; dwarfs kill him and brew his blood with honey."],
    ["巨人夺得蜜酒","Giants take the mead","苏图恩因亲族被害夺走蜜酒，让女儿贡萝德在山中看守。","Suttung takes the mead as compensation and sets his daughter Gunnlod to guard it in a mountain."],
    ["奥丁以劳动换机会","Labor for access","奥丁化名帮助包吉完成割草，要求他协助钻入山中作为报酬。","Under a false name Odin completes Baugi's harvest work in exchange for help entering the mountain."],
    ["三夜与三口","Three nights, three draughts","他以蛇形钻入，与贡萝德相处三夜，并以三口喝尽三只容器。","He enters as a snake, spends three nights with Gunnlod and drains three vessels in three draughts."],
    ["鹰形逃回阿斯加德","Flight as an eagle","奥丁化鹰逃跑，将蜜酒吐入诸神容器；追赶中落下的少量残液成为蹩脚诗人的份额。","Odin escapes as an eagle and spits the mead into divine jars; stray drops become the share of bad poets."],
  ]],
  ["03","索尔的锤子被盗","The Theft of Thor's Hammer","《索列姆之歌》以一场末世级武器危机制造喜剧：索尔必须扮成弗蕾亚出嫁，洛基则靠语言和伪装解释“新娘”的异常举止。","Þrymskviða turns an apocalyptic weapons crisis into comedy: Thor must pose as Freyja, while Loki explains the bride's impossible appetite and glare.","Þrymskviða","https://sacred-texts.com/neu/poe/poe11.htm",["Thor","Loki","Mjolnir"],[
    ["锤子失踪","The hammer vanishes","索尔醒来发现妙尔尼尔被盗，立刻与洛基寻找线索。","Thor wakes to find Mjolnir gone and recruits Loki to investigate."],
    ["巨人提出婚约","The giant's demand","索列姆承认把锤藏在地下，只有得到弗蕾亚为妻才归还。","Thrym admits hiding it underground and demands Freyja as bride."],
    ["新娘伪装方案","The bridal disguise","弗蕾亚愤怒拒绝，海姆达尔建议索尔戴项链、面纱并穿上婚服。","Freyja refuses furiously; Heimdall proposes veil, necklace and bridal dress for Thor."],
    ["洛基解释异常","Loki explains the bride","宴席上索尔吃下一头牛、八条鲑鱼并目光喷火，洛基称新娘因思念八日未食未眠。","Thor devours an ox and salmon and glares fiercely; Loki says longing kept the bride from food and sleep."],
    ["锤子回到手中","The hammer returns","索列姆把锤放在新娘膝上祝婚，索尔立即握住武器，消灭巨人婚宴。","Thrym lays the hammer in the bride's lap to bless the union; Thor seizes it and destroys the wedding party."],
  ]],
  ["04","索尔在乌特加德受挫","Thor at Utgard","索尔以为自己在比力量、食量与摔跤，却不知对手是火焰、思维、海洋和衰老的化身。失败反而证明他几乎动摇宇宙尺度。","Thor believes he competes in strength, appetite and wrestling, unaware that his opponents embody fire, thought, ocean and age. Defeat reveals how nearly he unsettled cosmic limits.","Gylfaginning 44–47","https://sacred-texts.com/neu/pre/pre04.htm",["Thor","Loki","Utgard-Loki"],[
    ["旅伴斯克里米尔","The giant companion","巨大旅人让索尔无法打开食物袋，又似乎不受三次锤击伤害。","A huge traveler keeps Thor from opening provisions and seems unharmed by three hammer blows."],
    ["洛基比赛吃饭","Loki's eating contest","洛基输给洛吉，因为对手其实是吞噬一切的火。","Loki loses to Logi because his opponent is consuming fire itself."],
    ["速度与饮角","Speed and drinking horn","提亚尔菲输给思维，索尔无法喝干与海相连的角，却已造成潮汐下降。","Thjalfi loses to Thought; Thor cannot drain the sea-linked horn but lowers the tides."],
    ["举猫与摔老妇","Cat and old woman","索尔只能抬起猫一只脚、也输给老妇；两者其实是世界蛇和衰老。","Thor lifts one paw of the cat and loses to an old woman—really the world-serpent and Age."],
    ["幻术被揭露","The illusions revealed","城主承认恐惧索尔的表现；当索尔举锤时，城堡与巨人已经消失。","The ruler admits terror at Thor's feats; when Thor raises his hammer, castle and giant vanish."],
  ]],
  ["05","芬里尔的绑缚","The Binding of Fenrir","诸神因预言恐惧巨狼，却以欺骗使预言关系更具敌意。只有提尔愿意把自己的身体作为担保，法律勇气与集体背约同时发生。","The gods fear a prophesied wolf and answer with deception that deepens hostility. Tyr alone stakes his body, so legal courage and collective bad faith occur together.","Gylfaginning 34","https://sacred-texts.com/neu/pre/pre04.htm",["Fenrir","Tyr","Gleipnir"],[
    ["狼在诸神中长大","The wolf grows among gods","芬里尔迅速变得危险，只有提尔敢给他喂食。","Fenrir grows dangerously among the gods, and only Tyr dares feed him."],
    ["两条锁链被挣断","Two chains broken","诸神以莱丁和德罗米试绑，狼轻易展示力量。","The gods test Laeding and Dromi, and the wolf breaks both."],
    ["不可能材料制绳","Impossible ingredients","侏儒以猫脚声、女人胡须、山根等不存在之物制成柔软的格莱普尼尔。","Dwarfs make soft Gleipnir from impossible things such as cat-step sound and mountain roots."],
    ["提尔以手作担保","Tyr gives his hand","芬里尔怀疑骗局，要求一位神把手放入口中；只有提尔接受。","Fenrir suspects deceit and demands a hand in his mouth; only Tyr agrees."],
    ["绑缚成功、誓约破裂","Binding and broken trust","狼无法挣脱便咬断提尔之手，被固定到末日；诸神笑，唯提尔不笑。","Unable to escape, the wolf bites off Tyr's hand and remains bound until doom; the gods laugh except Tyr."],
  ]],
  ["06","伊敦与青春苹果","Idunn and the Apples of Youth","诸神的青春不是固有属性，而依赖伊敦持续提供的苹果。洛基因自保交出她，又因诸神衰老被迫变形救援。","The gods' youth is not inherent but depends on Idunn's recurring apples. Loki surrenders her to save himself, then must shape-shift to reverse the gods' aging.","Skáldskaparmál 1","https://sacred-texts.com/neu/pre/pre05.htm",["Idunn","Loki","Thjazi"],[
    ["巨鹰索取食物","The eagle demands food","洛基阻止巨鹰取牛肉，被黏在木杖上拖行；鹰其实是巨人夏基。","Loki blocks an eagle from meat and is dragged when stuck to his staff; the bird is Thjazi."],
    ["以伊敦换自由","Idunn promised","为获自由，洛基答应把伊敦与苹果诱出阿斯加德。","To be released, Loki promises to lure Idunn and her apples outside Asgard."],
    ["女神被掳","The goddess abducted","夏基以鹰形抓走伊敦，诸神很快衰老，力量与外貌衰退。","Thjazi carries Idunn off as an eagle, and the gods rapidly age."],
    ["洛基化鹰救回","Rescue in falcon form","诸神威胁洛基；他借弗蕾亚羽衣飞往巨人国，把伊敦变成坚果带走。","Threatened by the gods, Loki borrows Freyja's feathers, turns Idunn into a nut and flies home."],
    ["火墙杀死追兵","Fire kills the pursuer","诸神在城墙点火，追来的夏基羽翼燃烧坠落；后续又引来斯卡蒂索赔。","The gods light a wall-fire that burns pursuing Thjazi's wings; his death then brings Skadi to demand settlement."],
  ]],
  ["07","巴德尔之死","The Death of Baldr","最受爱戴神祇的死亡标志着秩序不可逆转地滑向末日。弗丽嘉的全面保护因一个被忽略的小植物失效，洛基又阻止冥界释放巴德尔。","The beloved god's death marks irreversible movement toward doom. Frigg's universal protection fails through one overlooked plant, and Loki blocks the underworld's offer of release.","Völuspá 31–33 · Baldrs draumar · Gylfaginning 49","https://sacred-texts.com/neu/poe/poe13.htm",["Baldr","Loki","Mistletoe"],[
    ["恶梦预告死亡","Dreams of death","巴德尔反复梦见危险，奥丁前往冥界询问女预言者。","Baldr dreams of danger and Odin rides to the dead to question a seeress."],
    ["万物立誓","Oaths from all things","弗丽嘉要求火、水、金属、疾病、动物和植物都保证不伤其子。","Frigg takes promises from fire, water, metal, disease, animals and plants."],
    ["槲寄生被遗漏","Mistletoe omitted","她认为幼小槲寄生无需立誓，洛基得知后制作枝条。","She judges young mistletoe too slight to swear; Loki learns this and fashions a dart."],
    ["霍德尔投掷","Hodr throws","诸神以向巴德尔投物为游戏，洛基引导盲神霍德尔掷出致命枝条。","The gods play by throwing things at Baldr; Loki guides blind Hodr's fatal cast."],
    ["整个世界未能同哭","The world does not all weep","赫尔答应若万物哭泣便放人，巨人女索克拒绝；她通常被解释为洛基伪装。","Hel offers release if all things weep, but giantess Thokk refuses, usually interpreted as Loki in disguise."],
  ]],
  ["08","西格鲁德屠龙与受诅黄金","Sigurd, Fafnir and the Cursed Gold","英雄屠龙取得智慧和财富，却无法逃出黄金附带的诅咒。鸟语警告让他避开一次背叛，却没有防止随后由遗忘和婚姻骗局造成的毁灭。","The dragon-slayer wins wisdom and wealth but not escape from the gold's curse. Bird-speech prevents one betrayal, not the later ruin created by forgetting and marriage deception.","Reginsmál · Fáfnismál · Sigrdrífumál","https://sacred-texts.com/neu/poe/poe25.htm",["Sigurd","Fafnir","Brynhild"],[
    ["黄金诅咒形成","The hoard is cursed","安德瓦里被迫交出黄金并诅咒持有者；法夫尼尔杀父夺宝后化作龙。","Andvari surrenders and curses the gold; Fafnir kills his father for it and becomes a dragon."],
    ["雷金训练英雄","Regin arms the hero","法夫尼尔之兄雷金收养西格鲁德，重铸格拉姆剑并策划复仇。","Fafnir's brother Regin fosters Sigurd, reforges Gram and plans revenge."],
    ["从下方刺杀巨龙","The dragon slain","西格鲁德挖坑等待巨龙爬过，从腹部刺入心脏。","Sigurd waits in a pit and drives the sword upward into the dragon's heart."],
    ["龙血带来鸟语","Dragon blood and birds","尝到龙血后，他听懂鸟儿警告雷金准备杀人，于是先杀雷金。","Tasting dragon blood lets him hear birds warning that Regin plans murder, so he strikes first."],
    ["唤醒布伦希尔德","Brynhild awakened","他穿越火焰唤醒女武神并交换誓言；后来的遗忘药与替身求婚使黄金诅咒继续。","He crosses flame, awakens the valkyrie and exchanges vows; later forgetting and substitution continue the curse."],
  ]],
  ["09","诸神黄昏与世界再生","Ragnarok and World Renewal","末日并非单纯善恶决战，而是长期失信、亲族冲突和宇宙衰老的汇总。主要神祇与宿敌同归于尽，火与洪水之后仍有土地、人类和新一代神返回。","Ragnarok is not a simple good-versus-evil battle but the convergence of broken trust, kin-conflict and cosmic aging. Gods and enemies kill one another, yet land, humans and a younger divine generation return.","Völuspá 40–66 · Vafþrúðnismál 44–53 · Gylfaginning 51–53","https://sacred-texts.com/neu/poe/poe03.htm",["Ragnarok","Odin","Thor"],[
    ["芬布尔之冬与秩序瓦解","Fimbulwinter and collapse","连续严冬、亲族相杀和社会誓约崩坏先于战场末日。","Successive winters, kin-killing and social collapse precede the final battle."],
    ["束缚者获得自由","The bound break free","芬里尔挣断锁链，耶梦加得涌上海岸，洛基与亡者航船出发。","Fenrir breaks loose, Jormungandr rises and Loki sails with the dead."],
    ["号角召集诸神","The horn sounds","海姆达尔吹响号角，奥丁向密米尔求最后建议，诸神在维格里德列阵。","Heimdall sounds the horn, Odin seeks Mimir's last counsel and the gods assemble on Vigrid."],
    ["神与宿敌同亡","Mutual destruction","芬里尔吞噬奥丁后被维达尔杀死；索尔击杀世界蛇却走九步中毒倒下，弗雷死于苏尔特。","Fenrir swallows Odin and dies to Vidar; Thor kills the serpent but falls after nine steps, and Freyr dies to Surtr."],
    ["火后重生","Renewal after fire","世界沉入海又重新升起，利夫与利夫特拉西尔延续人类，巴德尔与幸存神祇在新世界相会。","The world sinks and rises green again; Lif and Lifthrasir continue humanity, while Baldr and surviving gods meet in renewal."],
  ]],
]);

const norseConcepts: ConceptRecord[] = [
  ["世界树与多重世界","Yggdrasil and the Worlds","Yggdrasill","世界树连接诸神、人类、巨人和亡者领域；根部、泉水、动物与腐蚀力量使宇宙成为需要持续维护的活结构。","The world-tree links gods, humans, giants and the dead; roots, wells, animals and decay make the cosmos a living structure needing care.","Völuspá · Grímnismál · Gylfaginning"],
  ["命运与诺恩","Urðr · Norns","Urðr · Nornir","命运不是奥丁完全控制的命令。诺恩刻定生命，过去行动形成的“已成之事”持续约束神与人。","Fate is not Odin's command. Norns allot lives, while what has already become continues to constrain gods and humans.","Völuspá 19–20 · heroic lays"],
  ["荣誉、誓约与复仇","Honor and Oath","drengskapr · eiðr","声誉、守诺和亲族义务构成英雄社会的公开价值；破誓和未偿血仇会跨代扩散。","Reputation, oath and kin-duty form public heroic values; broken pledges and unpaid feud spread across generations.","Poetic Edda · sagas"],
  ["诸神并非不死","Renewed Youth","Iðunn","诸神会衰老，需要伊敦苹果维持青春，也知道自己将在末日死亡；神性不等于脱离时间。","The gods age and depend on Idunn's apples, while knowing they will die at Ragnarok; divinity does not escape time.","Skáldskaparmál · Völuspá"],
  ["阿萨与华纳神族","Aesir and Vanir","Æsir · Vanir","两类神族曾交战并以人质和解。奥丁、索尔所属的阿萨与尼约德、弗雷、弗蕾亚所属的华纳在后续神话中共同生活。","Two divine groups war and exchange hostages; the Aesir of Odin and Thor live thereafter with Vanir figures Njord, Freyr and Freyja.","Völuspá · Vafþrúðnismál"],
  ["巨人不是单纯恶魔","Jotnar and Boundaries","jǫtnar","巨人是诸神的敌人、配偶、祖先和知识来源，代表神域外的力量与竞争亲族，并非整齐的邪恶阵营。","Giants are enemies, spouses, ancestors and sources of wisdom—competing kin beyond divine space, not a neat evil faction.","Eddic poems · Gylfaginning"],
  ["赛德与卢恩","Seidr and Runes","seiðr · rúnar","赛德关联预知、影响和弗蕾亚传统；卢恩则连接书写、咒术与奥丁的自我牺牲求知。", "Seidr concerns foresight and influence, associated with Freyja; runes join writing, magic and Odin's self-sacrificial search for knowledge.","Hávamál 138–165 · Ynglinga saga"],
  ["诗歌来源与基督教书写","Sources and Mediation","Edda","主要材料由基督教时代冰岛手稿保存。诗体埃达、斯诺里《散文埃达》和萨迦目的不同，不能无差别拼成单一教典。","The main material survives in Christian-era Icelandic manuscripts. Poetic Edda, Snorri and sagas have different aims and do not form one seamless canon.","Codex Regius · Prose Edda · saga tradition"],
].map(([zh,en,native,summaryZh,summaryEn,source])=>({zh,en,native,summaryZh,summaryEn,source}));

export const norseData: MythDataset = {
  figures: norseFigures, edges: norseEdges, lenses: norseLenses, stories: norseStories, concepts: norseConcepts,
  ui: {
    graphTitleZh: "北欧诸神、巨人与末日关系", graphTitleEn: "Norse gods, giants and doom", graphHintZh: "从创世谱系切换到阿斯加德与诸神黄昏", graphHintEn: "Move from creation to Asgard and Ragnarok",
    storiesIntroZh: "以《诗体埃达》《散文埃达》和沃尔松英雄传统为线索；每则故事用五段脉络呈现因果、欺骗、誓约与余波。", storiesIntroEn: "Poetic Edda, Prose Edda and Volsung tradition provide five-part arcs of cause, deception, oath and aftermath.",
    indexIntroZh: "人物索引同时收录阿萨神族、华纳神族、巨人、末日怪物与英雄歌人物，避免把北欧神话只等同于奥丁和索尔。", indexIntroEn: "The index includes Aesir, Vanir, giants, doom-monsters and heroic figures—not only Odin and Thor.",
    conceptsIntroZh: "世界树、命运、誓约、神族分类、巨人边界与手稿来源共同构成北欧叙事语境。", conceptsIntroEn: "World-tree, fate, oath, divine groups, giant boundaries and manuscript context frame the narratives.",
    noteZh: "北欧神话主要经中世纪冰岛手稿保存，诗歌与斯诺里叙述并不总是一致；现代流行文化中的固定形象不能替代文本版本。", noteEn: "Norse myth survives chiefly through medieval Icelandic manuscripts. Poems and Snorri often differ, and modern pop images do not replace textual variants.",
    filtersZh: ["创世与命运","阿萨、华纳与秩序","巨人、变形与末日","诗歌、英雄与信仰"], filtersEn: ["Creation & fate","Aesir, Vanir & order","Giants, change & doom","Poetry, heroes & belief"],
  },
};

export const externalMythData = { greece: greekData, rome: romanData, norse: norseData };
