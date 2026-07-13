"use client";

import { useMemo, useState } from "react";

type Lang = "zh" | "en";
type MythKey = "india" | "greece" | "rome" | "norse";
type SectionKey = "relations" | "stories" | "index";
type DeityKey =
  | "brahma"
  | "saraswati"
  | "vishnu"
  | "lakshmi"
  | "shiva"
  | "parvati"
  | "ganesha"
  | "krishna"
  | "durga"
  | "kali"
  | "rama"
  | "sita"
  | "hanuman"
  | "indra"
  | "agni"
  | "surya"
  | "skanda"
  | "ganga"
  | "arjuna"
  | "yama";

const myths: { key: MythKey; zh: string; en: string; native: string; ready: boolean }[] = [
  { key: "india", zh: "印度神话", en: "Indian", native: "भारत", ready: true },
  { key: "greece", zh: "希腊神话", en: "Greek", native: "Ελλάδα", ready: false },
  { key: "rome", zh: "罗马神话", en: "Roman", native: "Roma", ready: false },
  { key: "norse", zh: "北欧神话", en: "Norse", native: "Norrœnn", ready: false },
];

type DeityRecord = {
  zh: string; en: string; native: string; roleZh: string; roleEn: string;
  summaryZh: string; summaryEn: string; source: string;
  group: "creation" | "preservation" | "transformation" | "devotion";
  graph: boolean; x: number; y: number;
};

