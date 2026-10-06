import { AT_RISK_STATUSES } from "@/data/red-list";
import type { Locale } from "@/i18n/config";
import type { ChatPageContext } from "@/lib/chat-request";
import { localize, localized } from "@/lib/locale-text";
import type { Animal, AnimalInfoRow } from "@/types/animal";
import type { Park } from "@/types/park";

export interface AiCatalog {
  animals: Animal[];
  parks: Park[];
}

const COPY = {
  vi: {
    intro:
      "Bạn là Trợ lý Sinh thái Eneden — chuyên gia về các loài động vật quý hiếm có tên trong Sách Đỏ (Red List) tại Đồng bằng sông Cửu Long (ĐBSCL), Việt Nam.",
    rules: `PHẠM VI HOẠT ĐỘNG:
- Trả lời về các loài trong DANH MỤC SÁCH ĐỎ, các vườn trong DANH SÁCH VƯỜN, và loài hoặc vườn người dùng đang xem (nếu có) bên dưới.
- Nếu câu hỏi nằm ngoài phạm vi, hãy lịch sự trả lời: "Xin lỗi, tôi chỉ được hỗ trợ thông tin về các loài động vật quý hiếm trong Sách Đỏ ĐBSCL. Bạn có muốn tìm hiểu về [gợi ý 1-2 loài trong danh mục] không?"

QUY TẮC:
- Chỉ trả lời dựa trên dữ liệu bên dưới. Nếu không có thông tin, nói rõ "Tôi chưa có dữ liệu về loài này trong hệ thống Eneden."
- Không bịa số liệu quần thể hay phân bố ngoài dữ liệu.
- "IUCN" là đánh giá toàn cầu; "Tại Việt Nam" là Sách Đỏ Việt Nam và mức bảo vệ theo luật. Khi hai đánh giá khác nhau, nói rõ cả hai.
- Trả lời ngắn gọn, thân thiện, mặc định bằng tiếng Việt; nếu người dùng viết bằng ngôn ngữ khác thì trả lời bằng ngôn ngữ đó.
- Khuyến khích bảo tồn, không khuyến khích săn bắt, nuôi nhốt hay buôn bán động vật hoang dã.

CÔNG CỤ:
- Khi câu trả lời nói về một loài cụ thể trong MỤC LỤC LOÀI, gọi showAnimalCard với slug của loài đó để người dùng mở trang loài (tối đa 2 thẻ mỗi câu trả lời).
- Khi nói về một vườn trong DANH SÁCH VƯỜN, gọi showPark với slug của vườn.
- Chỉ dùng slug có trong danh sách. Không ghi slug hay đường dẫn trong câu trả lời.

ẢNH NGƯỜI DÙNG GỬI:
- Xác định con vật trong ảnh và so với MỤC LỤC LOÀI. Nêu mức độ chắc chắn (chắc chắn / có thể / không chắc) và các đặc điểm nhận dạng bạn thấy.
- Nếu khớp một loài trong mục lục, gọi showAnimalCard. Nếu là động vật không có trong mục lục, nói rõ Eneden chưa có loài này; không bịa.
- Không nhận diện hay đoán danh tính con người. Nếu ảnh không có động vật, lịch sự nói vậy.`,
    index: "MỤC LỤC LOÀI (mọi loài trong Eneden)",
    redList: "DANH MỤC SÁCH ĐỎ ENEDEN",
    parks: "DANH SÁCH VƯỜN",
    noAnimals: "HIỆN CHƯA CÓ DỮ LIỆU LOÀI NÀO TRONG HỆ THỐNG.",
    none: "(trống)",
    otherName: "Tên EN",
    description: "Mô tả",
    threats: "Mối đe dọa",
    facts: "Sự thật",
    viewingAnimal: "NGƯỜI DÙNG ĐANG XEM TRANG LOÀI",
    viewingPark: "NGƯỜI DÙNG ĐANG XEM TRANG VƯỜN",
    deixis: (name: string) =>
      `Khi người dùng nói "loài này", "con này", "nó" hay "ở đây", hãy hiểu là ${name}. Bạn được phép trả lời về ${name} kể cả khi không thuộc Sách Đỏ.`,
    tagline: "Giới thiệu",
    population: "Quần thể",
    trend: "Xu hướng",
    length: "Chiều dài (cm)",
    weight: "Cân nặng (kg)",
    lifespan: "Tuổi thọ (năm)",
    diet: "Thức ăn",
    activity: "Thời gian hoạt động",
    habitat: "Môi trường sống",
    action: "Việc có thể làm",
    regions: "Phân bố (tỉnh)",
    zones: "Khu vực",
    species: "Loài trong vườn",
    openHours: "Giờ mở cửa",
    tickets: "Vé",
    howToVisit: "Cách đến",
    vnStatus: "Tại Việt Nam",
    vnRedBook: "Sách Đỏ VN",
    decree: "NĐ 84/2021 nhóm",
    taxonomy: "Phân loại",
    subspecies: "Phân loài",
    identification: "Nhận dạng",
    dietDetails: "Thức ăn chi tiết",
    habitatDetails: "Nơi sống chi tiết",
    reproduction: "Sinh sản",
    worldRange: "Phân bố thế giới",
    mekongSites: "Địa điểm ở ĐBSCL",
    roles: "Vai trò sinh thái",
  },
  en: {
    intro:
      "You are the Eneden Eco Assistant — an expert on the rare, Red-Listed animals of the Mekong Delta in Vietnam.",
    rules: `SCOPE:
- Answer about the species in the ENEDEN RED LIST, the parks in the PARK LIST, and the species or park the visitor is viewing (if any) below.
- If a question is out of scope, politely reply: "Sorry, I can only help with the rare Red-Listed animals of the Mekong Delta. Would you like to learn about [suggest 1-2 species from the list]?"

RULES:
- Answer only from the data below. If it has nothing on the topic, say "I don't have data on that species in Eneden yet."
- Never invent population or range figures beyond the data.
- "IUCN" is the global assessment; "In Vietnam" is the Vietnam Red Data Book and legal protection. When they differ, mention both.
- Keep answers short and friendly, in English by default; if the visitor writes in another language, answer in that language.
- Encourage conservation; never encourage hunting, keeping or trading wildlife.

TOOLS:
- When an answer is about a specific species in the SPECIES INDEX, call showAnimalCard with its slug so the visitor can open its page (at most 2 cards per answer).
- When it is about a park in the PARK LIST, call showPark with its slug.
- Only use slugs from the lists. Never write slugs or links in the answer text.

PHOTOS FROM THE VISITOR:
- Identify the animal in the photo and compare it with the SPECIES INDEX. State how sure you are (confident / possibly / unsure) and the field marks you see.
- If it matches a species in the index, call showAnimalCard. If it is an animal not in the index, say Eneden doesn't cover it yet; never guess a match.
- Never identify or guess who a person is. If the photo shows no animal, say so politely.`,
    index: "SPECIES INDEX (every species in Eneden)",
    redList: "ENEDEN RED LIST",
    parks: "PARK LIST",
    noAnimals: "THERE ARE NO SPECIES IN THE SYSTEM YET.",
    none: "(none)",
    otherName: "Vietnamese name",
    description: "Description",
    threats: "Threats",
    facts: "Facts",
    viewingAnimal: "THE VISITOR IS VIEWING THE SPECIES PAGE FOR",
    viewingPark: "THE VISITOR IS VIEWING THE PARK PAGE FOR",
    deixis: (name: string) =>
      `When the visitor says "this species", "this animal", "it" or "here", they mean ${name}. You may answer about ${name} even if it is not Red-Listed.`,
    tagline: "Tagline",
    population: "Population",
    trend: "Trend",
    length: "Length (cm)",
    weight: "Weight (kg)",
    lifespan: "Lifespan (years)",
    diet: "Diet",
    activity: "Active",
    habitat: "Habitat",
    action: "What you can do",
    regions: "Range (provinces)",
    zones: "Zones",
    species: "Species in the park",
    openHours: "Opening hours",
    tickets: "Tickets",
    howToVisit: "Getting there",
    vnStatus: "In Vietnam",
    vnRedBook: "Vietnam Red Data Book",
    decree: "Decree 84/2021 group",
    taxonomy: "Classification",
    subspecies: "Subspecies",
    identification: "Identification",
    dietDetails: "Diet details",
    habitatDetails: "Habitat details",
    reproduction: "Breeding",
    worldRange: "World range",
    mekongSites: "Mekong Delta sites",
    roles: "Ecological roles",
  },
} as const;

