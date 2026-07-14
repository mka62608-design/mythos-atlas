import patchJson from "./content-patch-v2.2.json";
import type {
  FigureGroup,
  MythDataset,
  RawRelation,
  RelationEdge,
  StoryCategoryKey,
  StoryRecord,
  StoryStep,
  SupplementalRelation,
} from "./myth-data";

export type MythKey = "india" | "greece" | "rome" | "norse";

type PatchEntity = {
  id: string;
  tradition: string;
  action: "ADD" | "ENRICH";
  name_cn: string;
  name_en: string;
  original_name: string;
  category: string;
  tradition_layer: string;
  summary_cn: string;
  summary_en: string;
  relations: string[];
  primary_sources: string[];
  variant_notes: string;
};

type PatchRelation = {
  source_id: string;
  source_name_cn: string;
  relation_type: string;
  target_name_cn: string;
  tradition: string;
};

type PatchStory = {
  id: string;
  tradition: string;
  title_cn: string;
  title_en: string;
  summary_cn: string;
  summary_en: string;
  participants: string[];
  primary_sources: string[];
  editorial_notes: string;
};

type PatchConcept = {
  id: string;
  tradition: string;
  name_cn: string;
  name_en: string;
  definition_cn: string;
  definition_en: string;
  editorial_notes: string;
  primary_sources: string[];
};

type ContentPatch = {
  entities: PatchEntity[];
  relations: PatchRelation[];
  stories: PatchStory[];
  concepts: PatchConcept[];
  source_registry: Record<string, string[]>;
};

export type PatchMergeStats = {
  entitiesAdded: number;
  entitiesEnriched: number;
  addMatchedExisting: number;
  enrichSkipped: string[];
  relationsRetained: number;
  relationsResolved: number;
  storiesAdded: number;
  storiesEnriched: number;
  conceptsAdded: number;
  conceptsEnriched: number;
};

const patch = patchJson as ContentPatch;
const traditionKeys: Record<string, MythKey> = {
  印度: "india",
  希腊: "greece",
  罗马: "rome",
  北欧: "norse",
};

const layerEnglish: Record<string, string> = {
  "吠陀": "Vedic",
  "吠陀—后吠陀": "Vedic to post-Vedic",
  "梵书—奥义书": "Brahmana–Upanishadic",
  "梵书—史诗—往世书": "Brahmana–Epic–Puranic",
  "吠陀—史诗—往世书": "Vedic–Epic–Puranic",
  "史诗—往世书": "Epic–Puranic",
  "《摩诃婆罗多》": "Mahabharata",
  "《摩诃婆罗多》—往世书": "Mahabharata–Puranic",
  "往世书": "Puranic",
  "赫西俄德传统": "Hesiodic",
  "赫西俄德—古典时期": "Hesiodic–Classical",
  "古风—古典时期": "Archaic–Classical",
  "古典时期": "Classical",
  "英雄时代—古典时期": "Heroic–Classical",
  "特洛伊战争传统": "Trojan War tradition",
  "罗马本土宗教": "Indigenous Roman religion",
  "罗马宗教": "Roman religion",
  "罗马国家宗教": "Roman state religion",
  "家庭与公共祭祀": "Household and public cult",
  "家庭与国家祭祀": "Household and state cult",
  "葬仪与祖先祭祀": "Funerary and ancestral cult",
  "罗马建城传统": "Roman foundation tradition",
  "拉丁建国传统": "Latin foundation tradition",
  "特洛伊—罗马建国传统": "Trojan–Roman foundation tradition",
  "罗马王政传统": "Roman regal tradition",
  "共和国起源传统": "Republican foundation tradition",
  "埃达传统": "Eddic tradition",
  "埃达宇宙论": "Eddic cosmology",
  "斯诺里传统": "Snorri's tradition",
  "神族战争后传统": "Post divine-war tradition",
};

const groupEnglish: Record<FigureGroup, string> = {
  creation: "primordial, genealogical, or cosmological figure",
  preservation: "divine order, protection, or cult figure",
  transformation: "liminal, underworld, giant, or conflict figure",
  devotion: "heroic, royal, prophetic, or devotional figure",
};