const deities: Record<DeityKey, DeityRecord> = {
  brahma: { zh: "梵天", en: "Brahma", native: "ब्रह्मा", roleZh: "创造与宇宙生成", roleEn: "Creation & cosmogony", summaryZh: "往世书传统中的创造者神。部分叙事称其从毗湿奴脐中莲花出生；不同教派对其地位与宇宙起源有不同解释。", summaryEn: "The creator deity of many Puranic accounts. Some traditions describe him as lotus-born from Vishnu; sectarian texts frame his status and cosmic origin differently.", source: "Viṣṇu Purāṇa · Book I", group: "creation", graph: true, x: 11, y: 32 },
  saraswati: { zh: "辩才天女", en: "Saraswati", native: "सरस्वती", roleZh: "知识、言语与音乐", roleEn: "Knowledge, speech & music", summaryZh: "从吠陀中的河流与言语神圣性发展为知识、音乐和学习的女神；后世常被视作梵天的配偶。", summaryEn: "Developing from Vedic associations with river and sacred speech, she becomes the goddess of knowledge, music and learning, and is often Brahma's consort in later traditions.", source: "Ṛg Veda 6.61 · later Purāṇic traditions", group: "creation", graph: false, x: 8, y: 72 },
  vishnu: { zh: "毗湿奴", en: "Vishnu", native: "विष्णु", roleZh: "秩序维系与化身", roleEn: "Preservation & avatars", summaryZh: "维系宇宙秩序的核心神祇，通过化身进入世界以重建达摩。罗摩、黑天与人狮等均属于重要化身传统。", summaryEn: "A central preserver of cosmic order who enters the world through avatars to restore dharma. Rama, Krishna and Narasimha belong to major avatar traditions.", source: "Ṛg Veda · Viṣṇu Purāṇa · Bhagavad Gītā", group: "preservation", graph: true, x: 38, y: 29 },
  lakshmi: { zh: "吉祥天女", en: "Lakshmi", native: "लक्ष्मी", roleZh: "吉祥、丰饶与王权", roleEn: "Fortune, abundance & sovereignty", summaryZh: "象征繁荣、吉祥与王权的女神。在乳海搅拌故事中从海中升起并选择毗湿奴；后世也常与其化身的伴侣相对应。", summaryEn: "Goddess of prosperity, auspiciousness and sovereignty. She rises from the Ocean of Milk and chooses Vishnu, and later traditions pair her with the companions of his avatars.", source: "Śrī Sūkta · Viṣṇu Purāṇa I.9", group: "preservation", graph: true, x: 27, y: 64 },
  shiva: { zh: "湿婆", en: "Shiva", native: "शिव", roleZh: "转化、苦行与毁灭", roleEn: "Transformation, asceticism & dissolution", summaryZh: "兼具苦行者、舞王、家主与至高神等面貌。其毁灭并非纯粹终结，也意味着宇宙周期中的转化与更新。", summaryEn: "Ascetic, cosmic dancer, householder and, in Shaiva traditions, supreme deity. His destructive aspect is also transformation and renewal within cosmic cycles.", source: "Śvetāśvatara Upaniṣad · Śiva Purāṇa", group: "transformation", graph: true, x: 82, y: 22 },
  parvati: { zh: "帕尔瓦蒂", en: "Parvati", native: "पार्वती", roleZh: "爱、婚姻与神力", roleEn: "Love, marriage & divine power", summaryZh: "雪山之女、湿婆的配偶，也是象头神与室建陀之母。她与乌玛、杜尔迦等女神形态的关系会因文本与传统而变化。", summaryEn: "Daughter of the mountain, consort of Shiva, and mother of Ganesha and Skanda. Her relationship to forms such as Uma and Durga varies across texts and traditions.", source: "Kena Upaniṣad 3–4 · Śiva Purāṇa", group: "transformation", graph: true, x: 89, y: 50 },
  ganesha: { zh: "象头神", en: "Ganesha", native: "गणेश", roleZh: "开端、智慧与除障", roleEn: "Beginnings, wisdom & obstacles", summaryZh: "湿婆与帕尔瓦蒂之子，既能设置也能移除障碍，因此常在学习、旅行和仪式开始时受到礼敬。其出生故事存在多种版本。", summaryEn: "Son of Shiva and Parvati, able both to place and remove obstacles, and therefore invoked at beginnings. His birth and elephant head are explained through several textual variants.", source: "Śiva Purāṇa · Rudra-saṃhitā 2.4.13–18", group: "transformation", graph: true, x: 84, y: 82 },
  krishna: { zh: "黑天", en: "Krishna", native: "कृष्ण", roleZh: "化身、王族英雄与奉爱", roleEn: "Avatar, royal hero & devotion", summaryZh: "毗湿奴的重要化身，也是《摩诃婆罗多》中的政治家、友人与战车御者。《薄伽梵歌》将其呈现为宇宙性的至高存在。", summaryEn: "A major avatar of Vishnu and a statesman, friend and charioteer in the Mahabharata. The Bhagavad Gita reveals him as a cosmic supreme being.", source: "Mahābhārata · Bhagavad Gītā · Bhāgavata Purāṇa", group: "preservation", graph: true, x: 47, y: 7 },
  durga: { zh: "杜尔迦", en: "Durga", native: "दुर्गा", roleZh: "战斗、护佑与女神主权", roleEn: "Battle, protection & divine sovereignty", summaryZh: "以独立战士和护佑者形态出现的女神。《女神颂》中她由众神光辉汇聚而成，却以超越诸神总和的最高力量击败水牛魔。", summaryEn: "The Goddess as independent warrior and protector. In the Devi Mahatmya she arises from the gods' radiance yet acts as a supreme power greater than their sum.", source: "Devī Māhātmya · Chapters 2–4", group: "transformation", graph: true, x: 67, y: 31 },
  kali: { zh: "迦梨", en: "Kali", native: "काली", roleZh: "时间、死亡与猛烈解放", roleEn: "Time, death & fierce liberation", summaryZh: "女神的猛烈形态，与时间、战场、死亡和超越恐惧相关。《女神颂》中迦梨从女神额头显现并击败旃陀、文陀。", summaryEn: "A fierce form of the Goddess associated with time, battlefield, death and liberation beyond fear. In the Devi Mahatmya she emerges from the Goddess's brow to defeat Chanda and Munda.", source: "Devī Māhātmya · Chapter 7", group: "transformation", graph: true, x: 67, y: 7 },
  rama: { zh: "罗摩", en: "Rama", native: "राम", roleZh: "王子、国王与毗湿奴化身", roleEn: "Prince, king & Vishnu avatar", summaryZh: "《罗摩衍那》的中心人物，被放逐十四年后为营救悉多而远征楞伽。其形象围绕达摩、王权、承诺与理想行为展开。", summaryEn: "Central hero of the Ramayana, exiled for fourteen years and later marching on Lanka to recover Sita. His story explores dharma, kingship, promises and ideal conduct.", source: "Vālmīki Rāmāyaṇa · Books II–VI", group: "preservation", graph: true, x: 51, y: 49 },
  sita: { zh: "悉多", en: "Sita", native: "सीता", roleZh: "史诗女主角与大地之女", roleEn: "Epic heroine & daughter of Earth", summaryZh: "遮那竭之女、罗摩之妻，名字与犁沟相关。她坚持随罗摩流亡，在楞伽拒绝罗波那，其故事承载忠贞、主体性与苦难等多重诠释。", summaryEn: "Daughter of Janaka and wife of Rama, her name linked to the furrow. She chooses exile with Rama and resists Ravana in Lanka, inviting many interpretations of fidelity, agency and suffering.", source: "Vālmīki Rāmāyaṇa · Books I–VI", group: "preservation", graph: true, x: 48, y: 79 },
  hanuman: { zh: "哈奴曼", en: "Hanuman", native: "हनुमान", roleZh: "力量、机敏与奉献", roleEn: "Strength, ingenuity & devotion", summaryZh: "风神之子、罗摩最重要的盟友之一。他跃海进入楞伽、找到悉多并焚烧城池，是奉爱与无私服务的典范。", summaryEn: "Son of the wind god and one of Rama's decisive allies. He leaps to Lanka, finds Sita and burns the city, becoming an exemplar of devotion and selfless service.", source: "Vālmīki Rāmāyaṇa · Books IV–VI", group: "devotion", graph: true, x: 69, y: 72 },
  indra: { zh: "因陀罗", en: "Indra", native: "इन्द्र", roleZh: "雷雨、战斗与天神之王", roleEn: "Storm, battle & king of devas", summaryZh: "吠陀赞歌中的重要战神与雷雨神，著名事迹包括击败弗栗多、释放被阻滞的水流。后世常以天神之王身份出现。", summaryEn: "A leading Vedic warrior and storm god, famed for defeating Vritra and releasing the obstructed waters. Later texts commonly present him as king of the devas.", source: "Ṛg Veda 1.32 · epic and Purāṇic traditions", group: "creation", graph: false, x: 6, y: 50 },
  agni: { zh: "阿耆尼", en: "Agni", native: "अग्नि", roleZh: "火、祭祀与神人中介", roleEn: "Fire, sacrifice & mediation", summaryZh: "吠陀祭祀之火的神格化，也是把供物传递给诸神的中介。史诗与往世书又发展出其参与出生、净化与战争的叙事。", summaryEn: "The personified Vedic sacrificial fire and mediator carrying offerings to the gods. Epic and Puranic texts further involve him in stories of birth, purification and war.", source: "Ṛg Veda 1.1 and throughout", group: "creation", graph: false, x: 16, y: 90 },
  surya: { zh: "苏利耶", en: "Surya", native: "सूर्य", roleZh: "太阳、见证与生命力", roleEn: "Sun, witness & vitality", summaryZh: "太阳神与可见的光明力量，乘七马车巡行天空。不同文本中与阎摩、摩奴、迦尔纳等人物存在家族关系。", summaryEn: "Solar deity and visible power of light, riding a seven-horsed chariot. Different texts connect him genealogically with Yama, Manu, Karna and others.", source: "Ṛg Veda · epic and Purāṇic traditions", group: "creation", graph: false, x: 25, y: 90 },
  skanda: { zh: "室建陀", en: "Skanda", native: "स्कन्द", roleZh: "战争、青春与天军统帅", roleEn: "War, youth & commander of the gods", summaryZh: "又名迦絺吉夜、鸠摩罗，是湿婆与帕尔瓦蒂之子、象头神之兄弟。其出生目的常与击败多罗迦魔有关。", summaryEn: "Also Karttikeya or Kumara, son of Shiva and Parvati and sibling of Ganesha. His birth is often oriented toward defeating the demon Taraka.", source: "Mahābhārata · Śiva Purāṇa 2.4", group: "transformation", graph: false, x: 96, y: 70 },
  ganga: { zh: "恒河女神", en: "Ganga", native: "गङ्गा", roleZh: "圣河、净化与天地通道", roleEn: "Sacred river, purification & cosmic passage", summaryZh: "恒河的神格化形态。跋吉罗陀为祖先苦修求其降世，湿婆以发髻承接水势，使天河得以进入人间。", summaryEn: "The river Ganges personified. Bhagiratha's austerities bring her from heaven, while Shiva receives her force in his matted hair before she reaches the earth.", source: "Vālmīki Rāmāyaṇa I.43–44", group: "transformation", graph: false, x: 94, y: 7 },
  arjuna: { zh: "阿周那", en: "Arjuna", native: "अर्जुन", roleZh: "般度英雄、弓手与求道者", roleEn: "Pandava hero, archer & seeker", summaryZh: "般度五子之一、因陀罗之子，也是黑天的友人与战士。《薄伽梵歌》以他在战场上的道德危机开启哲学对话。", summaryEn: "One of the five Pandavas and son of Indra, as well as Krishna's friend and warrior. His moral crisis on the battlefield opens the Bhagavad Gita's philosophical dialogue.", source: "Mahābhārata · Bhagavad Gītā", group: "devotion", graph: false, x: 58, y: 90 },
  yama: { zh: "阎摩", en: "Yama", native: "यम", roleZh: "死亡、祖灵与正义", roleEn: "Death, ancestors & justice", summaryZh: "吠陀中与第一位踏上死者之路的王相关，后世成为死亡与审判之神。《摩诃婆罗多》中他与娑维德利围绕生命和达摩展开对话。", summaryEn: "In Vedic poetry he is the king who first traverses the path of the dead; later he becomes lord of death and judgment. In the Mahabharata he debates life and dharma with Savitri.", source: "Ṛg Veda 10.14 · Mahābhārata 3.293–296", group: "creation", graph: false, x: 4, y: 90 },
};