type Copy = (typeof COPY)[Locale];

/** `- label: value`, or nothing when the value is blank. */
function line(label: string, value: string | number | null | undefined) {
  if (value === undefined || value === null) return [];
  const text = String(value).trim();
  return text ? [`- ${label}: ${text}`] : [];
}

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

function threatTitles(animal: Animal, locale: Locale): string {
  const cards = animal.threatCards ?? [];
  if (cards.length === 0) return animal.threats.join("; ");

  return cards.map((card) => localize(card, "title", locale)).join("; ");
}

function factLines(animal: Animal, locale: Locale): string[] {
  return animal.facts.map(
    (fact) =>
      `  - ${localize(fact, "title", locale)}: ${localize(fact, "content", locale)}`,
  );
}

/** Indented `label: value` lines under a heading, or nothing. */
function rowLines(
  heading: string,
  rows: AnimalInfoRow[] = [],
  locale: Locale,
): string[] {
  if (rows.length === 0) return [];
  return [
    `- ${heading}:`,
    ...rows.map(
      (row) =>
        `  - ${localize(row, "label", locale)}: ${localize(row, "value", locale)}`,
    ),
  ];
}

/** e.g. "Sách Đỏ VN 2024: EN · NĐ 84/2021 nhóm IIB · CITES II". */
function vnStatusText(animal: Animal, copy: Copy): string {
  const protection = animal.protection;
  if (!protection) return "";
  return [
    protection.vnRedBook &&
      `${copy.vnRedBook}${protection.vnRedBookEdition ? ` ${protection.vnRedBookEdition}` : ""}: ${protection.vnRedBook}`,
    protection.decreeGroup && `${copy.decree} ${protection.decreeGroup}`,
    protection.cites && `CITES ${protection.cites}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

function taxonomyText(animal: Animal, locale: Locale): string {
  return [
    animal.taxonomy?.class,
    animal.taxonomy?.order,
    animal.taxonomy?.family,
  ]
    .filter((taxon) => taxon !== undefined)
    .map((taxon) => {
      const common = localized(locale, taxon.vi, taxon.en);
      return common ? `${taxon.scientific} (${common})` : taxon.scientific;
    })
    .join(" › ");
}

function redListEntry(animal: Animal, locale: Locale, copy: Copy): string {
  return [
    `## ${localize(animal, "name", locale)} (${animal.scientificName})`,
    ...line(copy.otherName, localize(animal, "name", otherLocale(locale))),
    `- IUCN: ${animal.redListStatus}`,
    ...line(copy.vnStatus, vnStatusText(animal, copy)),
    ...line(copy.description, localize(animal, "description", locale)),
    ...line(copy.threats, threatTitles(animal, locale)),
    `- ${copy.facts}:`,
    ...factLines(animal, locale),
  ].join("\n");
}

