"use client";

import { useMemo, useState } from "react";

type Lang = "zh" | "en";
type MythKey = "india" | "greece" | "rome" | "norse";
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
    textZh: "天神与阿修罗以蛇王婆苏吉为绳、曼陀罗山为杵，合力搅拌乳海以取得不死甘露。故事同时解释了吉祥天女等珍宝的出现。",
    textEn: "Devas and asuras use Vasuki as a rope and Mount Mandara as a churning rod to seek amrita. The episode also explains the emergence of Lakshmi and other treasures.",
    source: "Viṣṇu Purāṇa · Book I, Chapter IX",
    href: "https://sacred-texts.com/hin/vp/vp044.htm",
    tags: ["Vishnu", "Lakshmi", "Amrita"],
  },
  {
    number: "02",
    titleZh: "宇宙形相",
    titleEn: "The Vision of the Cosmic Form",
    textZh: "在俱卢之野的战场上，黑天赐予阿周那神圣之眼，使他在一个形相中看见无数神祇、世界与时间的吞噬力量。",
    textEn: "On the field of Kurukshetra, Krishna grants Arjuna divine sight: countless gods, worlds and the consuming force of time appear within one form.",
    source: "Bhagavad Gītā · Chapter 11",
    href: "https://sacred-texts.com/hin/gita/agsgita.htm#11",
    tags: ["Krishna", "Arjuna", "Viśvarūpa"],
  },
  {
    number: "03",
    titleZh: "女神战胜水牛魔",
    titleEn: "The Goddess Defeats Mahishasura",
    textZh: "众神的光辉汇聚为杜尔迦。她承接诸神的武器，与夺取天界的水牛魔交战，成为女神作为最高力量的重要叙事。",
    textEn: "The radiance of the gods coalesces as Durga. Armed by them, she battles the buffalo demon who seized heaven—an essential vision of the Goddess as supreme power.",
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
  const [selected, setSelected] = useState<DeityKey>("vishnu");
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
          <a href="#deities">{t.nav[0]}</a>
          <a href="#stories">{t.nav[1]}</a>
          <a href="#sources">{t.nav[2]}</a>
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
              onClick={() => setMyth(item.key)}
              role="tab"
              aria-selected={myth === item.key}
            >
              <span>{lang === "zh" ? item.zh : item.en}</span>
              {!item.ready && <small>{lang === "zh" ? "筹备中" : "Soon"}</small>}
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
            <span>01 · {lang === "zh" ? "神明与谱系" : "Deities & genealogies"}</span>
            <span>02 · {lang === "zh" ? "故事与母题" : "Stories & motifs"}</span>
            <span>03 · {lang === "zh" ? "文献与版本" : "Texts & variants"}</span>
          </div>
          <button onClick={() => setMyth("india")}>{t.back} <span>→</span></button>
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

          <section className="atlas-section" id="deities">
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
          </section>

          <section className="stories-section" id="stories">
            <div className="stories-intro">
              <div className="section-heading vertical">
                <div><span>02</span><h2>{t.stories}</h2></div>
              </div>
              <p>{t.storiesIntro}</p>
            </div>
            <div className="story-list">
              {stories.map((story) => (
                <article className="story-card" key={story.number}>
                  <div className="story-number">{story.number}</div>
                  <div className="story-body">
                    <p className="story-kicker">EPISODE · पुराण</p>
                    <h3>{lang === "zh" ? story.titleZh : story.titleEn}</h3>
                    <p className="story-alt">{lang === "zh" ? story.titleEn : story.titleZh}</p>
                    <p className="story-copy">{lang === "zh" ? story.textZh : story.textEn}</p>
                    <div className="story-tags">{story.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  </div>
                  <div className="story-source">
                    <span>{t.sourceLabel}</span>
                    <p>{story.source}</p>
                    <a href={story.href} target="_blank" rel="noreferrer">{t.read} <b>↗</b></a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="source-note" id="sources">
            <div className="note-mark">※</div>
            <div>
              <p className="eyebrow">CONTEXT BEFORE CERTAINTY</p>
              <h2>{t.noteTitle}</h2>
            </div>
            <p>{t.note}</p>
          </section>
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