const edges: { from: DeityKey; to: DeityKey; zh: string; en: string; kind: string }[] = [
  { from: "brahma", to: "saraswati", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "vishnu", to: "lakshmi", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "shiva", to: "parvati", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "shiva", to: "ganesha", zh: "父子", en: "Parent · child", kind: "family" },
  { from: "parvati", to: "ganesha", zh: "母子", en: "Parent · child", kind: "family" },
  { from: "shiva", to: "skanda", zh: "父子", en: "Parent · child", kind: "family" },
  { from: "parvati", to: "skanda", zh: "母子", en: "Parent · child", kind: "family" },
  { from: "vishnu", to: "krishna", zh: "化身", en: "Avatar", kind: "avatar" },
  { from: "vishnu", to: "rama", zh: "化身", en: "Avatar", kind: "avatar" },
  { from: "vishnu", to: "brahma", zh: "莲生叙事", en: "Lotus-birth account", kind: "origin" },
  { from: "rama", to: "sita", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "rama", to: "hanuman", zh: "君臣与奉爱", en: "Ally & devotion", kind: "devotion" },
  { from: "krishna", to: "arjuna", zh: "友人与导师", en: "Friend & guide", kind: "devotion" },
  { from: "parvati", to: "durga", zh: "关联形态", en: "Related form", kind: "form" },
  { from: "durga", to: "kali", zh: "猛烈显现", en: "Fierce manifestation", kind: "form" },
  { from: "shiva", to: "ganga", zh: "承接降世", en: "Receives her descent", kind: "origin" },
  { from: "surya", to: "yama", zh: "父子传统", en: "Father · son tradition", kind: "family" },
  { from: "surya", to: "hanuman", zh: "师徒传统", en: "Teacher · student tradition", kind: "devotion" },
  { from: "indra", to: "arjuna", zh: "父子传统", en: "Father · son tradition", kind: "family" },
];

