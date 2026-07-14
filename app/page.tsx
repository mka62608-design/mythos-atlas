"use client";

import { useMemo, useState } from "react";
import { externalMythData, type MythDataset } from "./myth-data";
import { applyContentPatch } from "./content-patch";

type Lang = "zh" | "en";
type MythKey = "india" | "greece" | "rome" | "norse";
type SectionKey = "relations" | "stories" | "index" | "concepts";
type DeityKey = string;
type GraphLensKey = string;

const myths: { key: MythKey; zh: string; en: string; native: string; ready: boolean }[] = [
  { key: "india", zh: "印度神话", en: "Indian", native: "भारत", ready: true },
  { key: "greece", zh: "希腊神话", en: "Greek", native: "Ελλάδα", ready: true },
  { key: "rome", zh: "罗马神话", en: "Roman", native: "Roma", ready: true },
  { key: "norse", zh: "北欧神话", en: "Norse", native: "Norrœnn", ready: true },
];

type DeityRecord = {
  zh: string; en: string; native: string; roleZh: string; roleEn: string;
  summaryZh: string; summaryEn: string; source: string;
  group: "creation" | "preservation" | "transformation" | "devotion";
  graph: boolean; x: number; y: number;
};

const coreDeities: Record<DeityKey, DeityRecord> = {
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

type FigureSeed = [string, string, string, string, string, string, string, string, DeityRecord["group"]];
const figureSeeds: FigureSeed[] = [
  ["varuna", "伐楼拿", "Varuna", "वरुण", "水域、誓约与宇宙秩序", "Waters, oaths & cosmic order", "吠陀中的阿修罗神王之一，守护誓言与ṛta；后世更突出其海洋和西方守护神身份。", "A Vedic sovereign associated with oaths and rta; later traditions emphasize the ocean and guardianship of the west.", "Ṛg Veda 1.24 · later Purāṇic traditions", "creation"],
  ["vayu", "伐由", "Vayu", "वायु", "风、生命气息与速度", "Wind, vital breath & speed", "风的神格化，也是生命气息的象征；史诗传统常称哈奴曼与怖军为其神子。", "Personified wind and vital breath; epic traditions call Hanuman and Bhima his divine sons.", "Ṛg Veda 1.134 · Rāmāyaṇa · Mahābhārata", "creation"],
  ["soma", "苏摩", "Soma", "सोम", "祭饮、月亮与灵感", "Sacred drink, moon & inspiration", "既指吠陀祭饮及其神格，也在后世与月神旃陀罗逐渐重合。", "Both the Vedic ritual drink and its deity, later increasingly identified with the lunar god Chandra.", "Ṛg Veda Book 9 · Purāṇic traditions", "creation"],
  ["ushas", "乌莎斯", "Ushas", "उषस्", "黎明、更新与觉醒", "Dawn, renewal & awakening", "吠陀赞歌中的黎明女神，以光驱散黑暗并唤醒众生。", "The Vedic dawn goddess who dispels darkness with light and awakens living beings.", "Ṛg Veda 1.48; 1.92", "creation"],
  ["ashvins", "双马童", "Ashvins", "अश्विनौ", "医治、救援与曙光", "Healing, rescue & daybreak", "一对年轻的双生神医，在吠陀赞歌中屡次救助陷于危难的人。", "Twin youthful divine physicians repeatedly praised for rescuing people in danger.", "Ṛg Veda 1.116–120", "creation"],
  ["matsya", "鱼化身", "Matsya", "मत्स्य", "洪水中的救援化身", "Fish avatar and flood rescue", "毗湿奴的鱼形化身，在洪水叙事中警告摩奴并护送生命与知识渡过灾变。", "Vishnu's fish avatar, warning Manu of the flood and carrying life and knowledge through catastrophe.", "Śatapatha Brāhmaṇa 1.8.1 · Matsya Purāṇa", "preservation"],
  ["kurma", "龟化身", "Kurma", "कूर्म", "承托乳海搅拌", "Tortoise support at the churning", "毗湿奴的龟形化身，以背承托曼陀罗山，使天神与阿修罗得以搅拌乳海。", "Vishnu's tortoise avatar supports Mount Mandara during the churning of the Ocean of Milk.", "Viṣṇu Purāṇa 1.9 · Bhāgavata Purāṇa 8", "preservation"],
  ["varaha", "野猪化身", "Varaha", "वराह", "从宇宙水中托起大地", "Raising Earth from cosmic waters", "毗湿奴化作野猪潜入宇宙水域，将大地女神托起，并在后世叙事中击败金目。", "Vishnu becomes a boar, raises Earth from the cosmic waters, and in later accounts defeats Hiranyaksha.", "Taittirīya Saṃhitā 7.1.5 · Viṣṇu Purāṇa 1", "preservation"],
  ["narasimha", "人狮", "Narasimha", "नरसिंह", "突破条件的护佑化身", "Protective man-lion avatar", "为保护钵罗诃罗陀，毗湿奴以非人非兽的人狮形态绕过魔王所得赐福的限制。", "To protect Prahlada, Vishnu appears as neither man nor beast, defeating the conditions of the demon king's boon.", "Viṣṇu Purāṇa 1.17–20 · Bhāgavata Purāṇa 7", "preservation"],
  ["vamana", "侏儒化身", "Vamana", "वामन", "三步取回宇宙", "Three strides reclaim the cosmos", "毗湿奴化作侏儒向钵利王索取三步土地，随后展开宇宙身形跨越天地。", "Vishnu as a dwarf asks Bali for three paces of land, then expands to stride across the cosmos.", "Ṛg Veda 1.154 · Viṣṇu Purāṇa 1.17", "preservation"],
  ["parashurama", "持斧罗摩", "Parashurama", "परशुराम", "武士婆罗门与惩戒", "Warrior-sage and retribution", "持斧的婆罗门战士，被列为毗湿奴化身；其循环征伐刹帝利的故事讨论权力失序。", "The axe-bearing Brahmin warrior counted among Vishnu's avatars; his campaigns address the corruption of royal power.", "Mahābhārata · Purāṇic traditions", "preservation"],
  ["balarama", "大力罗摩", "Balarama", "बलराम", "农耕、力量与兄长", "Agriculture, strength & elder brother", "黑天的兄长，以犁与杵为标志；部分十化身名单以他取代佛陀。", "Krishna's elder brother, marked by plough and mace; some Dashavatara lists include him in place of the Buddha.", "Mahābhārata · Harivaṃśa · Bhāgavata Purāṇa", "preservation"],
  ["kalki", "迦尔吉", "Kalki", "कल्कि", "末世更新的未来化身", "Future avatar of renewal", "尚未来临的毗湿奴化身，将在争斗时末期重建达摩并开启新的时代循环。", "The future avatar of Vishnu who restores dharma at the end of Kali Yuga and opens a renewed cycle.", "Viṣṇu Purāṇa 4.24 · Kalki Purāṇa", "preservation"],
  ["nandi", "难提", "Nandi", "नन्दि", "湿婆坐骑与门卫", "Shiva's mount and gatekeeper", "神圣白牛、湿婆的坐骑和门卫，也常被视为湿婆信众的典范。", "The sacred bull, Shiva's mount and gatekeeper, and an exemplary devotee in Shaiva traditions.", "Śiva Purāṇa · temple traditions", "transformation"],
  ["sati", "娑提", "Sati", "सती", "湿婆的前身配偶", "Shiva's earlier consort", "达刹之女、湿婆的第一位配偶。她因父亲羞辱湿婆而自焚，后转生为帕尔瓦蒂。", "Daksha's daughter and Shiva's first consort; she immolates herself after her father's insult and is reborn as Parvati.", "Mahābhārata 12 · Śiva Purāṇa", "transformation"],
  ["daksha", "达刹", "Daksha", "दक्ष", "生主、祭祀与冲突", "Progenitor, sacrifice & conflict", "重要生主之一，其祭祀排斥湿婆，引发娑提之死与威罗跋陀毁祭。", "A major progenitor whose exclusion of Shiva from a sacrifice leads to Sati's death and Virabhadra's destruction of the rite.", "Mahābhārata 12 · Śiva Purāṇa", "creation"],
  ["bhairava", "陪胪", "Bhairava", "भैरव", "湿婆的怖畏守护形态", "Shiva's fierce guardian form", "湿婆的猛烈形态，与越界、守护圣地和斩断梵天第五首等叙事相关。", "A fierce form of Shiva associated with transgression, guardianship of sacred places and severing Brahma's fifth head.", "Kūrma Purāṇa · Śiva and Skanda Purāṇas", "transformation"],
  ["virabhadra", "威罗跋陀", "Virabhadra", "वीरभद्र", "毁祭的猛烈战士", "Fierce destroyer of the sacrifice", "湿婆因娑提之死而生出的战士，率众摧毁达刹祭祀。", "The warrior produced by Shiva's wrath after Sati's death, who destroys Daksha's sacrifice.", "Śiva Purāṇa · Vāyu Purāṇa", "transformation"],
  ["markandeya", "摩根德耶", "Markandeya", "मार्कण्डेय", "战胜死亡的少年仙人", "Boy sage who overcomes death", "受到湿婆护佑的长寿仙人；后世故事称他拥抱林伽而逃过阎摩索命。", "A long-lived sage protected by Shiva, later famed for embracing the linga and escaping Yama's noose.", "Mahābhārata 3 · Mārkaṇḍeya and Śiva Purāṇas", "devotion"],
  ["mahadevi", "大女神", "Mahadevi", "महादेवी", "一切女神的最高原理", "Supreme principle of all goddesses", "性力派文本中的最高女神原理，众多女神可被理解为她的显现而非从属形态。", "The supreme Goddess principle in Shakta texts, with individual goddesses understood as her manifestations rather than subordinates.", "Devī Māhātmya · Devī Bhāgavata Purāṇa", "transformation"],
  ["chamunda", "遮文荼", "Chamunda", "चामुण्डा", "击败旃陀与文陀", "Slayer of Chanda and Munda", "迦梨击败旃陀与文陀后获得的名号，也是重要的猛烈母神形态。", "The title given to Kali after she defeats Chanda and Munda, and a major fierce mother-goddess form.", "Devī Māhātmya 7", "transformation"],
  ["kaushiki", "憍尸吉", "Kaushiki", "कौशिकी", "从帕尔瓦蒂显现的女神", "Goddess emerging from Parvati", "从帕尔瓦蒂身体光辉中显现，在《女神颂》后半部迎战巽婆与尼巽婆。", "Emerging from Parvati's radiance, she confronts Shumbha and Nishumbha in the later Devi Mahatmya.", "Devī Māhātmya 5–10", "transformation"],
  ["tripurasundari", "三城美神", "Tripurasundari", "त्रिपुरसुन्दरी", "美、意识与宇宙主权", "Beauty, consciousness & sovereignty", "室利明论传统的最高女神，以宇宙之美、意识和三重世界的主权为核心。", "The supreme Goddess of Sri Vidya, embodying beauty, consciousness and sovereignty over the three worlds.", "Lalitā Sahasranāma · Brahmāṇḍa Purāṇa", "transformation"],
  ["annapurna", "安纳布尔纳", "Annapurna", "अन्नपूर्णा", "食物、滋养与布施", "Food, nourishment & generosity", "帕尔瓦蒂的滋养形态，以盛满食物的器皿供养世界，也提醒湿婆物质世界不可轻视。", "Parvati as nourishment, feeding the world from a full vessel and teaching Shiva that material sustenance cannot be dismissed.", "Skanda Purāṇa · regional Shaiva traditions", "transformation"],
  ["shitala", "尸多罗", "Shitala", "शीतला", "疾病、冷却与保护", "Disease, cooling & protection", "与热病、痘疹及其平息相关的地方性女神，体现疾病既可被带来亦可被解除。", "A regional goddess of fevers and pox, embodying the power both to bring disease and to cool or remove it.", "Skanda Purāṇa · vernacular traditions", "transformation"],
  ["manasa", "摩那娑", "Manasa", "मनसा", "蛇、毒与地方女神传统", "Snakes, poison & regional traditions", "孟加拉等地重要蛇女神，掌管蛇毒、治愈与生育，其故事在《摩那娑颂歌》中尤为丰富。", "A major snake goddess in Bengal and neighboring regions, governing venom, healing and fertility in the Manasa Mangal tradition.", "Manasā Maṅgal · regional Purāṇic traditions", "transformation"],
  ["lakshmana", "罗什曼那", "Lakshmana", "लक्ष्मण", "罗摩的弟弟与流亡同伴", "Rama's brother and exile companion", "罗摩忠诚的弟弟，随其流亡并参与楞伽战争；在部分传统中被视为舍沙化身。", "Rama's loyal brother who shares the exile and Lanka war; some traditions identify him with Shesha.", "Vālmīki Rāmāyaṇa", "devotion"],
  ["bharata", "婆罗多", "Bharata", "भरत", "拒绝篡位的弟弟", "Brother who refuses usurpation", "拒绝接受罗摩被放逐后获得的王位，以罗摩木屐象征性代行政权。", "He refuses the throne gained through Rama's exile and rules only symbolically under Rama's sandals.", "Vālmīki Rāmāyaṇa 2", "devotion"],
  ["shatrughna", "设睹卢祇那", "Shatrughna", "शत्रुघ्न", "最幼王子与家族支援者", "Youngest prince and family ally", "十车王最幼子、罗什曼那的孪生兄弟，主要支持婆罗多并在后续叙事中建立自己的功业。", "Youngest son of Dasharatha and Lakshmana's twin, chiefly supporting Bharata before later exploits of his own.", "Vālmīki Rāmāyaṇa", "devotion"],
  ["dasharatha", "十车王", "Dasharatha", "दशरथ", "阿逾陀国王与四王子之父", "King of Ayodhya and father of four princes", "罗摩等四兄弟之父，受早年许诺约束而不得不执行吉迦伊的两项要求。", "Father of the four princes, bound by an earlier promise to grant Kaikeyi's two demands.", "Vālmīki Rāmāyaṇa 1–2", "devotion"],
  ["kaikeyi", "吉迦伊", "Kaikeyi", "कैकेयी", "王后、承诺与宫廷转折", "Queen, promises & courtly reversal", "在曼陀罗劝说下索取旧日恩赐，要求婆罗多即位并使罗摩流亡十四年。", "Persuaded by Manthara, she claims old boons: Bharata's coronation and Rama's fourteen-year exile.", "Vālmīki Rāmāyaṇa 2", "devotion"],
  ["ravana", "罗波那", "Ravana", "रावण", "楞伽王与罗摩宿敌", "King of Lanka and Rama's adversary", "博学而强大的罗刹王，绑架悉多引发楞伽战争；其形象兼具奉献、骄傲与暴力。", "The learned and powerful rakshasa king whose abduction of Sita causes the Lanka war; devotion, pride and violence converge in him.", "Vālmīki Rāmāyaṇa 3–6", "devotion"],
  ["kumbhakarna", "鸠槃迦罗拿", "Kumbhakarna", "कुम्भकर्ण", "沉睡的巨人战士", "Sleeping giant warrior", "罗波那之弟，因神力安排长期沉睡；虽质疑兄长仍在战争中为楞伽出战。", "Ravana's gigantic brother, supernaturally bound to long sleep; though critical of Ravana, he fights for Lanka.", "Vālmīki Rāmāyaṇa 6", "devotion"],
  ["vibhishana", "毗毗沙那", "Vibhishana", "विभीषण", "弃暗投明的楞伽王弟", "Lanka prince who changes allegiance", "反对罗波那绑架悉多，离开楞伽投奔罗摩，战后被立为楞伽王。", "He condemns Sita's abduction, joins Rama, and is crowned king of Lanka after the war.", "Vālmīki Rāmāyaṇa 6", "devotion"],
  ["valmiki", "蚁垤仙人", "Valmiki", "वाल्मीकि", "《罗摩衍那》的诗圣", "Poet-sage of the Ramayana", "传统上被视为《罗摩衍那》作者；其修道院也在后续叙事中庇护悉多及双子。", "Traditionally regarded as the Ramayana's poet; his hermitage later shelters Sita and her twins.", "Vālmīki Rāmāyaṇa 1; 7", "devotion"],
  ["yudhishthira", "坚战", "Yudhishthira", "युधिष्ठिर", "长兄、国王与达摩难题", "Elder brother, king & dilemmas of dharma", "般度五子之长、达摩神之子，以诚实著称，却不断面对正义与现实冲突。", "Eldest Pandava and son of Dharma, renowned for truthfulness yet repeatedly tested by conflicts within dharma.", "Mahābhārata", "devotion"],
  ["bhima", "怖军", "Bhima", "भीम", "力量、愤怒与守护", "Strength, rage & protection", "风神之子、五兄弟中的大力士，以击败希丁婆、吉遮和难敌等战斗闻名。", "Son of Vayu and the Pandavas' powerhouse, famed for battles against Hidimba, Kichaka and Duryodhana.", "Mahābhārata", "devotion"],
  ["nakula", "无种", "Nakula", "नकुल", "双生王子与马术", "Twin prince and horsemanship", "双马童神子之一，以容貌、剑术和马匹知识著称。", "One of the Ashvin-born twins, celebrated for beauty, swordsmanship and knowledge of horses.", "Mahābhārata", "devotion"],
  ["sahadeva", "偕天", "Sahadeva", "सहदेव", "双生王子与知识", "Twin prince and knowledge", "无种之弟，同为双马童神子，以智慧、占兆和牛群管理知识著称。", "Nakula's twin and another son of the Ashvins, associated with wisdom, omens and cattle lore.", "Mahābhārata", "devotion"],
  ["draupadi", "黑公主", "Draupadi", "द्रौपदी", "火生王女与五兄弟之妻", "Fire-born queen and wife of five brothers", "从祭火中诞生，与般度五子成婚；骰局受辱成为史诗道德危机和战争的重要转折。", "Born from sacrificial fire and married to the five Pandavas; her humiliation in the dice hall becomes a defining moral crisis.", "Mahābhārata 1–2", "devotion"],
  ["kunti", "贡蒂", "Kunti", "कुन्ती", "般度族之母与秘密的守护者", "Pandava mother and keeper of a secret", "般度王之妻、坚战等三子的母亲，也是在婚前以召神咒生下迦尔纳的人；她隐瞒长子身份的决定贯穿史诗悲剧。", "Wife of Pandu and mother of three Pandavas, she also bears Karna before marriage through a divine invocation; her concealment of his identity shapes the epic tragedy.", "Mahābhārata 1; 5", "devotion"],
  ["karna", "迦尔纳", "Karna", "कर्ण", "太阳神之子与悲剧英雄", "Son of the Sun and tragic hero", "贡蒂婚前所生的太阳神之子，因身份隐秘而站在俱卢阵营，其忠诚与命运构成史诗悲剧核心。", "Kunti's secret son by Surya, aligned with the Kauravas; loyalty, concealed identity and fate shape his tragedy.", "Mahābhārata", "devotion"],
  ["bhishma", "毗湿摩", "Bhishma", "भीष्म", "可怖誓言与王朝长老", "Terrible vow and dynastic elder", "为父亲婚姻放弃王位与后嗣，并获得择时而死的能力；作为长老见证俱卢王朝崩解。", "He renounces throne and descendants for his father's marriage and gains control over the time of death, witnessing the dynasty's collapse.", "Mahābhārata 1; 6; 12–13", "devotion"],
  ["drona", "德罗纳", "Drona", "द्रोण", "王子们的武术导师", "Martial teacher of the princes", "俱卢与般度王子的武术教师，因旧怨、恩义与王室俸禄加入俱卢军。", "Martial teacher of both Kauravas and Pandavas, drawn into the Kaurava army by grievance, obligation and patronage.", "Mahābhārata 1; 7", "devotion"],
  ["duryodhana", "难敌", "Duryodhana", "दुर्योधन", "俱卢长子与王位竞争者", "Kaurava heir and claimant", "持国百子之长，拒绝与般度族分享王权；其友谊、嫉妒与政治强硬推动战争。", "Eldest Kaurava, refusing to share sovereignty with the Pandavas; friendship, envy and political rigidity drive the war.", "Mahābhārata", "devotion"],
  ["vyasa", "广博仙人", "Vyasa", "व्यास", "史诗编纂者与王朝祖先", "Epic compiler and dynastic ancestor", "传统上被视为《摩诃婆罗多》编纂者，同时作为人物参与俱卢王朝的延续与叙事。", "Traditionally the Mahabharata's compiler and also a character within it, sustaining the Kuru lineage and its story.", "Mahābhārata 1", "devotion"],
];

const indianDeities: Record<DeityKey, DeityRecord> = {
  ...coreDeities,
  ...Object.fromEntries(figureSeeds.map(([key, zh, en, native, roleZh, roleEn, summaryZh, summaryEn, source, group]) => [key, {
    zh, en, native, roleZh, roleEn, summaryZh, summaryEn, source, group, graph: false, x: 0, y: 0,
  }])) as Record<DeityKey, DeityRecord>,
};

const indianEdges: { from: DeityKey; to: DeityKey; zh: string; en: string; kind: string }[] = [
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

indianEdges.push(
  { from: "vayu", to: "hanuman", zh: "父子传统", en: "Father · son tradition", kind: "family" },
  { from: "vayu", to: "bhima", zh: "父子传统", en: "Father · son tradition", kind: "family" },
  { from: "soma", to: "surya", zh: "日月并列", en: "Solar · lunar pair", kind: "cosmic" },
  { from: "ashvins", to: "nakula", zh: "神圣父子", en: "Divine parentage", kind: "family" },
  { from: "ashvins", to: "sahadeva", zh: "神圣父子", en: "Divine parentage", kind: "family" },
  ...["matsya", "kurma", "varaha", "narasimha", "vamana", "parashurama", "balarama", "kalki"].map((to) => ({ from: "vishnu", to, zh: "化身传统", en: "Avatar tradition", kind: "avatar" })),
  { from: "krishna", to: "balarama", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "shiva", to: "nandi", zh: "主神与坐骑", en: "Deity & mount", kind: "devotion" },
  { from: "shiva", to: "sati", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "sati", to: "daksha", zh: "父女", en: "Father · daughter", kind: "family" },
  { from: "shiva", to: "virabhadra", zh: "愤怒中显现", en: "Manifested from wrath", kind: "form" },
  { from: "virabhadra", to: "daksha", zh: "毁坏祭祀", en: "Destroys the sacrifice", kind: "conflict" },
  { from: "shiva", to: "bhairava", zh: "猛烈形态", en: "Fierce form", kind: "form" },
  { from: "shiva", to: "markandeya", zh: "护佑", en: "Protection", kind: "devotion" },
  { from: "shiva", to: "ravana", zh: "奉献与试炼", en: "Devotion & trial", kind: "devotion" },
  { from: "mahadevi", to: "parvati", zh: "最高原理与显现", en: "Supreme principle & form", kind: "form" },
  { from: "mahadevi", to: "lakshmi", zh: "最高原理与显现", en: "Supreme principle & form", kind: "form" },
  { from: "mahadevi", to: "saraswati", zh: "最高原理与显现", en: "Supreme principle & form", kind: "form" },
  { from: "durga", to: "kaushiki", zh: "关联显现", en: "Related manifestation", kind: "form" },
  { from: "kali", to: "chamunda", zh: "战胜二魔后的名号", en: "Name after victory", kind: "form" },
  { from: "parvati", to: "annapurna", zh: "滋养形态", en: "Nourishing form", kind: "form" },
  { from: "mahadevi", to: "tripurasundari", zh: "性力派显现", en: "Shakta manifestation", kind: "form" },
  { from: "rama", to: "lakshmana", zh: "兄弟与战友", en: "Brother & companion", kind: "family" },
  { from: "rama", to: "bharata", zh: "兄弟与王权代理", en: "Brother & regent", kind: "family" },
  { from: "rama", to: "shatrughna", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "dasharatha", to: "rama", zh: "父子", en: "Father · son", kind: "family" },
  { from: "dasharatha", to: "bharata", zh: "父子", en: "Father · son", kind: "family" },
  { from: "kaikeyi", to: "bharata", zh: "母子", en: "Mother · son", kind: "family" },
  { from: "kaikeyi", to: "rama", zh: "流亡要求", en: "Demands exile", kind: "conflict" },
  { from: "ravana", to: "sita", zh: "绑架与抵抗", en: "Abduction & resistance", kind: "conflict" },
  { from: "rama", to: "ravana", zh: "宿敌", en: "Adversaries", kind: "conflict" },
  { from: "ravana", to: "kumbhakarna", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "ravana", to: "vibhishana", zh: "兄弟与决裂", en: "Brothers & rupture", kind: "family" },
  { from: "rama", to: "vibhishana", zh: "同盟", en: "Alliance", kind: "devotion" },
  { from: "valmiki", to: "rama", zh: "诗人与主人公", en: "Poet & hero", kind: "source" },
  { from: "arjuna", to: "yudhishthira", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "arjuna", to: "bhima", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "yudhishthira", to: "nakula", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "yudhishthira", to: "sahadeva", zh: "兄弟", en: "Brothers", kind: "family" },
  { from: "draupadi", to: "yudhishthira", zh: "配偶", en: "Spouses", kind: "family" },
  { from: "draupadi", to: "arjuna", zh: "配偶", en: "Spouses", kind: "family" },
  { from: "kunti", to: "yudhishthira", zh: "母子", en: "Mother · son", kind: "family" },
  { from: "kunti", to: "karna", zh: "母子与身份秘密", en: "Mother · son & concealed identity", kind: "family" },
  { from: "karna", to: "surya", zh: "神圣父子", en: "Divine parentage", kind: "family" },
  { from: "karna", to: "arjuna", zh: "兄弟与宿敌", en: "Brothers & rivals", kind: "conflict" },
  { from: "bhishma", to: "yudhishthira", zh: "王朝长老与后辈", en: "Dynastic elder", kind: "family" },
  { from: "drona", to: "arjuna", zh: "师徒", en: "Teacher · student", kind: "devotion" },
  { from: "duryodhana", to: "yudhishthira", zh: "王位竞争", en: "Rival claimants", kind: "conflict" },
  { from: "duryodhana", to: "karna", zh: "挚友与同盟", en: "Friends & allies", kind: "devotion" },
  { from: "vyasa", to: "bhishma", zh: "王朝叙事纽带", en: "Dynastic link", kind: "source" },
);

const indianGraphLenses: Record<GraphLensKey, { zh: string; en: string; keys: DeityKey[] }> = {
  cosmic: { zh: "吠陀与宇宙神系", en: "Vedic & cosmic", keys: ["brahma", "saraswati", "vishnu", "lakshmi", "shiva", "parvati", "indra", "agni", "surya", "soma", "varuna", "vayu"] },
  vaishnava: { zh: "毗湿奴十化身", en: "Vishnu's avatars", keys: ["vishnu", "lakshmi", "matsya", "kurma", "varaha", "narasimha", "vamana", "parashurama", "rama", "krishna", "balarama", "kalki"] },
  shaiva: { zh: "湿婆家族与信众", en: "Shiva family & devotees", keys: ["shiva", "parvati", "sati", "ganesha", "skanda", "nandi", "ganga", "daksha", "virabhadra", "bhairava", "markandeya", "ravana"] },
  shakta: { zh: "女神与性力传统", en: "Goddess & Shakta", keys: ["mahadevi", "parvati", "durga", "kali", "lakshmi", "saraswati", "kaushiki", "chamunda", "tripurasundari", "annapurna", "shitala", "manasa"] },
  ramayana: { zh: "《罗摩衍那》人物", en: "Ramayana", keys: ["rama", "sita", "hanuman", "lakshmana", "bharata", "shatrughna", "dasharatha", "kaikeyi", "ravana", "kumbhakarna", "vibhishana", "valmiki"] },
  mahabharata: { zh: "《摩诃婆罗多》人物", en: "Mahabharata", keys: ["krishna", "arjuna", "yudhishthira", "bhima", "nakula", "sahadeva", "draupadi", "karna", "bhishma", "drona", "duryodhana", "vyasa"] },
};

const indianStories = [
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

type StorySeed = {
  number: string; titleZh: string; titleEn: string; leadZh: string; leadEn: string;
  source: string; href: string; tags: string[];
  steps: [string, string, string, string][];
};

const storySeeds: StorySeed[] = [
  { number: "08", titleZh: "摩奴与大洪水", titleEn: "Manu and the Great Flood", leadZh: "从婆罗门书到往世书，洪水故事由一条被救的小鱼展开，并逐渐与毗湿奴的鱼化身结合。", leadEn: "From the Brahmanas to the Puranas, the flood begins with a rescued fish and gradually becomes linked to Vishnu's Matsya avatar.", source: "Śatapatha Brāhmaṇa 1.8.1 · Matsya Purāṇa", href: "https://sacred-texts.com/hin/sbr/sbe12/sbe1234.htm", tags: ["Manu", "Matsya", "Flood"], steps: [
    ["救下小鱼", "A fish is saved", "摩奴从水中救起一条小鱼；鱼警告他即将发生毁灭性的洪水。", "Manu rescues a tiny fish, which warns him that a devastating flood is coming."],
    ["建造方舟", "Building the vessel", "依照指示，摩奴建造船只并准备种子、知识或生命的延续物；版本之间所载不同。", "Following instructions, Manu prepares a vessel and preserves seeds, knowledge or living beings, depending on the version."],
    ["鱼引渡灾变", "Guided through the flood", "洪水到来后，巨鱼以角牵引方舟到高山，使摩奴渡过劫难。", "When the waters rise, the horned fish tows the vessel to a mountain and carries Manu through catastrophe."],
    ["世界重新繁衍", "World renewed", "洪水退去，摩奴通过祭祀和繁衍重新建立人类世界；后世明确把鱼视为毗湿奴。", "After the flood, Manu re-establishes human life through sacrifice and generation; later texts identify the fish as Vishnu."],
  ]},
  { number: "09", titleZh: "人狮护佑钵罗诃罗陀", titleEn: "Narasimha Protects Prahlada", leadZh: "这个故事用语言条件的逐项失效，表现神圣护佑如何突破暴君试图垄断不死的逻辑。", leadEn: "Through the collapse of carefully worded conditions, the tale shows divine protection exceeding a tyrant's attempt to monopolize immortality.", source: "Viṣṇu Purāṇa 1.17–20 · Bhāgavata Purāṇa 7", href: "https://sacred-texts.com/hin/vp/vp050.htm", tags: ["Narasimha", "Prahlada", "Bhakti"], steps: [
    ["魔王获得赐福", "The king's boon", "金床通过苦行取得几乎无法被杀死的条件，随后禁止众生礼敬毗湿奴。", "Hiranyakashipu wins protections that make death seem impossible and forbids devotion to Vishnu."],
    ["王子坚持奉爱", "The prince persists", "其子钵罗诃罗陀始终称毗湿奴无处不在，酷刑和劝诱都无法改变他。", "His son Prahlada insists Vishnu is everywhere; punishment and persuasion cannot move him."],
    ["柱中出现人狮", "The pillar opens", "魔王质问柱中是否也有神，人狮随即破柱而出：非人非兽。", "When the king challenges whether God is also in a pillar, Narasimha bursts forth—neither man nor beast."],
    ["条件被逐项绕过", "Every condition is crossed", "黄昏、门槛、膝上与利爪等要素绕过赐福条件，奉爱者最终获救。", "Twilight, threshold, lap and claws bypass every condition of the boon, and the devotee is saved."],
  ]},
  { number: "10", titleZh: "侏儒三步跨越世界", titleEn: "Vamana's Three Strides", leadZh: "钵利王的慷慨与毗湿奴的宇宙尺度并置，使胜负不再是简单的善恶二分。", leadEn: "Bali's generosity is set beside Vishnu's cosmic scale, making the encounter more complex than a simple contest of good and evil.", source: "Ṛg Veda 1.154 · Viṣṇu Purāṇa 1.17 · Bhāgavata Purāṇa 8", href: "https://sacred-texts.com/hin/rigveda/rv01154.htm", tags: ["Vamana", "Bali", "Three strides"], steps: [
    ["钵利统治三界", "Bali rules the worlds", "阿修罗王钵利凭借力量、祭祀和慷慨取得三界主权。", "The asura king Bali gains sovereignty over the worlds through power, sacrifice and generosity."],
    ["侏儒索取土地", "The dwarf asks", "毗湿奴化作婆罗门侏儒，只请求自己三步可以丈量的土地。", "Vishnu appears as a dwarf Brahmin and asks only for as much land as he can cover in three steps."],
    ["身体扩展宇宙", "The body becomes cosmic", "侏儒突然展开：一步覆盖大地，一步横跨天界，再无第三步落脚之处。", "The dwarf expands: one stride covers earth, another heaven, leaving nowhere for the third."],
    ["钵利献出自身", "Bali offers himself", "钵利以自己的头承接第三步，失去统治却因守信获得尊重与地下世界。", "Bali offers his own head for the final step; he loses rule yet gains honor and a realm through fidelity to his word."],
  ]},
  { number: "11", titleZh: "湿婆饮下宇宙毒液", titleEn: "Shiva Drinks the Cosmic Poison", leadZh: "乳海搅拌首先产生的不是甘露而是毁灭性毒液；湿婆以身体承担世界无法承受之物。", leadEn: "The first product of the churning is not nectar but world-destroying poison; Shiva contains what the cosmos cannot bear.", source: "Bhāgavata Purāṇa 8.7 · Śiva Purāṇa", href: "https://www.wisdomlib.org/hinduism/book/shiva-purana-english", tags: ["Shiva", "Halahala", "Nilakantha"], steps: [
    ["毒液先于甘露", "Poison before nectar", "乳海被搅动后，剧毒迦罗俱吒首先涌出并灼烧三界。", "When the ocean is churned, the poison Kalakuta emerges first and scorches the three worlds."],
    ["众神求助湿婆", "The gods seek Shiva", "天神无法控制毒性，转向吉罗娑山求湿婆承担危机。", "Unable to contain it, the gods turn to Shiva on Kailasa."],
    ["将毒饮入喉中", "Poison held in the throat", "湿婆把毒液饮下；帕尔瓦蒂阻止其进入身体，使毒停留在喉部。", "Shiva drinks the poison; Parvati prevents it descending, so it remains in his throat."],
    ["青颈之名", "The blue-throated one", "喉咙因此变蓝，湿婆获得“青颈”之名，世界得以继续搅拌乳海。", "His throat turns blue, earning the name Nilakantha, and the cosmic work can continue."],
  ]},
  { number: "12", titleZh: "娑提与达刹祭祀", titleEn: "Sati and Daksha's Sacrifice", leadZh: "一场不邀请湿婆的祭祀把家庭羞辱、宗教权威与宇宙秩序卷入同一场毁灭。", leadEn: "A sacrifice that excludes Shiva entangles family humiliation, ritual authority and cosmic order in a single destruction.", source: "Mahābhārata 12 · Śiva Purāṇa, Rudra-saṃhitā", href: "https://www.wisdomlib.org/hinduism/book/shiva-purana-english", tags: ["Sati", "Daksha", "Virabhadra"], steps: [
    ["达刹排斥湿婆", "Shiva excluded", "达刹筹办大祭，却因敌意不邀请女婿湿婆。", "Daksha prepares a great sacrifice but, out of hostility, refuses to invite Shiva."],
    ["娑提赴会", "Sati attends", "娑提不顾劝阻回到父家，面对公开羞辱和对丈夫的侮辱。", "Sati returns to her father's house despite warnings and faces public humiliation and insults against Shiva."],
    ["自焚与震怒", "Self-immolation and wrath", "她以瑜伽之火舍弃身体；湿婆悲怒交加，生出威罗跋陀。", "She abandons her body in yogic fire; Shiva's grief and fury generate Virabhadra."],
    ["毁祭与修复", "Rite destroyed and repaired", "威罗跋陀毁坏祭祀并惩罚达刹，最终湿婆又使秩序部分恢复。", "Virabhadra destroys the rite and punishes Daksha, after which Shiva allows a partial restoration of order."],
  ]},
  { number: "13", titleZh: "帕尔瓦蒂赢得湿婆", titleEn: "Parvati Wins Shiva", leadZh: "女神并非被动等待婚姻：她通过苦行、辨识与坚持，迫使苦行者湿婆重新进入家庭和世界。", leadEn: "The Goddess does not passively await marriage: through austerity, discernment and resolve, she draws the ascetic Shiva back into household and world.", source: "Kumārasambhava · Śiva Purāṇa 2.3", href: "https://www.wisdomlib.org/hinduism/book/shiva-purana-english", tags: ["Parvati", "Shiva", "Tapas"], steps: [
    ["转生山之女", "Daughter of the mountain", "娑提转生为雪山之女帕尔瓦蒂，并从年轻时开始侍奉湿婆。", "Sati is reborn as Parvati, daughter of the mountain, and serves Shiva from youth."],
    ["爱神被焚", "The god of love burned", "诸神让爱神打断湿婆冥想，湿婆睁开第三眼将其焚毁。", "The gods send Kama to interrupt Shiva's meditation; Shiva opens his third eye and burns him."],
    ["帕尔瓦蒂苦行", "Parvati's austerity", "她放弃宫廷生活，以严厉苦行证明自己的意志与灵性力量。", "She leaves palace life and undertakes severe austerities, proving both resolve and spiritual power."],
    ["辨识与婚礼", "Recognition and marriage", "湿婆化身质疑者试探她；帕尔瓦蒂坚持选择，二神最终举行宇宙婚礼。", "Shiva tests her in disguise; Parvati holds to her choice, and their cosmic wedding follows."],
  ]},
  { number: "14", titleZh: "室建陀击败多罗迦", titleEn: "Skanda Defeats Taraka", leadZh: "室建陀的出生把湿婆苦行、女神婚姻与天神战争连接起来：只有这位神子能结束多罗迦的统治。", leadEn: "Skanda's birth joins Shiva's asceticism, divine marriage and the gods' war: only this child can end Taraka's rule.", source: "Mahābhārata 3 and 9 · Śiva Purāṇa 2.4", href: "https://sacred-texts.com/hin/m03/index.htm", tags: ["Skanda", "Taraka", "Devas"], steps: [
    ["多罗迦的条件", "Taraka's condition", "多罗迦取得赐福，只有湿婆之子能够杀死他；但湿婆沉浸苦行。", "Taraka wins a boon that only Shiva's son can kill him, while Shiva remains absorbed in asceticism."],
    ["神圣能量转移", "Divine energy transferred", "湿婆的炽烈种子经阿耆尼、恒河或莎草林传递；版本对孕育过程各有叙述。", "Shiva's fiery seed passes through Agni, Ganga or a reed forest; texts narrate the gestation differently."],
    ["六母共同养育", "Raised by six mothers", "婴儿由六位昴宿女神哺育，因此拥有六面并名为迦絺吉夜。", "Six Krittika mothers nurse the child, giving him six faces and the name Karttikeya."],
    ["统领天军", "Commander of the gods", "年轻神子接掌天军，以神矛击败多罗迦，恢复天神秩序。", "The youthful god commands the celestial army and defeats Taraka with his spear."],
  ]},
  { number: "15", titleZh: "女神击败巽婆与尼巽婆", titleEn: "The Goddess Defeats Shumbha and Nishumbha", leadZh: "女神拒绝被魔王占有，并以“我独自存在”的宣言收回所有分化力量，完成《女神颂》的最后大战。", leadEn: "Refusing possession by demon kings, the Goddess recalls all differentiated powers with the declaration that she alone is here.", source: "Devī Māhātmya 5–10", href: "https://devimahatmya.com/book/", tags: ["Kaushiki", "Kali", "Shumbha"], steps: [
    ["魔王索取女神", "The kings demand her", "巽婆与尼巽婆听闻女神美貌，派使者要求她成为战利品。", "Shumbha and Nishumbha hear of the Goddess's beauty and demand her as their possession."],
    ["以誓言回应", "A vow in reply", "女神称自己曾立誓，只嫁给在战斗中胜过她的人。", "She answers that she has vowed to marry only one who defeats her in battle."],
    ["众女神显现", "Many goddesses emerge", "七母神、迦梨等力量出现，逐步摧毁魔军与主要将领。", "The Mothers, Kali and other powers emerge, dismantling the demon armies and commanders."],
    ["一切力量归一", "All powers return", "巽婆指责她依赖他者；女神令诸形态回归自身，并独自完成最后胜利。", "Accused of relying on others, she absorbs every form back into herself and wins alone."],
  ]},
  { number: "16", titleZh: "黑天举起牛增山", titleEn: "Krishna Lifts Govardhana", leadZh: "黑天挑战以祭祀维持天神权威的惯例，把保护共同体、土地和牛群置于暴风之上。", leadEn: "Krishna challenges ritual dependence on a storm god, placing protection of community, land and cattle above celestial intimidation.", source: "Bhāgavata Purāṇa 10.24–27 · Viṣṇu Purāṇa 5.10–12", href: "https://sacred-texts.com/hin/vp/vp128.htm", tags: ["Krishna", "Indra", "Govardhana"], steps: [
    ["质疑因陀罗祭", "Questioning Indra's rite", "黑天劝牧民把祭礼转向养育他们的山地、牛群与自身劳动。", "Krishna persuades the herders to honor the mountain, cattle and their own work rather than Indra."],
    ["雷神降下暴雨", "Indra sends the storm", "因陀罗因受辱而召来持续暴雨，企图淹没牧民聚落。", "Humiliated, Indra unleashes relentless rain to drown the pastoral settlement."],
    ["举山成为伞盖", "Mountain as umbrella", "黑天以一指举起牛增山，众人和牲畜在山下避雨七日。", "Krishna lifts Govardhana on one finger, sheltering people and cattle beneath it for seven days."],
    ["骄傲被解除", "Pride relinquished", "因陀罗认出黑天的神圣身份并停止风暴，权力关系重新排列。", "Indra recognizes Krishna's divinity and ends the storm, rearranging the hierarchy of power."],
  ]},
  { number: "17", titleZh: "骰局与黑公主受辱", titleEn: "The Dice Hall and Draupadi's Humiliation", leadZh: "一场操纵的赌博使王权、婚姻和法律同时崩塌；黑公主的追问揭露在场长老无法回答的达摩困境。", leadEn: "A rigged game collapses kingship, marriage and law at once; Draupadi's question exposes a dilemma the assembled elders cannot answer.", source: "Mahābhārata · Sabhā Parva", href: "https://sacred-texts.com/hin/m02/index.htm", tags: ["Draupadi", "Dice", "Dharma"], steps: [
    ["坚战接受赌局", "Yudhishthira plays", "在沙俱尼操控下，坚战连续输掉财富、王国、兄弟和自己。", "Against Shakuni's loaded play, Yudhishthira loses wealth, kingdom, brothers and himself."],
    ["黑公主被押上", "Draupadi staked", "他随后押上黑公主；她被强行带入大厅，质问已失去自己的丈夫是否仍能押她。", "He then stakes Draupadi, who is dragged into the hall and asks whether a man who lost himself could still wager her."],
    ["长老保持沉默", "The elders fall silent", "毗湿摩等长老承认达摩细微复杂，却未能制止暴力与羞辱。", "Bhishma and other elders call dharma subtle, yet fail to stop the violence and humiliation."],
    ["誓言导向战争", "Vows point toward war", "奇迹或王后干预暂时救下般度族，但怖军等人的誓言让未来战争不可避免。", "Miracle or royal intervention temporarily saves the Pandavas, but vows of vengeance make war increasingly inevitable."],
  ]},
  { number: "18", titleZh: "药叉之问", titleEn: "The Questions of the Yaksha", leadZh: "史诗把英雄试炼从武力转向判断：坚战必须在湖边回答关于生命、义务与智慧的一连串问题。", leadEn: "The epic turns heroic testing from force to judgment as Yudhishthira answers questions on life, duty and wisdom beside a lake.", source: "Mahābhārata · Vana Parva 3.297", href: "https://sacred-texts.com/hin/m03/m03311.htm", tags: ["Yudhishthira", "Yaksha", "Dharma"], steps: [
    ["兄弟倒在湖边", "Brothers fall", "四名兄弟无视无形声音的警告，饮水后依次倒地。", "Four brothers ignore an unseen voice's warning, drink from the lake and fall."],
    ["坚战接受问答", "Yudhishthira answers", "坚战同意先回答药叉的问题，内容横跨伦理、知识和人的处境。", "Yudhishthira agrees to answer the Yaksha before drinking, addressing ethics, knowledge and the human condition."],
    ["最大的奇迹", "The greatest wonder", "他称人每日看见死亡，却仍相信自己长存，是最令人惊异之事。", "He calls it the greatest wonder that people see death daily yet imagine themselves enduring."],
    ["公平选择复活", "A just choice", "被允许复活一人时，他选择无种，以保持父亲两位妻子的血脉公平，因而使所有兄弟复生。", "Allowed to revive one brother, he chooses Nakula to preserve fairness between his father's two wives, and all are restored."],
  ]},
  { number: "19", titleZh: "迦尔纳的隐秘身世", titleEn: "Karna's Hidden Birth", leadZh: "迦尔纳的悲剧来自多重身份错位：他是般度族长兄，却把一生忠诚献给给予他尊严的难敌。", leadEn: "Karna's tragedy grows from displaced identity: eldest of the Pandavas by birth, he gives lifelong loyalty to Duryodhana, who granted him dignity.", source: "Mahābhārata · Udyoga and Karṇa Parvas", href: "https://sacred-texts.com/hin/m05/index.htm", tags: ["Karna", "Kunti", "Duryodhana"], steps: [
    ["太阳神之子", "Child of the Sun", "少女贡蒂试用召神咒，生下披甲戴耳环的太阳神之子，却因恐惧将他遗弃。", "Young Kunti tests an invocation and bears Surya's armored child, then abandons him out of fear."],
    ["被车夫家庭养大", "Raised by a charioteer", "婴儿被罗陀夫妇收养，成长为渴望获得武士承认的弓手。", "Adopted by Radha and Adhiratha, he grows into an archer seeking recognition as a warrior."],
    ["难敌给予王位", "Duryodhana gives a kingdom", "在公开竞技中遭身份羞辱时，难敌封他为鸯伽王，两人由此结成牢固友谊。", "When mocked for low status at the tournament, Duryodhana crowns him king of Anga, forging a lasting friendship."],
    ["真相来得太迟", "Truth arrives too late", "大战前贡蒂揭露身世；迦尔纳承诺不杀多数兄弟，却拒绝背弃难敌。", "Kunti reveals the truth before war; Karna promises to spare most brothers but refuses to betray Duryodhana."],
  ]},
  { number: "20", titleZh: "毗湿摩的可怖誓言", titleEn: "Bhishma's Terrible Vow", leadZh: "一个为父亲幸福立下的誓言稳定了当下婚姻，却在几代之后制造继承危机，成为大战远因。", leadEn: "A vow made for his father's happiness secures one marriage but creates a succession crisis generations later.", source: "Mahābhārata · Ādi Parva", href: "https://sacred-texts.com/hin/m01/index.htm", tags: ["Bhishma", "Vow", "Kuru dynasty"], steps: [
    ["国王爱上贞信", "The king loves Satyavati", "福身王希望迎娶贞信，但女方家庭要求她的儿子继承王位。", "King Shantanu wishes to marry Satyavati, whose family demands that her sons inherit."],
    ["天誓放弃王位", "The prince renounces", "王子天誓主动放弃王位，却仍无法消除未来子嗣竞争的疑虑。", "Prince Devavrata renounces the throne, but the possibility of his descendants remains an obstacle."],
    ["终身独身", "Lifelong celibacy", "他进一步发誓终身不婚不育，诸神因誓言可怖而称他毗湿摩。", "He vows lifelong celibacy; the gods name him Bhishma because the vow is terrible."],
    ["获得择死之权", "Choosing the time of death", "父亲赐予他择时而死的能力；这一忠诚也使他被束缚在逐渐崩坏的王朝中。", "His father grants him power to choose the time of death; the same loyalty binds him to a collapsing dynasty."],
  ]},
];

indianStories.push(...storySeeds.map(({ steps, ...story }) => ({
  ...story,
  outline: steps.map(([labelZh, labelEn, zh, en]) => ({ labelZh, labelEn, zh, en })),
})));

const indianStoryCoda: Record<string, [string, string, string, string]> = {
  "01": ["合作后的分裂", "Alliance dissolves", "甘露分配完成后，天神与阿修罗的临时合作立即瓦解；罗睺偷饮甘露被斩首，又形成日月食的后续叙事。", "Once the nectar is divided, the alliance collapses. Rahu's stolen sip and beheading also generate later eclipse mythology."],
  "02": ["显现改变行动", "Vision changes action", "宇宙形相没有替阿周那取消责任，而是把个人选择放进更大的时间与达摩框架；对话随后回到奉爱与判断。", "The vision does not cancel Arjuna's responsibility; it places choice within a wider frame of time and dharma before returning to devotion and judgment."],
  "03": ["女神保持独立", "The Goddess remains sovereign", "胜利后的赞歌强调女神既可由众神光辉显现，又不从属于任何单一男神；后续危机仍会以不同形态回归。", "The closing praise makes the Goddess both manifest through divine radiance and irreducible to any male god; later crises call forth further forms."],
  "04": ["河流成为仪式通道", "River becomes ritual passage", "恒河从祖先救赎扩展为沐浴、丧葬与朝圣的神圣媒介，地理水流因此同时具有宇宙和仪式意义。", "Ganga expands from ancestral rescue into a medium for bathing, funerary rites and pilgrimage, making geography simultaneously cosmic and ritual."],
  "05": ["版本继续分化", "Versions continue", "象首来源、斩首者和出生材料在不同往世书中并不一致，但“守门—冲突—复生—先受敬”的结构影响最广。", "Texts vary over the elephant, killer and birth substance, while the sequence of guardianship, conflict, restoration and first worship becomes especially influential."],
  "06": ["理想王权的代价", "The cost of ideal kingship", "加冕并未终止伦理难题；《后篇》及地方版本继续讨论悉多、舆论与国王责任，结局差异尤其显著。", "Coronation does not end the ethical problem: later books and regional versions continue with Sita, public judgment and royal duty, producing sharply different endings."],
  "07": ["语言胜过死亡边界", "Speech reshapes death", "娑维德利的胜利不否认死亡权威，而是通过严格守誓让阎摩自己的恩赐逻辑恢复家庭与王国。", "Savitri does not defeat death by force; disciplined speech makes Yama's own boons restore family and kingdom."],
  "08": ["洪水版本的演变", "The flood myth evolves", "早期文本中的鱼未必直接称为毗湿奴；往世书逐渐把救援者、方舟内容与宇宙周期整合进化身体系。", "The earliest fish is not always explicitly Vishnu; Puranic retellings integrate rescuer, cargo and cosmic cycle into avatar theology."],
  "09": ["条件逻辑被超越", "Conditional logic exceeded", "黄昏、门槛、膝上与人狮形态逐项绕过赐福条件，使神圣保护呈现为超越语言漏洞的秩序恢复。", "Twilight, threshold, lap and man-lion form bypass each condition, presenting protection as an order beyond legal loopholes."],
  "10": ["钵利的结局并非单一", "Bali's ending varies", "部分传统强调钵利被压入地下，另一些则突出其奉献、获准统治和未来因陀罗地位；胜负因此带有恩典色彩。", "Some traditions stress Bali's descent, others his devotion, continued rule and future Indra status, giving defeat the character of grace."],
  "11": ["毒与甘露相互依存", "Poison precedes nectar", "湿婆承受灾难使乳海搅拌得以继续；青颈形象因此把毁灭神重新解释为保护宇宙的承载者。", "Shiva's containment lets the churning continue, so the blue throat recasts the destroyer as bearer of cosmic protection."],
  "12": ["死亡转化为再生", "Death becomes rebirth", "娑提之死既中断达刹秩序，也为帕尔瓦蒂转生与湿婆家庭的后续建立提供叙事桥梁。", "Sati's death breaks Daksha's order while creating the narrative bridge to Parvati's rebirth and Shiva's later household."],
  "13": ["苦行建立互认", "Austerity creates recognition", "帕尔瓦蒂不仅通过苦行赢得婚姻，也迫使湿婆承认家主生活、欲望与宇宙延续并非苦行的简单对立面。", "Parvati wins more than marriage: Shiva must recognize household life, desire and cosmic continuity as more than the opposite of asceticism."],
  "14": ["战争神的多重出生", "Many births of the war god", "室建陀的母体、承载者与养育者在《摩诃婆罗多》、往世书和泰米尔传统中变化很大，体现地区神学的整合。", "Skanda's mother, carriers and fosterers vary widely across epic, Purana and Tamil tradition, revealing regional theological integration."],
  "15": ["多形归于一体", "Many forms return to one", "女神收回众多显现后独自战胜巽婆，回应对“依赖他者”的指控，也确立一与多可同时成立。", "By reabsorbing her manifestations and winning alone, the Goddess answers the charge of dependence and affirms unity through plurality."],
  "16": ["祭祀权威被重排", "Ritual authority rearranged", "因陀罗停止暴雨后向黑天致歉；故事把天界权威置于地方山林、牛群和至高神保护之下。", "Indra apologizes after the storm, subordinating celestial authority to local land, cattle and Krishna's supreme protection."],
  "17": ["问题仍未被回答", "The question remains", "大厅无人明确回答黑公主是否被合法押上；这种悬置把制度沉默本身变成战争道德责任的一部分。", "No one conclusively answers whether Draupadi was legally staked; institutional silence itself becomes part of responsibility for war."],
  "18": ["试炼揭示王者标准", "The test defines kingship", "药叉最终显明为达摩神；坚战因兼顾两位母亲的公平而通过考验，王者智慧被置于亲疏偏爱之上。", "The Yaksha reveals himself as Dharma; Yudhishthira passes by balancing the claims of two mothers, placing royal judgment above partial affection."],
  "19": ["真相不能重写忠诚", "Truth cannot rewrite loyalty", "贡蒂的揭露改变血缘认知，却来得太晚，无法抹去迦尔纳一生受到的羞辱、恩义和对难敌的承诺。", "Kunti's revelation changes genealogy but arrives too late to erase Karna's humiliation, gratitude and pledged loyalty to Duryodhana."],
  "20": ["誓言成为王朝结构", "The vow becomes dynastic structure", "毗湿摩的个人牺牲解决一代婚姻，却让继承依赖脆弱支系；善意誓言由此成为大战的制度远因。", "Bhishma's sacrifice solves one marriage while making succession depend on fragile branches; a noble vow becomes a structural cause of war."],
};

indianStories.forEach((story) => {
  const coda = indianStoryCoda[story.number];
  if (coda) story.outline.push({ labelZh: coda[0], labelEn: coda[1], zh: coda[2], en: coda[3] });
});

const indianConcepts = [
  { zh: "梵 · 我", en: "Brahman · Atman", native: "ब्रह्मन् · आत्मन्", summaryZh: "奥义书哲学围绕终极实在梵与个体自我阿特曼的关系展开，不同学派对二者同一、差异或依存提出不同解释。", summaryEn: "Upanishadic thought explores the relation between ultimate reality and the self; later schools interpret them as identical, distinct or dependent in different ways.", source: "Chāndogya Upaniṣad 6 · Bṛhadāraṇyaka Upaniṣad" },
  { zh: "达摩", en: "Dharma", native: "धर्म", summaryZh: "既可指宇宙和社会秩序，也指角色、处境和生命阶段中的责任；史诗常通过彼此冲突的达摩制造伦理难题。", summaryEn: "Dharma can mean cosmic-social order or situated duty; the epics often create ethical dilemmas by bringing valid obligations into conflict.", source: "Mahābhārata · Rāmāyaṇa · Dharmaśāstra" },
  { zh: "业与轮回", en: "Karma · Samsara", native: "कर्म · संसार", summaryZh: "行动及其结果塑造生死流转；解脱传统讨论如何通过知识、奉爱、无执行动或瑜伽超越循环。", summaryEn: "Actions and consequences shape rebirth; traditions propose knowledge, devotion, detached action or yoga as paths beyond the cycle.", source: "Bṛhadāraṇyaka Upaniṣad 4.4 · Bhagavad Gītā" },
  { zh: "解脱", en: "Moksha", native: "मोक्ष", summaryZh: "从无明、业与轮回中解放。不同传统将其理解为梵我实现、亲近神、进入神域或觉知自身本性。", summaryEn: "Liberation from ignorance, karma and rebirth, understood variously as realization, divine proximity, entry into a sacred realm or knowledge of one's nature.", source: "Upaniṣads · Bhagavad Gītā · Vedānta traditions" },
  { zh: "四时代", en: "Four Yugas", native: "चतुर्युग", summaryZh: "圆满、三分、二分与争斗四个时代组成递减的道德周期；迦尔吉的未来降临意味着争斗时终结与新周期开始。", summaryEn: "Satya, Treta, Dvapara and Kali form a declining moral cycle; Kalki marks the end of Kali and renewal of the sequence.", source: "Mahābhārata 3 · Viṣṇu Purāṇa 1 and 6" },
  { zh: "宇宙周期", en: "Kalpa · Pralaya", native: "कल्प · प्रलय", summaryZh: "创造与毁灭并非一次事件，而在梵天日夜、劫与大劫中循环；不同文本使用的时间尺度并不完全一致。", summaryEn: "Creation and dissolution recur across days of Brahma, kalpas and greater cycles; textual systems do not always use identical scales.", source: "Viṣṇu Purāṇa 1 and 6 · Bhāgavata Purāṇa 3" },
  { zh: "三界与多重世界", en: "Three Worlds · Lokas", native: "त्रिलोक · लोक", summaryZh: "天、地、空界是常见三分法，往世书又发展出多层上界、下界和地狱体系；它们更像关系宇宙而非现代地理。", summaryEn: "Heaven, earth and atmosphere form a common triad, while Puranas expand multiple upper, lower and infernal realms as a relational cosmos.", source: "Ṛg Veda · Viṣṇu and Bhāgavata Purāṇas" },
  { zh: "化身", en: "Avatar", native: "अवतार", summaryZh: "神圣存在“下降”进入世界的观念，以毗湿奴化身最系统；十化身名单本身也存在地区与文本差异。", summaryEn: "Divine descent into the world is most systematically associated with Vishnu; even Dashavatara lists vary by text and region.", source: "Bhagavad Gītā 4.7–8 · Purāṇic traditions" },
  { zh: "性力", en: "Shakti", native: "शक्ति", summaryZh: "既可指神祇实现行动的力量，也可在性力派中指作为最高实在的女神；并不只是男性神祇的附属能量。", summaryEn: "Shakti is divine capacity to act and, in Shakta traditions, the Goddess as supreme reality—not merely an accessory to a male deity.", source: "Devī Māhātmya · Devī Bhāgavata Purāṇa" },
  { zh: "奉爱", en: "Bhakti", native: "भक्ति", summaryZh: "人与神之间以爱、信赖、记忆和服务构成的道路，在《薄伽梵歌》、往世书和地方诗歌中形成多种样态。", summaryEn: "A path of love, trust, remembrance and service between person and deity, developed diversely in the Gita, Puranas and vernacular poetry.", source: "Bhagavad Gītā 9–12 · Bhāgavata Purāṇa" },
  { zh: "祭祀与供养", en: "Yajna · Puja", native: "यज्ञ · पूजा", summaryZh: "吠陀火祭强调咒语、供物与神人交换；后世庙宇和家庭供养更突出神像、献花、灯火和亲密临在。", summaryEn: "Vedic fire sacrifice emphasizes mantra, offering and exchange; later temple and household worship foreground image, flowers, lamps and intimate presence.", source: "Vedic Saṃhitās and Brāhmaṇas · Āgama traditions" },
  { zh: "文本层次与版本", en: "Textual Layers & Variants", native: "श्रुति · स्मृति", summaryZh: "吠陀、奥义书、史诗、往世书、坦特罗与地方口述形成跨越数千年的网络；同一人物和事件出现差异是常态。", summaryEn: "Vedas, Upanishads, epics, Puranas, Tantras and oral traditions form a millennia-long network in which variant accounts are normal.", source: "Cross-textual reading principle" },
];

const indianData: MythDataset = {
  figures: indianDeities,
  edges: indianEdges,
  lenses: indianGraphLenses,
  stories: indianStories,
  concepts: indianConcepts,
  ui: {
    graphTitleZh: "印度神明与史诗关系", graphTitleEn: "Indian divine and epic relationships",
    graphHintZh: "切换吠陀、教派、两大史诗关系图", graphHintEn: "Move across Vedic, sectarian and epic networks",
    storiesIntroZh: "同一个故事常在不同文本中存在版本差异。现以背景、五段剧情脉络、余波与主要出处呈现，便于继续阅读与交叉核对。", storiesIntroEn: "A myth often has several textual versions. Each entry now presents context, a five-part arc, aftermath and primary trails for comparison.",
    indexIntroZh: "按职能与传统快速浏览神祇和史诗人物；选择人物可查看双语简介、直接关系与文本线索。", indexIntroEn: "Browse gods and epic figures by role and tradition, then open bilingual profiles, direct links and textual trails.",
    conceptsIntroZh: "从哲学术语、时间循环到礼仪实践，建立理解人物、神学传统与故事所需的共同语境。", conceptsIntroEn: "Shared context for figures, theology and narrative—from philosophical terms and cyclical time to ritual practice.",
    noteZh: "印度神话不存在一张适用于所有传统的唯一谱系图。关系会随时代、地域与毗湿奴派、湿婆派、性力派等传统而变化；本图是跨文本索引，并非宗教定论。", noteEn: "Indian mythology has no single genealogy shared by every tradition. Relationships vary across periods, regions and Vaishnava, Shaiva, Shakta and other traditions; this is a cross-textual index, not a doctrinal verdict.",
    filtersZh: ["吠陀与宇宙", "毗湿奴与化身", "湿婆与女神", "史诗与奉爱"], filtersEn: ["Vedic & cosmic", "Vishnu & avatars", "Shiva & Goddess", "Epic & devotion"],
  },
};

const contentPatch = applyContentPatch({ india: indianData, ...externalMythData });
const mythologyData: Record<MythKey, MythDataset> = contentPatch.data;
const patchMergeStats = contentPatch.stats;

const copy = {
  zh: {
    nav: ["神明", "典故", "文献"],
    search: "搜索神明或史诗人物…",
    module: "神话体系",
    sections: ["关系图", "引经据典", "人物索引", "宇宙观与概念"],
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
    conceptsTitle: "宇宙观与核心概念",
    conceptsIntro: "从哲学术语、时间循环到礼仪实践，建立理解人物与故事所需的共同语境。",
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
    sections: ["Relationship map", "Stories & sources", "Deity index", "Cosmology & concepts"],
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
    conceptsTitle: "Cosmology and core concepts",
    conceptsIntro: "Shared context for reading figures and narratives—from philosophical terms and cyclical time to ritual practice.",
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
  const [selectedConcept, setSelectedConcept] = useState(0);
  const [lens, setLens] = useState<GraphLensKey>("cosmic");
  const [filter, setFilter] = useState("all");
  const [layerFilter, setLayerFilter] = useState("all");
  const [storyFilter, setStoryFilter] = useState("all");
  const [query, setQuery] = useState("");
  const t = copy[lang];
  const data = mythologyData[myth];
  const activeLensKey = data.lenses[lens] ? lens : Object.keys(data.lenses)[0];

  const visibleKeys = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Object.keys(data.figures) as DeityKey[]).filter((key) => {
      const deity = data.figures[key];
      const matchesFilter = filter === "all" || deity.group === filter;
      const matchesLayer = layerFilter === "all" || deity.traditionLayer === layerFilter;
      const matchesQuery =
        !q ||
        [deity.zh, deity.en, deity.native, deity.roleZh, deity.roleEn, deity.category, deity.traditionLayer, ...(deity.aliases ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesFilter && matchesLayer && matchesQuery;
    });
  }, [data, filter, layerFilter, query]);

  const availableLayers = useMemo(() => Array.from(new Set(
    Object.values(data.figures).map((figure) => figure.traditionLayer).filter((value): value is string => Boolean(value)),
  )), [data]);
  const storyCategories = useMemo(() => Array.from(new Map(
    data.stories
      .filter((story) => story.categoryKey)
      .map((story) => [story.categoryKey, { key: story.categoryKey!, zh: story.categoryZh!, en: story.categoryEn! }]),
  ).values()), [data]);
  const visibleStories = storyFilter === "all"
    ? data.stories
    : data.stories.filter((story) => story.categoryKey === storyFilter);

  const directEdges = data.edges.filter((edge) => edge.from === selected || edge.to === selected);
  const activeDeity = data.figures[selected] ?? data.figures[Object.keys(data.figures)[0]];
  const supplementalRelations = activeDeity.supplementalRelations ?? [];
  const activeStory = visibleStories.find((story) => story.number === selectedStory) ?? visibleStories[0] ?? data.stories[0];
  const sectionKeys: SectionKey[] = ["relations", "stories", "index", "concepts"];
  const graphKeys = data.lenses[activeLensKey].keys;
  const graphVisibleKeys = graphKeys.filter((key) => {
    const q = query.trim().toLowerCase();
    const deity = data.figures[key];
    return !q || [deity.zh, deity.en, deity.native, deity.roleZh, deity.roleEn, deity.category, deity.traditionLayer, ...(deity.aliases ?? [])].join(" ").toLowerCase().includes(q);
  });

  function graphPosition(key: DeityKey) {
    const index = Math.max(0, graphKeys.indexOf(key));
    return { x: 12 + (index % 4) * 25.3, y: 18 + Math.floor(index / 4) * 32 };
  }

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
    <main data-content-patch="V2.2" data-patch-audit={JSON.stringify(patchMergeStats)}>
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
              onClick={() => {
                const nextData = mythologyData[item.key];
                const nextLens = Object.keys(nextData.lenses)[0];
                setMyth(item.key);
                setSection("relations");
                setLens(nextLens);
                setSelected(nextData.lenses[nextLens].keys[0]);
                setSelectedStory(nextData.stories[0].number);
                setSelectedConcept(0);
                setFilter("all");
                setLayerFilter("all");
                setStoryFilter("all");
                setQuery("");
              }}
              role="tab"
              aria-selected={myth === item.key}
            >
              <span>{lang === "zh" ? item.zh : item.en}</span>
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

      <>
          {section === "relations" && <section className="atlas-section content-panel" id="deities">
            <div className="section-heading">
              <div>
                <span>01</span>
                <h2>{lang === "zh" ? data.ui.graphTitleZh : data.ui.graphTitleEn}</h2>
              </div>
              <p>{lang === "zh" ? data.ui.graphHintZh : data.ui.graphHintEn}</p>
            </div>

            <div className="filter-row lens-row" aria-label={lang === "zh" ? "关系图主题" : "Relationship lenses"}>
              {(Object.keys(data.lenses) as GraphLensKey[]).map((key) => (
                <button
                  key={key}
                  className={activeLensKey === key ? "active" : ""}
                  onClick={() => {
                    setLens(key);
                    if (!data.lenses[key].keys.includes(selected)) setSelected(data.lenses[key].keys[0]);
                  }}
                >
                  {lang === "zh" ? data.lenses[key].zh : data.lenses[key].en}
                </button>
              ))}
            </div>

            <div className="atlas-grid">
              <div className="network-card">
                <div className="network-grid" aria-hidden="true" />
                <svg className="connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {data.edges.filter((edge) => graphKeys.includes(edge.from) && graphKeys.includes(edge.to)).map((edge) => {
                    const from = graphPosition(edge.from);
                    const to = graphPosition(edge.to);
                    const active = edge.from === selected || edge.to === selected;
                    const visible = graphVisibleKeys.includes(edge.from) && graphVisibleKeys.includes(edge.to);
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
                {graphKeys.map((key) => {
                  const deity = data.figures[key];
                  const position = graphPosition(key);
                  const isVisible = graphVisibleKeys.includes(key);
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
                      style={{ left: `${position.x}%`, top: `${position.y}%` }}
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
                {(activeDeity.category || activeDeity.traditionLayer) && <div className="record-meta">
                  {activeDeity.category && <span>{activeDeity.category}</span>}
                  {activeDeity.traditionLayer && <span>{activeDeity.traditionLayer}</span>}
                  {activeDeity.contentId && <span>{activeDeity.contentId}</span>}
                </div>}
                <p className="deity-summary">{lang === "zh" ? activeDeity.summaryZh : activeDeity.summaryEn}</p>
                {(activeDeity.detailZh || activeDeity.detailEn) && <details className="deity-expanded">
                  <summary>{lang === "zh" ? "展开详细介绍" : "Expanded profile"}</summary>
                  <p>{lang === "zh" ? activeDeity.detailZh : activeDeity.detailEn}</p>
                </details>}
                {activeDeity.variantNotes && <div className="variant-note"><span>{lang === "zh" ? "异说提示" : "Variant note"}</span><p>{activeDeity.variantNotes}</p></div>}
                <div className="relation-list">
                  <p>{t.related}</p>
                  {directEdges.map((edge) => {
                    const otherKey = edge.from === selected ? edge.to : edge.from;
                    const other = data.figures[otherKey];
                    return (
                      <button key={`${edge.from}-${edge.to}`} onClick={() => setSelected(otherKey)}>
                        <span>{lang === "zh" ? other.zh : other.en}</span>
                        <small>{lang === "zh" ? edge.zh : edge.en}</small>
                        <b>↗</b>
                      </button>
                    );
                  })}
                  {supplementalRelations.map((relation, index) => (
                    <div className="supplemental-relation" key={`${relation.sourceId}-${relation.targetZh}-${index}`}>
                      <span>{lang === "zh" ? relation.targetZh : relation.targetEn ?? relation.targetZh}</span>
                      <small>{lang === "zh" ? relation.relationType : relation.tradition === "跨希腊—罗马" ? "syncretized / comparable, not identical" : relation.relationType}</small>
                      <b>·</b>
                    </div>
                  ))}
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
              <p>{lang === "zh" ? data.ui.storiesIntroZh : data.ui.storiesIntroEn}</p>
            </div>
            <div className="filter-row story-category-filters" aria-label={lang === "zh" ? "故事主题分类" : "Story categories"}>
              <button className={storyFilter === "all" ? "active" : ""} onClick={() => setStoryFilter("all")}>{t.all}</button>
              {storyCategories.map((category) => (
                <button
                  key={category.key}
                  className={storyFilter === category.key ? "active" : ""}
                  onClick={() => {
                    setStoryFilter(category.key);
                    const first = data.stories.find((story) => story.categoryKey === category.key);
                    if (first) setSelectedStory(first.number);
                  }}
                >{lang === "zh" ? category.zh : category.en}</button>
              ))}
            </div>
            <div className="story-browser">
              <div className="story-selector" role="tablist" aria-label={t.stories}>
              {visibleStories.map((story) => (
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
                  <em>{lang === "zh" ? story.categoryZh : story.categoryEn}</em>
                  <b>→</b>
                </button>
              ))}
              </div>

              <article className="story-detail" aria-live="polite">
                <header>
                  <div>
                    <p className="story-kicker">EPISODE {activeStory.number} · TEXTUAL TRAIL</p>
                    {activeStory.categoryKey && <span className="story-category-chip">{lang === "zh" ? activeStory.categoryZh : activeStory.categoryEn}</span>}
                    <h3>{activeStory.titleZh}</h3>
                    <p className="story-alt">{activeStory.titleEn}</p>
                  </div>
                  <div className="story-tags">{activeStory.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </header>

                <div className="bilingual-lead">
                  <div><span>中文概述</span><p>{activeStory.leadZh}</p></div>
                  <div lang="en"><span>English overview</span><p>{activeStory.leadEn}</p></div>
                </div>

                {(activeStory.detailZh || activeStory.detailEn || activeStory.participants?.length) && <div className="story-context-grid">
                  <div>
                    <span>{lang === "zh" ? "主题分类" : "Category"}</span>
                    <strong>{lang === "zh" ? activeStory.categoryZh : activeStory.categoryEn}</strong>
                  </div>
                  <div>
                    <span>{lang === "zh" ? "主要人物" : "Participants"}</span>
                    <p>{activeStory.participants?.join(" · ") || activeStory.tags.join(" · ")}</p>
                  </div>
                  <div className="wide">
                    <span>{lang === "zh" ? "详细导读" : "Expanded reading"}</span>
                    <p>{lang === "zh" ? activeStory.detailZh : activeStory.detailEn}</p>
                  </div>
                </div>}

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
                  {activeStory.href && <a href={activeStory.href} target="_blank" rel="noreferrer">{t.read} <b>↗</b></a>}
                </div>
                {activeStory.editorialNote && <div className="editorial-note"><span>{lang === "zh" ? "编者提示" : "Editorial note"}</span><p>{activeStory.editorialNote}</p></div>}
              </article>
            </div>
          </section>}

          {section === "stories" && <section className="source-note" id="sources">
            <div className="note-mark">※</div>
            <div>
              <p className="eyebrow">CONTEXT BEFORE CERTAINTY</p>
              <h2>{t.noteTitle}</h2>
            </div>
            <p>{lang === "zh" ? data.ui.noteZh : data.ui.noteEn}</p>
            {data.sourceRegistry && <details className="source-registry">
              <summary>{lang === "zh" ? "查看原典目录" : "View source registry"}</summary>
              <ul>{data.sourceRegistry.map((source) => <li key={source}>{source}</li>)}</ul>
            </details>}
          </section>}

          {section === "index" && <section className="index-section content-panel" id="index">
            <div className="stories-intro index-intro">
              <div className="section-heading vertical">
                <div><span>03</span><h2>{t.indexTitle}</h2></div>
              </div>
              <p>{lang === "zh" ? data.ui.indexIntroZh : data.ui.indexIntroEn}</p>
            </div>

            <div className="filter-row index-filters" aria-label="Index filters">
              {[
                ["all", t.all],
                ["creation", lang === "zh" ? data.ui.filtersZh[0] : data.ui.filtersEn[0]],
                ["preservation", lang === "zh" ? data.ui.filtersZh[1] : data.ui.filtersEn[1]],
                ["transformation", lang === "zh" ? data.ui.filtersZh[2] : data.ui.filtersEn[2]],
                ["devotion", lang === "zh" ? data.ui.filtersZh[3] : data.ui.filtersEn[3]],
              ].map(([key, label]) => (
                <button key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{label}</button>
              ))}
              <label className="layer-select">
                <span>{lang === "zh" ? "传统层级" : "Tradition layer"}</span>
                <select value={layerFilter} onChange={(event) => setLayerFilter(event.target.value)}>
                  <option value="all">{lang === "zh" ? "全部层级" : "All layers"}</option>
                  {availableLayers.map((layer) => <option value={layer} key={layer}>{layer}</option>)}
                </select>
              </label>
              <span className="result-count">{visibleKeys.length} {t.indexResults}</span>
            </div>

            <div className="index-layout">
              <div className="deity-index-grid">
                {visibleKeys.map((key) => {
                  const deity = data.figures[key];
                  return (
                    <button id={`person-${key}`} key={key} className={selected === key ? "active" : ""} onClick={() => selectIndexPerson(key)}>
                      <span className="index-native">{deity.native}</span>
                      <div><strong>{deity.zh}</strong><small>{deity.en}</small></div>
                      <p>{lang === "zh" ? deity.roleZh : deity.roleEn}</p>
                      {(deity.category || deity.traditionLayer) && <span className="index-taxonomy">{[deity.category, deity.traditionLayer].filter(Boolean).join(" · ")}</span>}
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
                {(activeDeity.category || activeDeity.traditionLayer) && <div className="record-meta profile-meta">
                  {activeDeity.category && <span>{activeDeity.category}</span>}
                  {activeDeity.traditionLayer && <span>{activeDeity.traditionLayer}</span>}
                  {activeDeity.contentId && <span>{activeDeity.contentId}</span>}
                </div>}
                <div className="profile-bilingual">
                  <div><span>中文</span><p>{activeDeity.summaryZh}</p>{activeDeity.detailZh && <p className="profile-expanded">{activeDeity.detailZh}</p>}</div>
                  <div lang="en"><span>English</span><p>{activeDeity.summaryEn}</p>{activeDeity.detailEn && <p className="profile-expanded">{activeDeity.detailEn}</p>}</div>
                </div>
                {activeDeity.variantNotes && <div className="variant-note"><span>{lang === "zh" ? "异说提示" : "Variant note"}</span><p>{activeDeity.variantNotes}</p></div>}
                <div className="profile-source"><span>{t.sourceLabel}</span><p>{activeDeity.source}</p></div>
                <div className="relation-list profile-relations">
                  <p>{t.related}</p>
                  {directEdges.map((edge) => {
                    const otherKey = edge.from === selected ? edge.to : edge.from;
                    const other = data.figures[otherKey];
                    return (
                      <button key={`${edge.from}-${edge.to}`} onClick={() => selectIndexPerson(otherKey, true)}>
                        <span>{other.zh} · {other.en}</span>
                        <small>{edge.zh} · {edge.en}</small>
                        <b>↗</b>
                      </button>
                    );
                  })}
                  {supplementalRelations.map((relation, index) => (
                    <div className="supplemental-relation" key={`${relation.sourceId}-${relation.targetZh}-${index}`}>
                      <span>{relation.targetZh}{relation.targetEn ? ` · ${relation.targetEn}` : ""}</span>
                      <small>{relation.relationType}</small>
                      <b>·</b>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </section>}

          {section === "concepts" && <section className="concepts-section content-panel" id="concepts">
            <div className="stories-intro concepts-intro">
              <div className="section-heading vertical">
                <div><span>04</span><h2>{t.conceptsTitle}</h2></div>
              </div>
              <p>{lang === "zh" ? data.ui.conceptsIntroZh : data.ui.conceptsIntroEn}</p>
            </div>
            <div className="concepts-layout">
              <div className="concept-list" role="tablist" aria-label={t.conceptsTitle}>
                {data.concepts.map((concept, index) => (
                  <button key={concept.en} role="tab" aria-selected={selectedConcept === index} className={selectedConcept === index ? "active" : ""} onClick={() => setSelectedConcept(index)}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div><strong>{concept.zh}</strong><small>{concept.en}</small></div>
                    <b>→</b>
                  </button>
                ))}
              </div>
              <article key={selectedConcept} className="concept-detail profile-reveal" aria-live="polite">
                <p className="panel-label">{lang === "zh" ? "核心概念" : "Core concept"}</p>
                <span className="concept-native">{data.concepts[selectedConcept].native}</span>
                <h3>{lang === "zh" ? data.concepts[selectedConcept].zh : data.concepts[selectedConcept].en}</h3>
                <p className="concept-alt">{lang === "zh" ? data.concepts[selectedConcept].en : data.concepts[selectedConcept].zh}</p>
                <div className="profile-bilingual">
                  <div><span>中文</span><p>{data.concepts[selectedConcept].summaryZh}</p></div>
                  <div lang="en"><span>English</span><p>{data.concepts[selectedConcept].summaryEn}</p></div>
                </div>
                <div className="profile-source"><span>{t.sourceLabel}</span><p>{data.concepts[selectedConcept].source}</p></div>
                {data.concepts[selectedConcept].editorialNote && <div className="editorial-note"><span>{lang === "zh" ? "编者提示" : "Editorial note"}</span><p>{data.concepts[selectedConcept].editorialNote}</p></div>}
              </article>
            </div>
          </section>}
      </>

      <footer>
        <div className="brand compact"><span className="brand-mark">M</span><strong>MYTHOS ATLAS</strong></div>
        <p>{t.footer}</p>
        <a href="#top">↑ {lang === "zh" ? "返回顶部" : "Back to top"}</a>
      </footer>
    </main>
  );
}