const storyCategories: Record<StoryCategoryKey, { zh: string; en: string }> = {
  origins: { zh: "起源与宇宙", en: "Origins & cosmos" },
  divine: { zh: "神祇与王权", en: "Gods & sovereignty" },
  heroic: { zh: "英雄与远征", en: "Heroes & quests" },
  underworld: { zh: "死亡、命运与再生", en: "Death, fate & renewal" },
  ritual: { zh: "仪式、城邦与社会", en: "Ritual, city & society" },
};

const relationEnglish: Record<string, string> = {
  父亲: "father of", 母亲: "mother of", 父子: "father and son", 母子: "mother and son",
  父女: "father and daughter", 母女: "mother and daughter", 配偶: "consort of", 兄弟: "brother of",
  姐妹: "sister of", 兄妹: "siblings", 孪生: "twins", 祖先: "ancestor of", 后裔: "descendant of",
  创造: "creates", 诞生: "birth of", 化身: "avatar of", 对手: "opponent of", 敌对: "opposed to",
  杀死: "kills", 被杀: "killed by", 守护: "protects", 帮助: "aids", 导师: "mentor of",
  主人: "master of", 坐骑: "mount of", 关联: "associated with", 对照: "contrasted with",
  同族: "same lineage", 成员: "member of", 统治: "rules", 预言: "prophesies",
};

const groupFor = (entity: PatchEntity): FigureGroup => {
  const text = `${entity.category} ${entity.tradition_layer}`;
  if (/原初|创世|宇宙|祖先|神母|生主|吠陀|泰坦|诺恩|命运/.test(text)) return "creation";
  if (/怪物|巨人|冥界|亡者|复仇|火巨人|边界|猛烈|阿修罗/.test(text)) return "transformation";
  if (/英雄|王|导师|先知|人物|贞女|虔信|叙事者/.test(text)) return "devotion";
  return "preservation";
};

const storyCategoryFor = (story: Pick<StoryRecord, "titleZh" | "titleEn" | "leadZh" | "leadEn" | "tags">): StoryCategoryKey => {
  const text = `${story.titleZh} ${story.titleEn} ${story.leadZh} ${story.leadEn} ${story.tags.join(" ")}`;
  if (/创世|起源|宇宙|洪水|原人|乳海|混沌|开辟|creation|cosmic|cosmos|flood|churning|primordial/i.test(text)) return "origins";
  if (/死亡|冥界|黄昏|末日|亡者|命运|再生|death|underworld|ragnarok|doom|fate|renewal|baldr/i.test(text)) return "underworld";
  if (/英雄|远征|归乡|特洛伊|奥德修斯|埃涅阿斯|罗慕路斯|西格鲁德|金羊毛|hero|quest|voyage|trojan|odysse|aeneas|romulus|sigurd/i.test(text)) return "heroic";
  if (/祭祀|仪式|建城|共和国|王政|城邦|维斯塔|家神|节日|sacrifice|ritual|city|republic|vesta|festival|cult/i.test(text)) return "ritual";
  return "divine";
};

const figureDetailFor = (entity: PatchEntity, group: FigureGroup) => {
  const relationCount = entity.relations.length;
  const layerEn = layerEnglish[entity.tradition_layer] ?? entity.tradition_layer;
  const relationTrail = entity.relations.slice(0, 5).join("；");
  const sourceTrail = sourceText(entity.primary_sources);
  return {
    zh: `身份定位上，${entity.name_cn}属于“${entity.category}”，应放在“${entity.tradition_layer}”这一传统层级中理解，而不是与其他时代的同名或近似形象直接合并。关系网记录了${relationCount}条明确联系${relationTrail ? `，核心包括：${relationTrail}` : ""}。人物条目以${sourceTrail || "补丁所列原典"}为主要文本线索，并保留不同文本、教派或地区传统之间的差异。`,
    en: `This expanded entry treats ${entity.name_en} as a ${groupEnglish[group]} situated in the ${layerEn} layer, rather than collapsing similarly named figures from different periods into one timeless form. The relationship record preserves ${relationCount} explicit links across kinship, conflict, cult, or narrative association. Its primary textual trail is ${sourceTrail || "the sources registered in the content patch"}, with textual and regional variation kept visible.`,
  };
};