const stories = [
  {
    number: "01",
    titleZh: "搅拌乳海",
    titleEn: "The Churning of the Ocean",
    leadZh: "一场由诅咒引发的宇宙危机，迫使天神与宿敌暂时结盟。乳海由此成为秩序失衡、合作与神圣财富再生的舞台。",
    leadEn: "A curse triggers a cosmic crisis and forces the devas into a temporary alliance with their rivals. The Ocean of Milk becomes a stage for lost order, uneasy cooperation and the recovery of sacred abundance.",
    outline: [
      { labelZh: "失去神力", labelEn: "Power is lost", zh: "因陀罗轻慢了敝衣仙人赠予的花环，仙人降下诅咒。天神的威势与福运衰减，阿修罗乘机取得优势。", en: "Indra treats the garland given by the sage Durvasa carelessly and is cursed. The devas lose their vigor and fortune, allowing the asuras to gain the advantage." },
      { labelZh: "结成同盟", labelEn: "An uneasy alliance", zh: "天神向毗湿奴求助。依照他的计策，双方暂时合作，以曼陀罗山为搅拌杵、蛇王婆苏吉为绳；毗湿奴又化作巨龟承托山体。", en: "The devas appeal to Vishnu. Following his plan, both sides use Mount Mandara as the churning rod and Vasuki as the rope, while Vishnu supports the mountain in his tortoise form." },
      { labelZh: "珍宝出海", labelEn: "Treasures emerge", zh: "搅拌带出一系列神圣存在与宝物，其中包括吉祥天女。她选择毗湿奴为伴；神医檀凡陀利最终携不死甘露现身。", en: "The churning brings forth sacred beings and treasures, among them Lakshmi, who chooses Vishnu. At last the divine physician Dhanvantari appears carrying the nectar of immortality." },
      { labelZh: "甘露归属", labelEn: "Who receives amrita", zh: "为了避免阿修罗独占甘露，毗湿奴以迷人的形态重新分配甘露，使天神恢复力量。故事以宇宙秩序重新取得平衡告终。", en: "To prevent the asuras from monopolizing the nectar, Vishnu assumes an enchanting form and redistributes it. The devas recover their strength and cosmic order is provisionally restored." },
    ],
    source: "Viṣṇu Purāṇa · Book I, Chapter IX",
    href: "https://sacred-texts.com/hin/vp/vp044.htm",
    tags: ["Vishnu", "Lakshmi", "Amrita"],
  },
  {
    number: "02",
    titleZh: "宇宙形相",
    titleEn: "The Vision of the Cosmic Form",
    leadZh: "《薄伽梵歌》第十一章不是单纯的显圣奇观，而是阿周那面对战争、行动与死亡时的一次认知转折。",
    leadEn: "Chapter 11 of the Bhagavad Gita is more than a theophany: it becomes Arjuna's turning point in confronting war, action and death.",
    outline: [
      { labelZh: "战场迟疑", labelEn: "Crisis on the battlefield", zh: "在俱卢之野大战开始前，阿周那因即将与亲族、师长交战而陷入崩溃。黑天此前已向他说明自我、行动、瑜伽与奉爱。", en: "Before the battle at Kurukshetra, Arjuna breaks down at the prospect of fighting relatives and teachers. Krishna has already taught him about the self, action, yoga and devotion." },
      { labelZh: "请求显现", labelEn: "A request for revelation", zh: "阿周那相信黑天的教导，却希望亲眼看见其至高形态。黑天赐予他“神圣之眼”，因为普通视觉无法承受这一景象。", en: "Arjuna accepts Krishna's teaching but asks to see the supreme form directly. Krishna grants him divine sight, since ordinary vision cannot contain what is about to appear." },
      { labelZh: "万有一体", labelEn: "All things in one form", zh: "阿周那看见无数面孔、手臂、神祇与世界汇聚在一个无边形相中，也看见战士们进入燃烧的巨口。黑天宣示自己是使世界成熟并走向终结的时间。", en: "Arjuna sees countless faces, arms, gods and worlds within a boundless form—and warriors rushing into blazing mouths. Krishna identifies himself with Time, bringing worlds to their appointed end." },
      { labelZh: "敬畏与回归", labelEn: "Awe and return", zh: "震撼很快转为恐惧。阿周那请求黑天恢复熟悉、可亲近的形态；显现由此回到奉爱关系，也推动他重新理解自己的行动责任。", en: "Wonder turns into terror. Arjuna asks Krishna to return to a familiar, approachable form; the revelation resolves into devotion and a transformed understanding of his duty to act." },
    ],
    source: "Bhagavad Gītā · Chapter 11",
    href: "https://sacred-texts.com/hin/gita/agsgita.htm#11",
    tags: ["Krishna", "Arjuna", "Viśvarūpa"],
  },
  {
    number: "03",
    titleZh: "女神战胜水牛魔",
    titleEn: "The Goddess Defeats Mahishasura",
    leadZh: "这则叙事将女神描绘为众神力量的汇聚，却又不止是力量总和：她以独立、最高的神圣主体身份恢复世界秩序。",
    leadEn: "The episode presents the Goddess as the convergence of divine powers, yet more than their sum: she acts as an independent and supreme sacred agent who restores order.",
    outline: [
      { labelZh: "天界陷落", labelEn: "Heaven is seized", zh: "水牛魔摩醯沙击败因陀罗与天神，占据天界。失去地位的众神前往梵天、毗湿奴与湿婆处陈述灾难。", en: "The buffalo demon Mahishasura defeats Indra and the devas and occupies heaven. Dispossessed, the gods bring their crisis before Brahma, Vishnu and Shiva." },
      { labelZh: "女神诞生", labelEn: "The Goddess manifests", zh: "众神的愤怒化作耀眼能量并汇聚成女神。各神将自己的武器与象征交给她，使她成为足以独自迎战魔军的战士。", en: "The gods' anger blazes out as radiance and gathers into the Goddess. Each deity gives her a weapon or emblem, equipping her to face the demonic army herself." },
      { labelZh: "形态之战", labelEn: "A battle of forms", zh: "女神击溃魔军，与不断改变形态的摩醯沙正面对决。他在人形、兽形与水牛形态之间转换，试图摆脱她的压制。", en: "The Goddess destroys the demon army and confronts the shape-shifting Mahishasura, who moves between human, animal and buffalo forms in an effort to escape her control." },
      { labelZh: "秩序恢复", labelEn: "Order restored", zh: "女神最终在水牛魔转换形态之际将其斩杀。众神以赞歌确认她既存在于万物之中，也会在未来危机中再次显现。", en: "She kills Mahishasura as he shifts out of the buffalo form. The gods praise her as a presence within all beings, and she promises to manifest again when future crises demand it." },
    ],
    source: "Devī Māhātmya · Chapters 2–4",
    href: "https://devimahatmya.com/book/chapter-2-the-slaughter-of-mahisasuras-armies/",
    tags: ["Durga", "Shakti", "Mahishasura"],
  },
  {
    number: "04",
    titleZh: "恒河降世",
    titleEn: "The Descent of the Ganges",
    leadZh: "一条天界之河如何进入人间：故事把王族祖先的救赎、跋吉罗陀的苦修与湿婆承受宇宙洪流的力量连接起来。",
    leadEn: "How a celestial river enters the human world: the story joins ancestral liberation, Bhagiratha's austerity and Shiva's power to receive a cosmic torrent.",
    outline: [
      { labelZh: "祖先受困", labelEn: "Ancestors await release", zh: "娑伽罗王的众子在寻找祭马时触怒迦毗罗仙人，被其力量化为灰烬；只有恒河之水能够完成净化，使他们获得解脱。", en: "The sons of King Sagara disturb the sage Kapila while seeking a sacrificial horse and are reduced to ashes. Only the waters of Ganga can purify them and secure their release." },
      { labelZh: "跋吉罗陀苦修", labelEn: "Bhagiratha's austerity", zh: "数代之后，跋吉罗陀为祖先长期苦修，请求恒河从天界降下。恒河同意，却指出大地无法承受她的冲击。", en: "Generations later, Bhagiratha performs prolonged austerities for his ancestors and asks Ganga to descend. She agrees, but warns that the earth cannot withstand her force." },
      { labelZh: "湿婆承流", labelEn: "Shiva receives the flood", zh: "跋吉罗陀转而祈求湿婆。湿婆以纠结的发髻接住天河，使其力量被分散，再让水流缓缓进入人间。", en: "Bhagiratha turns to Shiva, who catches the celestial river in his matted hair, dispersing its force before releasing it gently toward the earth." },
      { labelZh: "通达三界", labelEn: "A river across worlds", zh: "恒河跟随跋吉罗陀抵达祖先遗灰，使亡者得到解脱，并继续流向大海。她因此成为连接天、地与祖灵世界的圣河。", en: "Ganga follows Bhagiratha to the ancestral ashes, liberates the dead and continues to the ocean. She becomes a sacred passage linking heaven, earth and the realm of ancestors." },
    ],
    source: "Vālmīki Rāmāyaṇa · Book I, Cantos 43–44",
    href: "https://sacred-texts.com/hin/rama/ry044.htm",
    tags: ["Ganga", "Shiva", "Bhagiratha"],
  },
  {
    number: "05",
    titleZh: "象头神的诞生",
    titleEn: "The Birth of Ganesha",
    leadZh: "象头神的出生没有唯一版本。这里依《湿婆往世书》的叙事，呈现一场围绕母亲命令、家门边界与身份承认的冲突。",
    leadEn: "Ganesha has no single birth story. This Shiva Purana account turns on a conflict over maternal command, household boundaries and recognition of kinship.",
    outline: [
      { labelZh: "母亲创造守门者", labelEn: "A guardian is created", zh: "帕尔瓦蒂希望拥有只听命于自己的守卫，于是从自身创造一名少年，认其为子，并命令他在自己沐浴时守住门口。", en: "Wanting an attendant answerable to her alone, Parvati creates a boy from her own body, names him her son and orders him to guard the door while she bathes." },
      { labelZh: "阻止湿婆", labelEn: "Shiva is denied entry", zh: "少年不认识归来的湿婆，坚持执行母亲的命令。湿婆的随从无法通过，冲突从口角升级为战斗。", en: "The boy does not recognize the returning Shiva and holds to his mother's command. Shiva's attendants cannot pass, and the confrontation escalates into battle." },
      { labelZh: "斩首与震怒", labelEn: "Beheading and wrath", zh: "少年在混战中被斩首。帕尔瓦蒂得知后震怒，要求让儿子复生，否则其力量将威胁整个宇宙秩序。", en: "The boy is beheaded in the conflict. When Parvati learns what happened, her wrath threatens the cosmic order unless her son is restored." },
      { labelZh: "象首复生", labelEn: "Restored with an elephant head", zh: "众神取得象首安在少年身上，湿婆使其复生，并承认其为群从之主与应在仪式开端首先受敬的神。", en: "An elephant head is placed upon the boy and Shiva restores him to life, acknowledging him as lord of the ganas and a deity to be honored at beginnings." },
    ],
    source: "Śiva Purāṇa · Rudra-saṃhitā 2.4, Chapters 13–18",
    href: "https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226133.html",
    tags: ["Ganesha", "Parvati", "Shiva"],
  },
  {
    number: "06",
    titleZh: "罗摩的流亡与归还",
    titleEn: "Rama's Exile and Return",
    leadZh: "《罗摩衍那》的主线跨越宫廷承诺、森林流亡、悉多被劫与楞伽战争；它同时追问个人情感、达摩与王权责任如何发生冲突。",
    leadEn: "The Ramayana moves from a palace promise to forest exile, Sita's abduction and the war for Lanka, while asking how personal bonds, dharma and royal duty collide.",
    outline: [
      { labelZh: "王位与放逐", labelEn: "Succession and exile", zh: "罗摩即将继位时，吉迦伊要求十车王兑现旧日恩诺：让其子婆罗多继位，并放逐罗摩十四年。罗摩接受命令，悉多与罗什曼那同行。", en: "As Rama is about to be crowned, Kaikeyi claims old boons from Dasharatha: Bharata must rule and Rama must be exiled for fourteen years. Rama accepts; Sita and Lakshmana accompany him." },
      { labelZh: "悉多被劫", labelEn: "Sita is abducted", zh: "罗波那利用金鹿与兄弟分离之机劫走悉多。她被囚于楞伽的无忧园，坚持拒绝罗波那的威逼利诱。", en: "Ravana uses the golden-deer deception to separate the brothers and abduct Sita. Imprisoned in Lanka's Ashoka grove, she continues to reject his threats and offers." },
      { labelZh: "盟友与渡海", labelEn: "Alliance and crossing", zh: "罗摩与猴王须羯哩婆结盟。哈奴曼跃过大海找到悉多、带回信物；猴军随后架桥渡海，向楞伽进军。", en: "Rama allies with the vanara king Sugriva. Hanuman leaps across the sea, finds Sita and returns with her token; the army then bridges the ocean and marches on Lanka." },
      { labelZh: "战争与返回", labelEn: "War and return", zh: "罗摩击败罗波那，毗毗沙那成为楞伽之王。流亡期满后，罗摩与悉多返回阿逾陀并举行加冕；不同版本对后续命运有显著差异。", en: "Rama defeats Ravana and Vibhishana becomes king of Lanka. When the exile ends, Rama and Sita return to Ayodhya for the coronation; later events differ significantly across versions." },
    ],
    source: "Vālmīki Rāmāyaṇa · Books II–VI",
    href: "https://sacred-texts.com/hin/rama/index.htm",
    tags: ["Rama", "Sita", "Hanuman"],
  },
  {
    number: "07",
    titleZh: "娑维德利与阎摩",
    titleEn: "Savitri and Yama",
    leadZh: "这是一场不靠武力完成的救援：娑维德利以守誓、推理与语言一步步迫使死亡之神让自己的承诺成立。",
    leadEn: "A rescue accomplished without force: through vows, reasoning and speech, Savitri leads the god of death into making his own promises restore her husband.",
    outline: [
      { labelZh: "选择短命者", labelEn: "Choosing the doomed", zh: "娑维德利选择流亡王子娑底梵为夫，尽管那罗陀预言他将在一年后死亡。她没有改变选择，而是计算日期并准备守誓。", en: "Savitri chooses the exiled prince Satyavan despite Narada's prediction that he will die within a year. She does not change her choice, but counts the days and prepares through vows." },
      { labelZh: "死亡到来", labelEn: "Death arrives", zh: "预言之日，娑维德利随丈夫进入森林。娑底梵倒在她怀中，阎摩亲自出现并带走其生命；娑维德利拒绝停步，紧随其后。", en: "On the appointed day, Savitri follows Satyavan into the forest. He collapses in her lap; Yama comes in person for his life, and Savitri refuses to stop following him." },
      { labelZh: "以言辞换取恩赐", labelEn: "Boons won through speech", zh: "她与阎摩谈论友谊、达摩与善行。阎摩不断被其言辞打动，先后赐予公公复明、王国复归、父亲得子等恩典，却排除娑底梵复生。", en: "She speaks with Yama about friendship, dharma and virtue. Moved by her reasoning, he grants sight and a kingdom to her father-in-law and sons to her father, while excluding Satyavan's life." },
      { labelZh: "承诺中的转机", labelEn: "The logic of the final boon", zh: "娑维德利最终请求自己与娑底梵拥有后代。要使恩赐成立，丈夫必须活着；阎摩因此解除绳索，让娑底梵复生。", en: "Savitri finally asks for children born to herself and Satyavan. For the boon to be fulfilled, her husband must live; Yama releases him and restores his life." },
    ],
    source: "Mahābhārata · Vana Parva, Sections 293–296",
    href: "https://sacred-texts.com/hin/m03/m03295.htm",
    tags: ["Savitri", "Satyavan", "Yama"],
  },
];