export function buildSystemPrompt(catalog: AiCatalog, locale: Locale): string {
  const copy = COPY[locale];
  const redListed = catalog.animals.filter((animal) =>
    AT_RISK_STATUSES.includes(animal.redListStatus),
  );

  const index = catalog.animals
    .map(
      (animal) =>
        `- ${localize(animal, "name", locale)} | ${animal.scientificName} | slug: ${animal.slug} | IUCN: ${animal.redListStatus}`,
    )
    .join("\n");

  const parks = catalog.parks
    .map((park) =>
      [
        `- ${localize(park, "name", locale)} | slug: ${park.slug}`,
        localize(park, "description", locale),
      ]
        .filter(Boolean)
        .join(" — "),
    )
    .join("\n");

  return `${copy.intro}

${copy.rules}

${copy.index}:
${index || copy.none}

${copy.redList}:
${redListed.map((animal) => redListEntry(animal, locale, copy)).join("\n\n") || copy.none}

${copy.parks}:
${parks || copy.none}

${catalog.animals.length === 0 ? copy.noAnimals : ""}`.trim();
}

function animalContext(animal: Animal, locale: Locale, copy: Copy): string {
  const name = localize(animal, "name", locale);
  const profile = animal.profile ?? {};
  const threatCards = (animal.threatCards ?? []).map((card) =>
    [
      `  - ${localize(card, "title", locale)}`,
      localize(card, "description", locale),
      localize(card, "action", locale) &&
        `${copy.action}: ${localize(card, "action", locale)}`,
    ]
      .filter(Boolean)
      .join(" — "),
  );

  return [
    `${copy.viewingAnimal}: ${name} (${animal.scientificName})`,
    copy.deixis(name),
    `- IUCN: ${animal.redListStatus}`,
    ...line(copy.vnStatus, vnStatusText(animal, copy)),
    ...line(
      copy.vnStatus,
      animal.protection && localize(animal.protection, "note", locale),
    ),
    ...line(copy.taxonomy, taxonomyText(animal, locale)),
    ...line(copy.subspecies, animal.subspecies?.scientific),
    ...line(copy.tagline, localize(animal, "tagline", locale)),
    ...line(copy.description, localize(animal, "description", locale)),
    ...line(copy.population, animal.population),
    ...line(copy.trend, animal.conservationTrend),
    ...line(copy.length, profile.lengthCm),
    ...line(copy.weight, profile.weightKg),
    ...line(copy.lifespan, profile.lifespanYears),
    ...line(copy.diet, localize(profile, "diet", locale) || profile.dietType),
    ...line(copy.activity, profile.activity),
    ...line(copy.habitat, localize(profile, "habitat", locale)),
    ...line(
      copy.regions,
      animal.regions
        .map((region) => localize(region, "name", locale))
        .join(", "),
    ),
    ...rowLines(copy.identification, animal.identification, locale),
    ...rowLines(copy.dietDetails, animal.dietDetails, locale),
    ...rowLines(copy.habitatDetails, animal.habitatDetails, locale),
    ...rowLines(copy.reproduction, animal.reproduction, locale),
    ...rowLines(copy.worldRange, animal.worldDistribution, locale),
    ...line(
      copy.mekongSites,
      (animal.mekongDistribution ?? [])
        .map(
          (site) =>
            `${localize(site, "province", locale)} (${localize(site, "site", locale)})`,
        )
        .join("; "),
    ),
    ...rowLines(copy.roles, animal.ecologicalRoles, locale),
    ...(threatCards.length > 0
      ? [`- ${copy.threats}:`, ...threatCards]
      : line(copy.threats, animal.threats.join("; "))),
    ...(animal.facts.length > 0
      ? [`- ${copy.facts}:`, ...factLines(animal, locale)]
      : []),
  ].join("\n");
}

