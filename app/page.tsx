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
  | "krishna";

const myths: { key: MythKey; zh: string; en: string; native: string; ready: boolean }[] = [
  { key: "india", zh: "印度神话", en: "Indian", native: "भारत", ready: true },
  { key: "greece", zh: "希腊神话", en: "Greek", native: "Ελλάδα", ready: false },
  { key: "rome", zh: "罗马神话", en: "Roman", native: "Roma", ready: false },
  { key: "norse", zh: "北欧神话", en: "Norse", native: "Norrœnn", ready: false },
];

const deities: Record<
  DeityKey,
  {
    zh: string;
    en: string;
    native: string;
    roleZh: string;
    roleEn: string;
    summaryZh: string;
    summaryEn: string;
    group: "creation" | "preservation" | "transformation" | "devotion";
    x: number;
    y: number;
  }
> = {
  brahma: {
    zh: "梵天",
    en: "Brahma",
    native: "ब्रह्मा",
    roleZh: "创造",
    roleEn: "Creation",
    summaryZh: "在许多往世书传统中与宇宙创造相关。部分叙事称其自毗湿奴脐中莲花诞生。",
    summaryEn: "Associated with cosmic creation in many Puranic traditions; some accounts describe him as lotus-born from Vishnu.",
    group: "creation",
    x: 19,
    y: 27,
  },
  saraswati: {
    zh: "辩才天女",
    en: "Saraswati",
    native: "सरस्वती",
    roleZh: "知识与言语",
    roleEn: "Knowledge & speech",
    summaryZh: "与知识、音乐、语言与学习相连的女神；常被视作梵天的配偶。",
    summaryEn: "Goddess of knowledge, music, language and learning; often described as Brahma's consort.",
    group: "creation",
    x: 10,
    y: 69,
  },
  vishnu: {
    zh: "毗湿奴",
    en: "Vishnu",
    native: "विष्णु",
    roleZh: "维系",
    roleEn: "Preservation",
    summaryZh: "维系宇宙秩序的核心神祇，以多种化身进入世界；黑天是其重要化身之一。",
    summaryEn: "A central preserver of cosmic order who enters the world through avatars, including Krishna.",
    group: "preservation",
    x: 48,
    y: 36,
  },
  lakshmi: {
    zh: "吉祥天女",
    en: "Lakshmi",
    native: "लक्ष्मी",
    roleZh: "吉祥与丰饶",
    roleEn: "Fortune & abundance",
    summaryZh: "象征吉祥、繁荣与王权的女神；在搅拌乳海的叙事中从海中升起，并与毗湿奴结合。",
    summaryEn: "Goddess of fortune, prosperity and sovereignty; she rises from the ocean in the churning myth and joins Vishnu.",
    group: "preservation",
    x: 39,
    y: 77,
  },
  shiva: {
    zh: "湿婆",
    en: "Shiva",
    native: "शिव",
    roleZh: "转化与毁灭",
    roleEn: "Transformation",
    summaryZh: "兼具苦行者、舞王与家主面貌；毁灭在此也意味着周期性的更新与再生。",
    summaryEn: "Ascetic, cosmic dancer and householder; destruction here also makes cyclical renewal possible.",
    group: "transformation",
    x: 78,
    y: 25,
  },
  parvati: {
    zh: "帕尔瓦蒂",
    en: "Parvati",
    native: "पार्वती",
    roleZh: "爱与神力",
    roleEn: "Love & divine power",
    summaryZh: "湿婆的配偶、象头神之母，也是女神力量 Shakti 的温和显现之一。",
    summaryEn: "Shiva's consort and Ganesha's mother, and a benevolent manifestation of the Goddess's power, Shakti.",
    group: "transformation",
    x: 89,
    y: 58,
  },
  ganesha: {
    zh: "象头神",
    en: "Ganesha",
    native: "गणेश",
    roleZh: "开端与智慧",
    roleEn: "Beginnings & wisdom",
    summaryZh: "湿婆与帕尔瓦蒂之子；常在新事业、学习或旅程开始时受到礼敬。",
    summaryEn: "Son of Shiva and Parvati, honored at the beginning of undertakings, study and journeys.",
    group: "devotion",
    x: 73,
    y: 79,
  },
  krishna: {
    zh: "黑天",
    en: "Krishna",
    native: "कृष्ण",
    roleZh: "化身与奉爱",
    roleEn: "Avatar & devotion",
    summaryZh: "毗湿奴的重要化身之一；在《薄伽梵歌》中向阿周那显现宇宙形相并阐述行动与奉爱。",
    summaryEn: "A major avatar of Vishnu who reveals the cosmic form to Arjuna and teaches action and devotion in the Bhagavad Gita.",
    group: "devotion",
    x: 50,
    y: 8,
  },
};