const copy = {
  zh: {
    nav: ["神明", "典故", "文献"],
    search: "搜索神明或史诗人物…",
    module: "神话体系",
    sections: ["关系图", "引经据典", "人物索引"],
    india: "印度神话",
    intro: "从吠陀、史诗到往世书，以关系、角色与文本出处梳理多层传统。",
    graphTitle: "神明关系",
    graphHint: "选择节点查看简介与关联",
    all: "全部",
    create: "吠陀与宇宙",
    preserve: "毗湿奴与化身",
    transform: "湿婆与女神",
    devotion: "史诗与奉爱",
    selected: "当前神明",
    related: "直接关联",
    stories: "引经据典",
    storiesIntro: "同一个故事常在不同文本中存在版本差异。这里标注主要出处，便于继续阅读与交叉核对。",
    storyOutline: "剧情脉络",
    bilingual: "中英双语概述",
    indexTitle: "人物具体介绍索引",
    indexIntro: "按职能与传统快速浏览神祇；选择人物可查看双语简介、主要关系与文本线索。",
    indexResults: "位人物",
    sourceLabel: "主要出处",
    read: "阅读文本",
    noteTitle: "阅读说明",
    note: "印度神话不存在一张适用于所有传统的唯一谱系图。关系会随时代、地域与毗湿奴派、湿婆派、性力派等传统而变化；本图是便于入门的跨文本索引，并非宗教定论。",
    expand: "扩展路线",
    coming: "内容筹备中",
    comingText: "该体系已纳入统一数据结构，后续可独立接入神明、谱系、故事与文献。",
    back: "查看印度神话",
    footer: "以原典为线索，以关系为路径。",
  },
  en: {
    nav: ["Deities", "Stories", "Sources"],
    search: "Search deities or epic figures…",
    module: "Mythologies",
    sections: ["Relationship map", "Stories & sources", "Deity index"],
    india: "Indian Mythology",
    intro: "A layered guide from the Vedas and epics to the Puranas—organized through relationships, roles and textual sources.",
    graphTitle: "Divine relationships",
    graphHint: "Select a node to view context and links",
    all: "All",
    create: "Vedic & cosmic",
    preserve: "Vishnu & avatars",
    transform: "Shiva & Goddess",
    devotion: "Epic & devotion",
    selected: "Selected deity",
    related: "Direct links",
    stories: "Stories in the texts",
    storiesIntro: "A single myth often has multiple textual versions. Primary references are foregrounded here for continued reading and comparison.",
    storyOutline: "Narrative outline",
    bilingual: "Bilingual summary",
    indexTitle: "Deity and character index",
    indexIntro: "Browse deities by role and tradition. Select an entry for a bilingual profile, primary relationships and textual trails.",
    indexResults: "entries",
    sourceLabel: "Primary trail",
    read: "Read the text",
    noteTitle: "A note on reading",
    note: "Indian mythology has no single genealogy shared by every tradition. Relationships vary across periods, regions, and Vaishnava, Shaiva, Shakta and other traditions. This map is a cross-textual starting point, not a doctrinal verdict.",
    expand: "Expansion path",
    coming: "Module in preparation",
    comingText: "This tradition already fits the shared data model and can later receive its own deities, genealogies, stories and sources.",
    back: "View Indian mythology",
    footer: "Texts as evidence. Relationships as paths.",
  },
};