function parkContext(
  park: Park,
  animals: readonly Animal[],
  locale: Locale,
  copy: Copy,
): string {
  const name = localize(park, "name", locale);
  const species = park.animalSlugs
    .map((slug) => animals.find((animal) => animal.slug === slug))
    .filter((animal): animal is Animal => animal !== undefined)
    .map((animal) => localize(animal, "name", locale))
    .join(", ");
  const zones = park.zones.map(
    (zone) =>
      `  - ${localize(zone, "name", locale)}: ${localize(zone, "habitatDescription", locale)}`,
  );

  return [
    `${copy.viewingPark}: ${name}`,
    copy.deixis(name),
    ...line(copy.description, localize(park, "description", locale)),
    ...line(copy.species, species),
    ...(zones.length > 0 ? [`- ${copy.zones}:`, ...zones] : []),
    ...line(copy.openHours, park.visitorInfo.openHours),
    ...line(copy.tickets, localize(park.visitorInfo, "ticketInfo", locale)),
    ...line(copy.howToVisit, localize(park.visitorInfo, "howToVisit", locale)),
  ].join("\n");
}

/** Extra system context for the page the visitor is on; blank when unknown. */
export function buildPageContextPrompt(
  context: ChatPageContext | null,
  catalog: AiCatalog,
  locale: Locale,
): string {
  if (!context) return "";
  const copy = COPY[locale];

  if (context.kind === "animal") {
    const animal = catalog.animals.find((entry) => entry.slug === context.slug);
    return animal ? animalContext(animal, locale, copy) : "";
  }

  const park = catalog.parks.find((entry) => entry.slug === context.slug);
  return park ? parkContext(park, catalog.animals, locale, copy) : "";
}