const edges: { from: DeityKey; to: DeityKey; zh: string; en: string; kind: string }[] = [
  { from: "brahma", to: "saraswati", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "vishnu", to: "lakshmi", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "shiva", to: "parvati", zh: "配偶", en: "Consorts", kind: "family" },
  { from: "shiva", to: "ganesha", zh: "父子", en: "Parent · child", kind: "family" },
  { from: "parvati", to: "ganesha", zh: "母子", en: "Parent · child", kind: "family" },
  { from: "vishnu", to: "krishna", zh: "化身", en: "Avatar", kind: "avatar" },
  { from: "vishnu", to: "brahma", zh: "莲生叙事", en: "Lotus-birth account", kind: "origin" },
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
];

const copy = {
  zh: {
    nav: ["神明", "典故", "文献"],
    search: "搜索神明、故事或典籍…",
    module: "神话体系",
    sections: ["关系图", "引经据典", "人物索引"],
    india: "印度神话",
    intro: "从吠陀、史诗到往世书，以关系、角色与文本出处梳理多层传统。",
    countGods: "核心神祇",
    countStories: "经典叙事",
    countSources: "原典线索",
    graphTitle: "神明关系",
    graphHint: "选择节点查看简介与关联",
    all: "全部",
    create: "创造与知识",
    preserve: "维系与丰饶",
    transform: "转化与神力",
    devotion: "化身与奉爱",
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
    search: "Search deities, stories or texts…",
    module: "Mythologies",
    sections: ["Relationship map", "Stories & sources", "Deity index"],
    india: "Indian Mythology",
    intro: "A layered guide from the Vedas and epics to the Puranas—organized through relationships, roles and textual sources.",
    countGods: "core deities",
    countStories: "key narratives",
    countSources: "source trails",
    graphTitle: "Divine relationships",
    graphHint: "Select a node to view context and links",
    all: "All",
    create: "Creation & knowledge",
    preserve: "Order & abundance",
    transform: "Transformation & power",
    devotion: "Avatars & devotion",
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

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Mythos Atlas home">
          <span className="brand-mark">M</span>
          <span>
            <strong>MYTHOS ATLAS</strong>
            <small>神话图谱</small>
          </span>
        </a>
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
          <section className="intro-section">
            <div>
              <p className="eyebrow">भारत · INDIA</p>
              <h1>{t.india}</h1>
              <p className="intro-copy">{t.intro}</p>
            </div>
            <div className="intro-tools">
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.search}
                  aria-label={t.search}
                />
                <kbd>⌘ K</kbd>
              </label>
              <div className="stats" aria-label="Collection overview">
                <div><strong>08</strong><span>{t.countGods}</span></div>
                <div><strong>03</strong><span>{t.countStories}</span></div>
                <div><strong>06</strong><span>{t.countSources}</span></div>
              </div>
            </div>
          </section>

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
                  {edges.map((edge) => {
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
                {(Object.keys(deities) as DeityKey[]).map((key) => {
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
                  <p>{selected === "krishna" ? "Bhagavad Gītā · Ch. 11" : "Purāṇic traditions · cross-text index"}</p>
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
                    <button key={key} className={selected === key ? "active" : ""} onClick={() => setSelected(key)}>
                      <span className="index-native">{deity.native}</span>
                      <div><strong>{deity.zh}</strong><small>{deity.en}</small></div>
                      <p>{lang === "zh" ? deity.roleZh : deity.roleEn}</p>
                      <b>↗</b>
                    </button>
                  );
                })}
              </div>

              <aside className="index-profile" aria-live="polite">
                <p className="panel-label">{t.selected}</p>
                <div className="profile-heading">
                  <span>{activeDeity.native}</span>
                  <h3>{activeDeity.zh}<small>{activeDeity.en}</small></h3>
                </div>
                <div className="profile-bilingual">
                  <div><span>中文</span><p>{activeDeity.summaryZh}</p></div>
                  <div lang="en"><span>English</span><p>{activeDeity.summaryEn}</p></div>
                </div>
                <div className="relation-list profile-relations">
                  <p>{t.related}</p>
                  {directEdges.map((edge) => {
                    const otherKey = edge.from === selected ? edge.to : edge.from;
                    const other = deities[otherKey];
                    return (
                      <button key={`${edge.from}-${edge.to}`} onClick={() => setSelected(otherKey)}>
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