function cn(...items: (string | false | undefined)[]) {
  return items.filter(Boolean).join(" ");
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("zh");
  const [myth, setMyth] = useState<MythKey>("india");
  const [section, setSection] = useState<SectionKey>("relations");
  const [selected, setSelected] = useState<DeityKey>("vishnu");
  const [profileVersion, setProfileVersion] = useState(0);
  const [selectedStory, setSelectedStory] = useState("01");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const t = copy[lang];

  const visibleKeys = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Object.keys(deities) as DeityKey[]).filter((key) => {
      const deity = deities[key];
      const matchesFilter = filter === "all" || deity.group === filter;
      const matchesQuery =
        !q ||
        [deity.zh, deity.en, deity.native, deity.roleZh, deity.roleEn]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  const directEdges = edges.filter((edge) => edge.from === selected || edge.to === selected);
  const activeDeity = deities[selected];
  const mythMeta = myths.find((item) => item.key === myth)!;
  const activeStory = stories.find((story) => story.number === selectedStory)!;
  const sectionKeys: SectionKey[] = ["relations", "stories", "index"];

  function selectIndexPerson(key: DeityKey, resetDiscovery = false) {
    if (resetDiscovery) {
      setFilter("all");
      setQuery("");
    }
    setSelected(key);
    setProfileVersion((version) => version + 1);
    window.setTimeout(() => {
      document.getElementById("index-profile")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  return (
    <main>
      <header className="site-header">
        <div className="brand-search">
          <a className="brand" href="#top" aria-label="Mythos Atlas home">
            <span className="brand-mark">M</span>
            <span>
              <strong>MYTHOS ATLAS</strong>
              <small>神话图谱</small>
            </span>
          </a>
          <label className="header-search">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} />
            {query && <button type="button" onClick={() => setQuery("")} aria-label={lang === "zh" ? "清除搜索" : "Clear search"}>×</button>}
          </label>
        </div>
        <nav className="main-nav" aria-label="Primary navigation">
          {sectionKeys.map((key, index) => (
            <button key={key} onClick={() => setSection(key)} className={section === key ? "active" : ""}>
              {t.sections[index]}
            </button>
          ))}
        </nav>
        <button
          className="lang-toggle"
          onClick={() => setLang(lang === "zh" ? "en" : "zh")}
          aria-label={lang === "zh" ? "Switch to English" : "切换到中文"}
        >
          <span className={lang === "zh" ? "active" : ""}>中</span>
          <i />
          <span className={lang === "en" ? "active" : ""}>EN</span>
        </button>
      </header>

      <div className="myth-bar" id="top">
        <span className="myth-label">{t.module}</span>
        <div className="myth-tabs" role="tablist" aria-label={t.module}>
          {myths.map((item) => (
            <button
              key={item.key}
              className={cn("myth-tab", myth === item.key && "active")}
              onClick={() => { setMyth(item.key); setSection("relations"); }}
              role="tab"
              aria-selected={myth === item.key}
            >
              <span>{lang === "zh" ? item.zh : item.en}</span>
              {!item.ready && <small>{lang === "zh" ? "筹备中" : "Soon"}</small>}
            </button>
          ))}
        </div>
      </div>

      <div className="section-tabs-shell">
        <div className="section-tabs" role="tablist" aria-label={lang === "zh" ? "内容分类" : "Content sections"}>
          {sectionKeys.map((key, index) => (
            <button
              key={key}
              role="tab"
              aria-selected={section === key}
              className={section === key ? "active" : ""}
              onClick={() => setSection(key)}
            >
              <span>0{index + 1}</span>
              {t.sections[index]}
            </button>
          ))}
        </div>
      </div>

      {myth !== "india" ? (
        <section className="coming-panel" aria-live="polite">
          <p className="eyebrow">{mythMeta.native} · {mythMeta.en.toUpperCase()}</p>
          <h1>{lang === "zh" ? mythMeta.zh : `${mythMeta.en} Mythology`}</h1>
          <p>{t.comingText}</p>
          <div className="future-schema">
            {sectionKeys.map((key, index) => (
              <span key={key} className={section === key ? "active" : ""}>0{index + 1} · {t.sections[index]}</span>
            ))}
          </div>
          <button onClick={() => { setMyth("india"); setSection(section); }}>{t.back} <span>→</span></button>
        </section>
      ) : (
        <>
          {section === "relations" && <section className="atlas-section content-panel" id="deities">
            <div className="section-heading">
              <div>
                <span>01</span>
                <h2>{t.graphTitle}</h2>
              </div>
              <p>{t.graphHint}</p>
            </div>

            <div className="filter-row" aria-label="Relationship filters">
              {[
                ["all", t.all],
                ["creation", t.create],
                ["preservation", t.preserve],
                ["transformation", t.transform],
                ["devotion", t.devotion],
              ].map(([key, label]) => (
                <button
                  key={key}
                  className={filter === key ? "active" : ""}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="atlas-grid">
              <div className="network-card">
                <div className="network-grid" aria-hidden="true" />
                <svg className="connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {edges.filter((edge) => deities[edge.from].graph && deities[edge.to].graph).map((edge) => {
                    const from = deities[edge.from];
                    const to = deities[edge.to];
                    const active = edge.from === selected || edge.to === selected;
                    const visible = visibleKeys.includes(edge.from) && visibleKeys.includes(edge.to);
                    return (
                      <line
                        key={`${edge.from}-${edge.to}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        className={cn(active && "active", !visible && "hidden")}
                        vectorEffect="non-scaling-stroke"
                      />
                    );
                  })}
                </svg>
                {(Object.keys(deities) as DeityKey[]).filter((key) => deities[key].graph).map((key) => {
                  const deity = deities[key];
                  const isVisible = visibleKeys.includes(key);
                  const related = directEdges.some((edge) => edge.from === key || edge.to === key);
                  return (
                    <button
                      key={key}
                      className={cn(
                        "deity-node",
                        selected === key && "selected",
                        related && "related",
                        !isVisible && "muted",
                      )}
                      style={{ left: `${deity.x}%`, top: `${deity.y}%` }}
                      onClick={() => setSelected(key)}
                      aria-pressed={selected === key}
                    >
                      <span className="node-symbol">{deity.native.slice(0, 1)}</span>
                      <span className="node-name">{lang === "zh" ? deity.zh : deity.en}</span>
                      <small>{lang === "zh" ? deity.roleZh : deity.roleEn}</small>
                    </button>
                  );
                })}
                <div className="legend">
                  <span><i className="line family" />{lang === "zh" ? "家族 / 配偶" : "Family / consort"}</span>
                  <span><i className="line avatar" />{lang === "zh" ? "化身 / 起源" : "Avatar / origin"}</span>
                </div>
              </div>

              <aside className="deity-panel" aria-live="polite">
                <p className="panel-label">{t.selected}</p>
                <div className="deity-title">
                  <span>{activeDeity.native}</span>
                  <div>
                    <h3>{lang === "zh" ? activeDeity.zh : activeDeity.en}</h3>
                    <p>{lang === "zh" ? activeDeity.en : activeDeity.zh}</p>
                  </div>
                </div>
                <p className="role">{lang === "zh" ? activeDeity.roleZh : activeDeity.roleEn}</p>
                <p className="deity-summary">{lang === "zh" ? activeDeity.summaryZh : activeDeity.summaryEn}</p>
                <div className="relation-list">
                  <p>{t.related}</p>
                  {directEdges.map((edge) => {
                    const otherKey = edge.from === selected ? edge.to : edge.from;
                    const other = deities[otherKey];
                    return (
                      <button key={`${edge.from}-${edge.to}`} onClick={() => setSelected(otherKey)}>
                        <span>{lang === "zh" ? other.zh : other.en}</span>
                        <small>{lang === "zh" ? edge.zh : edge.en}</small>
                        <b>↗</b>
                      </button>
                    );
                  })}
                </div>
                <div className="panel-source">
                  <span>{t.sourceLabel}</span>
                  <p>{activeDeity.source}</p>
                </div>
              </aside>
            </div>
          </section>}

          {section === "stories" && <section className="stories-section content-panel" id="stories">
            <div className="stories-intro">
              <div className="section-heading vertical">
                <div><span>02</span><h2>{t.stories}</h2></div>
              </div>
              <p>{t.storiesIntro}</p>
            </div>
            <div className="story-browser">
              <div className="story-selector" role="tablist" aria-label={t.stories}>
              {stories.map((story) => (
                <button
                  key={story.number}
                  role="tab"
                  aria-selected={selectedStory === story.number}
                  className={selectedStory === story.number ? "active" : ""}
                  onClick={() => setSelectedStory(story.number)}
                >
                  <span>{story.number}</span>
                  <strong>{story.titleZh}</strong>
                  <small>{story.titleEn}</small>
                  <b>→</b>
                </button>
              ))}
              </div>

              <article className="story-detail" aria-live="polite">
                <header>
                  <div>
                    <p className="story-kicker">EPISODE {activeStory.number} · पुराण</p>
                    <h3>{activeStory.titleZh}</h3>
                    <p className="story-alt">{activeStory.titleEn}</p>
                  </div>
                  <div className="story-tags">{activeStory.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </header>

                <div className="bilingual-lead">
                  <div><span>中文概述</span><p>{activeStory.leadZh}</p></div>
                  <div lang="en"><span>English overview</span><p>{activeStory.leadEn}</p></div>
                </div>

                <div className="outline-heading">
                  <span>{t.storyOutline}</span>
                  <small>{t.bilingual}</small>
                </div>
                <ol className="story-outline">
                  {activeStory.outline.map((step, index) => (
                    <li key={step.labelEn}>
                      <div className="outline-index">{String(index + 1).padStart(2, "0")}</div>
                      <div className="outline-title"><strong>{step.labelZh}</strong><small>{step.labelEn}</small></div>
                      <p>{step.zh}</p>
                      <p lang="en">{step.en}</p>
                    </li>
                  ))}
                </ol>

                <div className="story-citation">
                  <div><span>{t.sourceLabel}</span><p>{activeStory.source}</p></div>
                  <a href={activeStory.href} target="_blank" rel="noreferrer">{t.read} <b>↗</b></a>
                </div>
              </article>
            </div>
          </section>}

          {section === "stories" && <section className="source-note" id="sources">
            <div className="note-mark">※</div>
            <div>
              <p className="eyebrow">CONTEXT BEFORE CERTAINTY</p>
              <h2>{t.noteTitle}</h2>
            </div>
            <p>{t.note}</p>
          </section>}

          {section === "index" && <section className="index-section content-panel" id="index">
            <div className="stories-intro index-intro">
              <div className="section-heading vertical">
                <div><span>03</span><h2>{t.indexTitle}</h2></div>
              </div>
              <p>{t.indexIntro}</p>
            </div>

            <div className="filter-row index-filters" aria-label="Index filters">
              {[
                ["all", t.all],
                ["creation", t.create],
                ["preservation", t.preserve],
                ["transformation", t.transform],
                ["devotion", t.devotion],
              ].map(([key, label]) => (
                <button key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{label}</button>
              ))}
              <span className="result-count">{visibleKeys.length} {t.indexResults}</span>
            </div>

            <div className="index-layout">
              <div className="deity-index-grid">
                {visibleKeys.map((key) => {
                  const deity = deities[key];
                  return (
                    <button id={`person-${key}`} key={key} className={selected === key ? "active" : ""} onClick={() => selectIndexPerson(key)}>
                      <span className="index-native">{deity.native}</span>
                      <div><strong>{deity.zh}</strong><small>{deity.en}</small></div>
                      <p>{lang === "zh" ? deity.roleZh : deity.roleEn}</p>
                      <b>↗</b>
                    </button>
                  );
                })}
              </div>

              <aside key={`${selected}-${profileVersion}`} id="index-profile" className="index-profile profile-reveal" aria-live="polite">
                <p className="panel-label">{t.selected}</p>
                <div className="profile-heading">
                  <span>{activeDeity.native}</span>
                  <h3>{activeDeity.zh}<small>{activeDeity.en}</small></h3>
                </div>
                <div className="profile-bilingual">
                  <div><span>中文</span><p>{activeDeity.summaryZh}</p></div>
                  <div lang="en"><span>English</span><p>{activeDeity.summaryEn}</p></div>
                </div>
                <div className="profile-source"><span>{t.sourceLabel}</span><p>{activeDeity.source}</p></div>
                <div className="relation-list profile-relations">
                  <p>{t.related}</p>
                  {directEdges.map((edge) => {
                    const otherKey = edge.from === selected ? edge.to : edge.from;
                    const other = deities[otherKey];
                    return (
                      <button key={`${edge.from}-${edge.to}`} onClick={() => selectIndexPerson(otherKey, true)}>
                        <span>{other.zh} · {other.en}</span>
                        <small>{edge.zh} · {edge.en}</small>
                        <b>↗</b>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          </section>}
        </>
      )}

      <footer>
        <div className="brand compact"><span className="brand-mark">M</span><strong>MYTHOS ATLAS</strong></div>
        <p>{t.footer}</p>
        <a href="#top">↑ {lang === "zh" ? "返回顶部" : "Back to top"}</a>
      </footer>
    </main>
  );
}