const storyDetailFor = (story: PatchStory, outline: StoryStep[], category: { zh: string; en: string }) => {
  const zhTransitions = ["故事开端", "随后", "冲突推进时", "转折之后", "最终余波中"];
  const enTransitions = ["The story opens as", "It then moves to", "As the conflict develops", "After the turning point", "In the resulting aftermath"];
  const expandedZh = outline.map((step, index) => `${zhTransitions[index] ?? "继而"}，${step.zh.replace(/[。！？]+$/u, "")}。`).join("");
  const expandedEn = outline.map((step, index) => `${enTransitions[index] ?? "The sequence continues as"} ${step.en.replace(/[.!?]+$/u, "")}.`).join(" ");
  return {
    zh: `本条目归入“${category.zh}”，主要人物包括${story.participants.join("、") || "补丁所列叙事角色"}。${expandedZh}本概要只陈述补丁与原典线索能够支持的行动、冲突和结果，不把后世综合版本倒推为唯一早期形态。`,
    en: `This entry is classified under “${category.en}” and centers on ${story.participants.join(", ") || "the participants registered in the patch"}. ${expandedEn} This synopsis stays within the supplied textual trail and does not retroject a later composite version as the only early form.`,
  };
};

const normalize = (value: string) => value
  .normalize("NFKD")
  .toLowerCase()
  .replace(/[‐‑‒–—―·•・'’‘“”"`´]/g, "")
  .replace(/[\s_()（）\[\]{}：:，,。.!！?？／/\\-]/g, "");

const aliasesFor = (value: string) => Array.from(new Set([
  value,
  ...value.split(/[／/]/g),
  ...value.split(/[（(]/g).slice(0, 1),
].map((item) => normalize(item)).filter(Boolean)));

const cloneDataset = (dataset: MythDataset): MythDataset => ({
  ...dataset,
  figures: Object.fromEntries(Object.entries(dataset.figures).map(([key, figure]) => [key, {
    ...figure,
    aliases: [...(figure.aliases ?? [])],
    primarySources: [...(figure.primarySources ?? [])],
    supplementalRelations: [...(figure.supplementalRelations ?? [])],
  }])),
  edges: dataset.edges.map((edge) => ({ ...edge })),
  lenses: Object.fromEntries(Object.entries(dataset.lenses).map(([key, lens]) => [key, { ...lens, keys: [...lens.keys] }])),
  stories: dataset.stories.map((story) => ({
    ...story,
    tags: [...story.tags],
    outline: story.outline.map((step) => ({ ...step })),
    participants: [...(story.participants ?? [])],
    primarySources: [...(story.primarySources ?? [])],
  })),
  concepts: dataset.concepts.map((concept) => ({ ...concept, primarySources: [...(concept.primarySources ?? [])] })),
  rawRelations: [...(dataset.rawRelations ?? [])],
  sourceRegistry: [...(dataset.sourceRegistry ?? [])],
});

const unique = (items: string[]) => Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
const mergeText = (current: string, addition: string) => {
  if (!addition || normalize(current).includes(normalize(addition))) return current;
  return `${current.trim()} ${addition.trim()}`.trim();
};

const sourceText = (sources: string[]) => unique(sources).join(" · ");

const relationTypeEnglish = (value: string) => {
  if (/融合|类比/.test(value)) return "syncretized with; comparable, not identical";
  const exact = relationEnglish[value];
  if (exact) return exact;
  const fragment = Object.entries(relationEnglish).find(([key]) => value.includes(key));
  return fragment?.[1] ?? "associated with";
};

const sentences = (value: string, language: "zh" | "en") => {
  const parts = language === "zh"
    ? value.split(/(?<=[。！？])/u)
    : value.split(/(?<=[.!?])\s+/u);
  return parts.map((item) => item.trim()).filter(Boolean).slice(0, 5);
};

const chapterTitleZh = (sentence: string) => {
  const clean = sentence.replace(/[。！？]+$/u, "").trim();
  const clause = clean.split(/[，；：]/u)[0]?.trim() || clean;
  return clause.length > 20 ? clause.slice(0, 20) : clause;
};

const chapterTitleEn = (sentence: string) => {
  const clean = sentence.replace(/[.!?]+$/u, "").trim();
  const primaryClause = clean.split(/[;:—]/u)[0]?.trim() || clean;
  const commaClause = primaryClause.split(/,/u)[0]?.trim() || primaryClause;
  let clause = commaClause.split(/\s+/u).length >= 4 ? commaClause : primaryClause;
  if (clause.length > 48) {
    const marker = /\s+(?:and|but|while|whereas|rather than|which|who|because)\s+/giu;
    for (const match of clause.matchAll(marker)) {
      const prefix = clause.slice(0, match.index).trim();
      if (prefix.length >= 20 && prefix.split(/\s+/u).length >= 4) {
        clause = prefix;
        break;
      }
    }
  }
  clause = clause
    .replace(/^(?:and|but|while|whereas|rather than)\s+/iu, "")
    .replace(/[,;:—]+$/u, "")
    .trim();
  const words = clause.split(/\s+/u);
  return words.length > 12 ? words.slice(0, 12).join(" ") : clause;
};

const splitNarrativePart = (value: string, language: "zh" | "en") => {
  if (language === "zh") {
    const matches = Array.from(value.matchAll(/[，；：]/gu));
    const split = matches.find((match) => (match.index ?? 0) >= 12 && value.length - (match.index ?? 0) >= 12);
    if (!split?.index) return undefined;
    return [value.slice(0, split.index + 1).trim(), value.slice(split.index + 1).trim()] as const;
  }
  const marker = /\s+(?:and|but|while|whereas|rather than|which|who|because)\s+/giu;
  for (const match of value.matchAll(marker)) {
    const index = match.index ?? 0;
    if (index >= 24 && value.length - index >= 24) {
      return [value.slice(0, index).trim(), value.slice(index).trim()] as const;
    }
  }
  const semicolon = value.indexOf(";");
  if (semicolon >= 20 && value.length - semicolon >= 20) {
    return [value.slice(0, semicolon + 1).trim(), value.slice(semicolon + 1).trim()] as const;
  }
  const commas = Array.from(value.matchAll(/,/gu));
  const comma = commas.find((match) => (match.index ?? 0) >= 24 && value.length - (match.index ?? 0) >= 24);
  if (comma?.index) {
    return [value.slice(0, comma.index + 1).trim(), value.slice(comma.index + 1).trim()] as const;
  }
  return undefined;
};

const expandNarrativeParts = (parts: string[], target: number, language: "zh" | "en") => {
  const expanded = [...parts];
  while (expanded.length < target) {
    const candidateIndex = expanded
      .map((part, index) => ({ index, length: part.length }))
      .sort((a, b) => b.length - a.length)[0]?.index;
    if (candidateIndex === undefined) break;
    const candidate = expanded[candidateIndex];
    const split = splitNarrativePart(candidate, language);
    if (!split) break;
    expanded.splice(candidateIndex, 1, ...split);
  }
  return expanded;
};

const outlineFrom = (zh: string, en: string): StoryStep[] => {
  const initialZhParts = sentences(zh, "zh");
  const initialEnParts = sentences(en, "en");
  const length = Math.min(5, Math.max(initialZhParts.length, initialEnParts.length, 4));
  const zhParts = expandNarrativeParts(initialZhParts, length, "zh");
  const enParts = expandNarrativeParts(initialEnParts, length, "en");
  const draft = Array.from({ length }, (_, index) => ({
    labelZh: chapterTitleZh(zhParts[index] ?? zhParts.at(-1) ?? zh),
    labelEn: chapterTitleEn(enParts[index] ?? enParts.at(-1) ?? en),
    zh: zhParts[index] ?? zhParts.at(-1) ?? zh,
    en: enParts[index] ?? enParts.at(-1) ?? en,
  }));
  const phasesZh = ["缘起", "局势展开", "冲突转折", "结果显现", "故事余波"];
  const phasesEn = ["Opening cause", "Rising action", "Turning point", "Immediate outcome", "Story aftermath"];
  const seenZh = new Set<string>();
  const seenEn = new Set<string>();
  return draft.map((step, index) => {
    const labelZh = seenZh.has(step.labelZh) ? `${step.labelZh}·${phasesZh[index]}` : step.labelZh;
    const labelEn = seenEn.has(step.labelEn) || step.labelEn.split(/\s+/u).length < 3
      ? `${step.labelEn} — ${phasesEn[index]}`
      : step.labelEn;
    seenZh.add(labelZh);
    seenEn.add(labelEn);
    return { ...step, labelZh, labelEn };
  });
};

const addLookup = (lookup: Map<string, string>, value: string, key: string) => {
  aliasesFor(value).forEach((alias) => {
    if (!lookup.has(alias)) lookup.set(alias, key);
  });
};

const safeKey = (id: string) => `patch_${id.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;

export function applyContentPatch(base: Record<MythKey, MythDataset>): {
  data: Record<MythKey, MythDataset>;
  stats: PatchMergeStats;
} {
  const data = Object.fromEntries(Object.entries(base).map(([key, dataset]) => [key, cloneDataset(dataset)])) as Record<MythKey, MythDataset>;
  const stats: PatchMergeStats = {
    entitiesAdded: 0, entitiesEnriched: 0, addMatchedExisting: 0, enrichSkipped: [],
    relationsRetained: 0, relationsResolved: 0,
    storiesAdded: 0, storiesEnriched: 0, conceptsAdded: 0, conceptsEnriched: 0,
  };

  const keyById = new Map<string, { myth: MythKey; key: string }>();
  const lookups = Object.fromEntries((Object.keys(data) as MythKey[]).map((myth) => {
    const lookup = new Map<string, string>();
    Object.entries(data[myth].figures).forEach(([key, figure]) => {
      addLookup(lookup, figure.zh, key);
      addLookup(lookup, figure.en, key);
      figure.aliases?.forEach((alias) => addLookup(lookup, alias, key));
      if (figure.contentId) keyById.set(figure.contentId, { myth, key });
    });
    return [myth, lookup];
  })) as Record<MythKey, Map<string, string>>;

  const addedKeys = Object.fromEntries((Object.keys(data) as MythKey[]).map((key) => [key, [] as string[]])) as Record<MythKey, string[]>;

  patch.entities.forEach((entity) => {
    const myth = traditionKeys[entity.tradition];
    if (!myth) return;
    const lookup = lookups[myth];
    const existingById = keyById.get(entity.id)?.key;
    const existingByName = aliasesFor(entity.name_en).map((name) => lookup.get(name)).find(Boolean)
      ?? aliasesFor(entity.name_cn).map((name) => lookup.get(name)).find(Boolean);
    const existingKey = existingById ?? existingByName;
    const entityGroup = groupFor(entity);
    const entityDetail = figureDetailFor(entity, entityGroup);

    if (entity.action === "ENRICH" && !existingKey) {
      stats.enrichSkipped.push(entity.id);
      return;
    }

    let key = existingKey;
    if (!key) {
      key = safeKey(entity.id);
      data[myth].figures[key] = {
        zh: entity.name_cn,
        en: entity.name_en,
        native: entity.original_name || entity.name_en,
        roleZh: entity.category,
        roleEn: `${entity.name_en} · ${layerEnglish[entity.tradition_layer] ?? entity.tradition_layer}`,
        summaryZh: entity.summary_cn,
        summaryEn: entity.summary_en,
        source: sourceText(entity.primary_sources),
        group: entityGroup,
        graph: false,
        x: 0,
        y: 0,
        contentId: entity.id,
        category: entity.category,
        traditionLayer: entity.tradition_layer,
        variantNotes: entity.variant_notes,
        aliases: unique([entity.name_cn, entity.name_en, entity.original_name]),
        primarySources: unique(entity.primary_sources),
        supplementalRelations: [],
        detailZh: entityDetail.zh,
        detailEn: entityDetail.en,
      };
      addedKeys[myth].push(key);
      stats.entitiesAdded += 1;
    } else {
      const current = data[myth].figures[key];
      current.contentId ??= entity.id;
      current.summaryZh = mergeText(current.summaryZh, entity.summary_cn);
      current.summaryEn = mergeText(current.summaryEn, entity.summary_en);
      current.source = sourceText([current.source, ...entity.primary_sources]);
      current.primarySources = unique([...(current.primarySources ?? []), ...entity.primary_sources]);
      current.aliases = unique([...(current.aliases ?? []), entity.name_cn, entity.name_en, entity.original_name]);
      current.category ??= entity.category;
      current.traditionLayer ??= entity.tradition_layer;
      current.variantNotes = mergeText(current.variantNotes ?? "", entity.variant_notes);
      current.detailZh = entityDetail.zh;
      current.detailEn = entityDetail.en;
      if (entity.action === "ADD") stats.addMatchedExisting += 1;
      else stats.entitiesEnriched += 1;
    }

    keyById.set(entity.id, { myth, key });
    addLookup(lookup, entity.name_cn, key);
    addLookup(lookup, entity.name_en, key);
    addLookup(lookup, entity.original_name, key);
  });

  const chineseAliases: Record<string, { myth: MythKey; key: string }> = {
    赫耳墨斯: { myth: "greece", key: "hermes" },
    盖亚: { myth: "greece", key: "gaia" },
    萨蒂: { myth: "india", key: "sati" },
  };

  const resolveName = (name: string, preferredMyth?: MythKey) => {
    const alias = chineseAliases[name];
    if (alias && data[alias.myth].figures[alias.key]) return alias;
    if (preferredMyth) {
      const key = lookups[preferredMyth].get(normalize(name));
      if (key) return { myth: preferredMyth, key };
    }
    for (const myth of Object.keys(data) as MythKey[]) {
      const key = lookups[myth].get(normalize(name));
      if (key) return { myth, key };
    }
    return undefined;
  };

  const edgeSignatures = Object.fromEntries((Object.keys(data) as MythKey[]).map((myth) => [myth, new Set(data[myth].edges.map((edge) => `${edge.from}|${edge.to}|${edge.kind}`))])) as Record<MythKey, Set<string>>;

  patch.relations.forEach((relation) => {
    let source = keyById.get(relation.source_id);
    if (!source) {
      const preferred = relation.tradition === "跨希腊—罗马" ? "greece" : traditionKeys[relation.tradition];
      source = resolveName(relation.source_name_cn, preferred);
    }
    const sourceEntity = patch.entities.find((entity) => entity.id === relation.source_id);
    const sourceMyth = source?.myth ?? (sourceEntity ? traditionKeys[sourceEntity.tradition] : undefined) ?? (relation.tradition === "跨希腊—罗马" ? "greece" : traditionKeys[relation.tradition]);
    if (!sourceMyth) return;
    const target = resolveName(relation.target_name_cn, relation.tradition === "跨希腊—罗马" ? "rome" : sourceMyth);
    const raw: RawRelation = {
      sourceId: relation.source_id,
      sourceNameZh: relation.source_name_cn,
      relationType: relation.relation_type,
      targetNameZh: relation.target_name_cn,
      tradition: relation.tradition,
      resolvedSourceKey: source?.key,
      resolvedTargetKey: target?.key,
    };
    data[sourceMyth].rawRelations?.push(raw);
    stats.relationsRetained += 1;

    if (!source) return;
    const sourceFigure = data[source.myth].figures[source.key];
    const supplemental: SupplementalRelation = {
      relationType: relation.relation_type,
      targetZh: relation.target_name_cn,
      targetEn: target ? data[target.myth].figures[target.key].en : undefined,
      tradition: relation.tradition,
      sourceId: relation.source_id,
      resolvedKey: target?.myth === source.myth ? target.key : undefined,
    };

    if (!target || target.myth !== source.myth) {
      const signature = `${supplemental.relationType}|${supplemental.targetZh}|${supplemental.tradition}`;
      if (!sourceFigure.supplementalRelations?.some((item) => `${item.relationType}|${item.targetZh}|${item.tradition}` === signature)) {
        sourceFigure.supplementalRelations?.push(supplemental);
      }
      return;
    }

    const crossType = relation.tradition === "跨希腊—罗马" ? "syncretized_with" : relation.relation_type;
    const signature = `${source.key}|${target.key}|${crossType}`;
    const reverseSignature = `${target.key}|${source.key}|${crossType}`;
    if (!edgeSignatures[source.myth].has(signature) && !edgeSignatures[source.myth].has(reverseSignature)) {
      const edge: RelationEdge = {
        from: source.key,
        to: target.key,
        zh: relation.relation_type,
        en: relationTypeEnglish(relation.relation_type),
        kind: crossType,
      };
      data[source.myth].edges.push(edge);
      edgeSignatures[source.myth].add(signature);
    }
    stats.relationsResolved += 1;
  });

  (Object.keys(addedKeys) as MythKey[]).forEach((myth) => {
    const chunks = Array.from({ length: Math.ceil(addedKeys[myth].length / 12) }, (_, index) => addedKeys[myth].slice(index * 12, (index + 1) * 12));
    chunks.forEach((keys, index) => {
      data[myth].lenses[`patch_${index + 1}`] = {
        zh: `补全人物 ${index + 1}`,
        en: `Expanded figures ${index + 1}`,
        keys,
      };
    });
  });

  patch.stories.forEach((story) => {
    const myth = traditionKeys[story.tradition];
    if (!myth) return;
    const existing = data[myth].stories.find((item) => item.contentId === story.id
      || normalize(item.titleEn) === normalize(story.title_en)
      || normalize(item.titleZh) === normalize(story.title_cn));
    if (existing) {
      existing.contentId ??= story.id;
      existing.leadZh = mergeText(existing.leadZh, story.summary_cn);
      existing.leadEn = mergeText(existing.leadEn, story.summary_en);
      existing.source = sourceText([existing.source, ...story.primary_sources]);
      existing.primarySources = unique([...(existing.primarySources ?? []), ...story.primary_sources]);
      existing.participants = unique([...(existing.participants ?? existing.tags), ...story.participants]);
      existing.tags = unique([...existing.tags, ...story.participants]);
      existing.editorialNote = mergeText(existing.editorialNote ?? "", story.editorial_notes);
      const categoryKey = storyCategoryFor(existing);
      const category = storyCategories[categoryKey];
      const detail = storyDetailFor(story, existing.outline, category);
      existing.categoryKey = categoryKey;
      existing.categoryZh = category.zh;
      existing.categoryEn = category.en;
      existing.detailZh = detail.zh;
      existing.detailEn = detail.en;
      stats.storiesEnriched += 1;
      return;
    }
    const next = Math.max(0, ...data[myth].stories.map((item) => Number.parseInt(item.number, 10) || 0)) + 1;
    const outline = outlineFrom(story.summary_cn, story.summary_en);
    const categoryKey = storyCategoryFor({
      titleZh: story.title_cn,
      titleEn: story.title_en,
      leadZh: story.summary_cn,
      leadEn: story.summary_en,
      tags: story.participants,
    });
    const category = storyCategories[categoryKey];
    const detail = storyDetailFor(story, outline, category);
    data[myth].stories.push({
      number: String(next).padStart(2, "0"),
      titleZh: story.title_cn,
      titleEn: story.title_en,
      leadZh: story.summary_cn,
      leadEn: story.summary_en,
      outline,
      source: sourceText(story.primary_sources),
      href: "",
      tags: unique(story.participants),
      contentId: story.id,
      participants: unique(story.participants),
      editorialNote: story.editorial_notes,
      primarySources: unique(story.primary_sources),
      categoryKey,
      categoryZh: category.zh,
      categoryEn: category.en,
      detailZh: detail.zh,
      detailEn: detail.en,
    });
    stats.storiesAdded += 1;
  });

  (Object.keys(data) as MythKey[]).forEach((myth) => {
    data[myth].stories.forEach((story) => {
      const categoryKey = story.categoryKey ?? storyCategoryFor(story);
      story.categoryKey = categoryKey;
      story.categoryZh ??= storyCategories[categoryKey].zh;
      story.categoryEn ??= storyCategories[categoryKey].en;
    });
  });

  patch.concepts.forEach((concept) => {
    const myth = traditionKeys[concept.tradition];
    if (!myth) return;
    const existing = data[myth].concepts.find((item) => item.contentId === concept.id
      || normalize(item.en) === normalize(concept.name_en)
      || normalize(item.zh) === normalize(concept.name_cn));
    if (existing) {
      existing.contentId ??= concept.id;
      existing.summaryZh = mergeText(existing.summaryZh, concept.definition_cn);
      existing.summaryEn = mergeText(existing.summaryEn, concept.definition_en);
      existing.source = sourceText([existing.source, ...concept.primary_sources]);
      existing.primarySources = unique([...(existing.primarySources ?? []), ...concept.primary_sources]);
      existing.editorialNote = mergeText(existing.editorialNote ?? "", concept.editorial_notes);
      stats.conceptsEnriched += 1;
      return;
    }
    data[myth].concepts.push({
      zh: concept.name_cn,
      en: concept.name_en,
      native: concept.name_en,
      summaryZh: concept.definition_cn,
      summaryEn: concept.definition_en,
      source: sourceText(concept.primary_sources),
      contentId: concept.id,
      editorialNote: concept.editorial_notes,
      primarySources: unique(concept.primary_sources),
    });
    stats.conceptsAdded += 1;
  });

  Object.entries(patch.source_registry).forEach(([tradition, sources]) => {
    const myth = traditionKeys[tradition];
    if (myth) data[myth].sourceRegistry = unique([...(data[myth].sourceRegistry ?? []), ...sources]);
  });

  return { data, stats };
}
