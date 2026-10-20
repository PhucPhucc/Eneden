import type { Animal } from "../../src/types/animal";

/**
 * Research for the three birds added in October 2026, transcribed from
 * `docs/BẢNG THÔNG TIN LOÀI*.md`. Only `scripts/publish-new-species.ts` reads
 * this file: once published, Firestore is the source and editors use FireCMS.
 */

/** A Wikimedia Commons photo the publish script copies to Cloudinary. */
export interface CommonsPhoto {
  /** Resized file on upload.wikimedia.org / thumb.wikimedia.org. */
  fileUrl: string;
  /** The Commons file description page. */
  pageUrl: string;
  author: string;
  license: string;
}

/** Everything except the images, which only exist after the upload. */
export type NewSpeciesDraft = Omit<
  Animal,
  "regions" | "heroImage" | "galleryImages" | "imageCredits" | "games"
>;

export interface NewSpecies {
  animal: NewSpeciesDraft;
  /** The first photo becomes the hero; all of them form the gallery. */
  photos: CommonsPhoto[];
}

const commons = "https://commons.wikimedia.org/wiki/File:";
const thumb = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";

const littleCormorant: NewSpecies = {
  photos: [
    {
      fileUrl: `${thumb}a/a9/Microcarbo_niger%2C_Kozhikode%2C_Kerala_07117.jpg/1920px-Microcarbo_niger%2C_Kozhikode%2C_Kerala_07117.jpg`,
      pageUrl: `${commons}Microcarbo_niger,_Kozhikode,_Kerala_07117.jpg`,
      author: "Vengolis",
      license: "CC BY-SA 4.0",
    },
    {
      fileUrl:
        "https://upload.wikimedia.org/wikipedia/commons/1/17/Microcarbo_niger_-_Laem_Pak_Bia.jpg",
      pageUrl: `${commons}Microcarbo_niger_-_Laem_Pak_Bia.jpg`,
      author: "JJ Harrison",
      license: "CC BY 3.0",
    },
  ],
  animal: {
    slug: "cong-coc",
    nameVi: "Còng cọc",
    nameEn: "Little Cormorant",
    scientificName: "Phalacrocorax niger",
    taglineVi: "Chim mà lại lặn đuổi cá như một con rái cá nhỏ.",
    taglineEn: "A bird that dives after fish like a little otter.",
    redListStatus: "LC",
    descriptionVi:
      "Còng cọc (còn gọi là Cốc đen) là một loài chim nước có thân hình thon dài, bộ lông sẫm màu và cổ dài. Chúng thường sống gần sông, kênh rạch, ao hồ và các vùng đất ngập nước. Còng cọc nổi tiếng với khả năng **lặn dưới nước để săn cá**, đồng thời thường đậu trên cành cây hoặc bờ để nghỉ và hong khô cánh.",
    descriptionEn:
      "The Little Cormorant is a slender waterbird with dark plumage and a long neck. It lives near rivers, canals, ponds and other wetlands. It is known for **diving underwater to hunt fish**, and often perches on branches or banks to rest and dry its wings.",
    storyVi:
      "Còng cọc vẫn là một loài chim nước tương đối phổ biến và có phạm vi phân bố rộng. Tại Đồng bằng sông Cửu Long, chúng vẫn được ghi nhận ở nhiều sân chim, sông, hồ và vùng đất ngập nước.\n\nIUCN xếp Còng cọc ở mức Ít quan tâm (LC), nên đây không phải loài nguy cấp. Tuy vậy, mất sinh cảnh đất ngập nước, ô nhiễm nguồn nước, suy giảm nguồn cá và nhiễu loạn nơi làm tổ vẫn có thể ảnh hưởng tới các quần thể địa phương. Giữ gìn những vùng đất ngập nước này là giữ nhà cho Còng cọc và nhiều loài chim nước khác.",
    storyEn:
      "The Little Cormorant is still a fairly common waterbird with a wide range. In the Mekong Delta it is recorded at many bird sanctuaries, rivers, lakes and wetlands.\n\nThe IUCN lists it as Least Concern, so it is not an endangered species. Even so, wetland loss, water pollution, dwindling fish stocks and disturbance at nesting sites can still affect local populations. Protecting these wetlands keeps a home for the Little Cormorant and many other waterbirds.",
    threats: [
      "Mất sinh cảnh đất ngập nước",
      "Ô nhiễm nguồn nước",
      "Suy giảm nguồn cá",
      "Nhiễu loạn khu vực làm tổ",
    ],
    threatCards: [
      {
        kind: "habitat-loss",
        titleVi: "Mất sinh cảnh đất ngập nước",
        titleEn: "Wetland loss",
        descriptionVi: "Làm giảm nơi kiếm ăn và làm tổ.",
        descriptionEn: "Shrinks the places where it feeds and nests.",
      },
      {
        kind: "pollution",
        titleVi: "Ô nhiễm nguồn nước",
        titleEn: "Water pollution",
        descriptionVi: "Ảnh hưởng đến chất lượng môi trường và nguồn thức ăn.",
        descriptionEn: "Degrades the habitat and the food supply.",
      },
      {
        kind: "other",
        titleVi: "Suy giảm nguồn cá",
        titleEn: "Dwindling fish",
        descriptionVi: "Làm giảm nguồn thức ăn tự nhiên.",
        descriptionEn: "Reduces its natural food supply.",
      },
      {
        kind: "other",
        titleVi: "Nhiễu loạn khu vực làm tổ",
        titleEn: "Disturbed nesting sites",
        descriptionVi: "Có thể ảnh hưởng đến hoạt động sinh sản.",
        descriptionEn: "Can disrupt breeding.",
      },
    ],
    facts: [
      {
        titleVi: "Chim nhưng lại “bơi như cá”",
        titleEn: "A bird that swims like a fish",
        contentVi:
          "Còng cọc có khả năng **lặn và bơi dưới nước để săn cá**. Chúng dùng chân có màng để di chuyển dưới nước và chiếc mỏ cong để bắt con mồi.\n\n**Bạn có biết?** Còng cọc có thể biến mất hoàn toàn dưới mặt nước trong lúc truy đuổi cá — nhìn từ xa đôi khi chỉ thấy nó “biến mất” khỏi mặt hồ.",
        contentEn:
          "The Little Cormorant can **dive and swim underwater to hunt fish**. It uses its webbed feet to move underwater and its hooked bill to catch prey.\n\n**Did you know?** It can vanish completely below the surface while chasing fish — from a distance it sometimes seems to simply disappear from the lake.",
      },
      {
        titleVi: "Vì sao Còng cọc hay dang cánh?",
        titleEn: "Why does it spread its wings?",
        contentVi:
          "Sau khi lặn xuống nước, Còng cọc thường **đậu trên cành cây hoặc bờ và dang rộng hai cánh**.\n\nLý do là bộ lông của chúng không chống nước hoàn toàn. Điều này giúp chúng **lặn hiệu quả hơn**, nhưng cũng khiến lông bị ướt sau khi kiếm ăn, nên chúng cần dang cánh để hong khô.",
        contentEn:
          "After a dive, the Little Cormorant often **perches on a branch or bank with its wings spread wide**.\n\nIts feathers are not fully waterproof. That helps it **dive more efficiently**, but leaves it soaked after feeding, so it spreads its wings to dry them.",
      },
      {
        titleVi: "Một “thợ săn cá” thực thụ",
        titleEn: "A true fish hunter",
        contentVi:
          "Cá là nguồn thức ăn chính của Còng cọc. Chúng không chỉ đứng chờ trên bờ mà thường **chủ động lặn xuống và đuổi theo cá dưới nước**.",
        contentEn:
          "Fish are its main food. Rather than waiting on the bank, it usually **dives in and chases fish underwater**.",
      },
      {
        titleVi: "Cư dân quen thuộc của miền Tây",
        titleEn: "A familiar Mekong Delta resident",
        contentVi:
          "Còng cọc được ghi nhận ở nhiều **sân chim và vùng đất ngập nước của Đồng bằng sông Cửu Long**, từ Bạc Liêu, Cà Mau đến Đồng Tháp và Sóc Trăng.",
        contentEn:
          "The Little Cormorant is recorded at many **bird sanctuaries and wetlands across the Mekong Delta**, from Bac Lieu and Ca Mau to Dong Thap and Soc Trang.",
      },
    ],
    profile: {
      lengthCm: 50,
      dietType: "piscivore",
      dietVi: "Chủ yếu là cá nhỏ; thêm tôm, cua và động vật thủy sinh nhỏ",
      dietEn: "Mainly small fish; also shrimp, crabs and small aquatic animals",
      activity: "diurnal",
      habitatVi: "Sông, kênh rạch, ao hồ, đồng ngập nước và rừng ngập mặn",
      habitatEn: "Rivers, canals, ponds, flooded fields and mangroves",
    },
    taxonomy: {
      class: { scientific: "Aves", vi: "Chim", en: "Birds" },
      order: {
        scientific: "Suliformes",
        vi: "Bộ Chim điên",
        en: "Gannets and cormorants",
      },
      family: {
        scientific: "Phalacrocoracidae",
        vi: "Họ Cốc",
        en: "Cormorants",
      },
    },
    identification: [
      {
        labelVi: "Kích thước",
        labelEn: "Size",
        valueVi: "Dài khoảng 50 cm",
        valueEn: "About 50 cm long",
      },
      {
        labelVi: "Bộ lông",
        labelEn: "Plumage",
        valueVi: "Xám đen đến đen, có ánh bóng dưới ánh sáng",
        valueEn: "Sooty grey to black, glossy in the light",
      },
      {
        labelVi: "Đầu & cổ",
        labelEn: "Head & neck",
        valueVi: "Đầu nhỏ, cổ tương đối dài",
        valueEn: "Small head, fairly long neck",
      },
      {
        labelVi: "Mỏ",
        labelEn: "Bill",
        valueVi: "Hẹp, dài, chóp cong xuống như móc câu",
        valueEn: "Narrow and long, with a hooked tip",
      },
      {
        labelVi: "Chân",
        labelEn: "Feet",
        valueVi: "Chân khỏe, các ngón có màng bơi",
        valueEn: "Strong legs with webbed toes",
      },
      {
        labelVi: "Đuôi",
        labelEn: "Tail",
        valueVi: "Tương đối dài và thẳng",
        valueEn: "Fairly long and straight",
      },
      {
        labelVi: "Đặc điểm nổi bật",
        labelEn: "Key feature",
        valueVi: "Thường dang rộng cánh để hong khô lông sau khi lặn",
        valueEn: "Often spreads its wings to dry after diving",
      },
    ],
    dietDetails: [
      {
        labelVi: "Cá",
        labelEn: "Fish",
        valueVi: "Nguồn thức ăn chính, đặc biệt là cá nhỏ",
        valueEn: "Main food, especially small fish",
      },
      {
        labelVi: "Tôm",
        labelEn: "Shrimp",
        valueVi: "Các loài tôm nhỏ",
        valueEn: "Small shrimp",
      },
      {
        labelVi: "Cua",
        labelEn: "Crabs",
        valueVi: "Các loài giáp xác nhỏ",
        valueEn: "Small crustaceans",
      },
      {
        labelVi: "Động vật thủy sinh",
        labelEn: "Aquatic animals",
        valueVi: "Các sinh vật nhỏ khác sống trong nước",
        valueEn: "Other small animals living in the water",
      },
      {
        labelVi: "Cách kiếm ăn",
        labelEn: "How it feeds",
        valueVi:
          "Lặn xuống nước và đuổi theo con mồi, thay vì đứng yên chờ cá bơi đến",
        valueEn:
          "Dives and chases its prey instead of waiting for fish to swim by",
      },
    ],
    habitatDetails: [
      {
        labelVi: "Sông, kênh rạch",
        labelEn: "Rivers and canals",
        valueVi: "Khu vực kiếm ăn phổ biến",
        valueEn: "Common feeding grounds",
      },
      {
        labelVi: "Ao, hồ",
        labelEn: "Ponds and lakes",
        valueVi: "Cung cấp nguồn cá và động vật thủy sinh",
        valueEn: "Provide fish and other aquatic animals",
      },
      {
        labelVi: "Đồng ngập nước",
        labelEn: "Flooded fields",
        valueVi: "Sinh cảnh kiếm ăn quan trọng",
        valueEn: "Important feeding habitat",
      },
      {
        labelVi: "Vùng đất ngập nước",
        labelEn: "Wetlands",
        valueVi: "Nơi kiếm ăn và nghỉ ngơi",
        valueEn: "Places to feed and rest",
      },
      {
        labelVi: "Rừng ngập mặn",
        labelEn: "Mangroves",
        valueVi: "Dùng các khu vực có nguồn nước và thức ăn phong phú",
        valueEn: "Used where water and food are plentiful",
      },
    ],
    reproduction: [
      {
        labelVi: "Hình thức sống",
        labelEn: "Social life",
        valueVi: "Thường kiếm ăn theo nhóm; có thể tập trung thành đàn lớn",
        valueEn: "Usually feeds in groups; can gather in large flocks",
      },
      {
        labelVi: "Nơi làm tổ",
        labelEn: "Nest site",
        valueVi: "Cây trong các sân chim hoặc khu vực có cây gần vùng nước",
        valueEn: "Trees in bird sanctuaries or near water",
      },
      {
        labelVi: "Mùa sinh sản",
        labelEn: "Breeding season",
        valueVi: "Khoảng tháng 5–9 ở một số quần thể tại Việt Nam",
        valueEn: "Around May–September in some Vietnamese populations",
      },
      {
        labelVi: "Số trứng",
        labelEn: "Clutch size",
        valueVi: "Khoảng 4–6 trứng/lứa",
        valueEn: "About 4–6 eggs per clutch",
      },
      {
        labelVi: "Chăm sóc con non",
        labelEn: "Parental care",
        valueVi: "Chim bố mẹ cùng chăm sóc và nuôi con non",
        valueEn: "Both parents care for and feed the chicks",
      },
    ],
    worldDistribution: [
      {
        labelVi: "Nam Á",
        labelEn: "South Asia",
        valueVi: "Phân bố rộng khắp khu vực",
        valueEn: "Widespread across the region",
      },
      {
        labelVi: "Đông Nam Á",
        labelEn: "Southeast Asia",
        valueVi: "Việt Nam và nhiều quốc gia Đông Nam Á khác",
        valueEn: "Vietnam and many other Southeast Asian countries",
      },
      {
        labelVi: "Việt Nam",
        labelEn: "Vietnam",
        valueVi:
          "Phổ biến từ Bắc Bộ đến Nam Bộ, nhất là nơi có sông hồ và đất ngập nước",
        valueEn:
          "Common from the north to the south, especially around rivers, lakes and wetlands",
      },
    ],
    mekongDistribution: [
      {
        regionSlug: "bac-lieu",
        provinceVi: "Bạc Liêu",
        provinceEn: "Bac Lieu",
        siteVi: "Các sân chim",
        siteEn: "Bird sanctuaries",
      },
      {
        regionSlug: "ca-mau",
        provinceVi: "Cà Mau",
        provinceEn: "Ca Mau",
        siteVi: "Các sân chim và vùng đất ngập nước",
        siteEn: "Bird sanctuaries and wetlands",
      },
      {
        regionSlug: "dong-thap",
        provinceVi: "Đồng Tháp",
        provinceEn: "Dong Thap",
        siteVi: "Vườn quốc gia Tràm Chim",
        siteEn: "Tram Chim National Park",
      },
      {
        regionSlug: "soc-trang",
        provinceVi: "Sóc Trăng",
        provinceEn: "Soc Trang",
        siteVi: "Các sân chim",
        siteEn: "Bird sanctuaries",
      },
      {
        regionSlug: "kien-giang",
        provinceVi: "Kiên Giang",
        provinceEn: "Kien Giang",
        siteVi: "U Minh Thượng",
        siteEn: "U Minh Thuong",
      },
    ],
    ecologicalRoles: [
      {
        labelVi: "Động vật săn mồi",
        labelEn: "Predator",
        valueVi: "Kiểm soát một phần quần thể cá và động vật thủy sinh nhỏ",
        valueEn:
          "Keeps part of the fish and small aquatic animal populations in check",
      },
      {
        labelVi: "Mắt xích chuỗi thức ăn",
        labelEn: "Food-chain link",
        valueVi:
          "Kết nối sinh vật thủy sinh với các động vật săn mồi cấp cao hơn",
        valueEn: "Links aquatic animals with higher predators",
      },
      {
        labelVi: "Đa dạng sinh học",
        labelEn: "Biodiversity",
        valueVi: "Góp phần tạo nên sự phong phú của quần xã chim nước",
        valueEn: "Adds to the richness of waterbird communities",
      },
      {
        labelVi: "Chỉ thị sinh thái",
        labelEn: "Ecological indicator",
        valueVi:
          "Sự hiện diện của chim nước cho biết tình trạng sinh cảnh đất ngập nước",
        valueEn: "Waterbirds reveal the condition of their wetland habitat",
      },
    ],
    protection: {
      noteVi:
        "IUCN xếp Còng cọc ở mức Ít quan tâm (LC), vì vậy đây không phải loài nguy cấp. Các quần thể địa phương vẫn có thể chịu tác động từ suy thoái môi trường sống.",
      noteEn:
        "The IUCN lists the Little Cormorant as Least Concern, so it is not an endangered species. Local populations can still suffer from habitat degradation.",
    },
    sources: [
      {
        label: "Birds of Vietnam",
        url: "https://www.birdwatchingvietnam.net/group/little-cormorant-372",
      },
      {
        label: "Động vật",
        url: "https://www.dongvat.edu.vn/amp/chim-cong-coc",
      },
      {
        label: "Tam Diep Blog",
        url: "https://tamdiepblog.wordpress.com/2024/06/18/chim-trong-van-hoc-nghe-thuat-viet-nam-bai-2-trong-4/",
      },
      {
        label: "VietNamNet",
        url: "https://vietnamnet.vn/3-000-chim-coc-den-xuat-hien-tai-ho-o-quang-nam-2040952.html",
      },
      {
        label: "Rừng Tràm Trà Sư",
        url: "https://www.trasu.vn/2021/06/cong-coc-coc-e.html",
      },
    ],
    // Bac Lieu → Ca Mau, Soc Trang → Can Tho, Kien Giang → An Giang.
    regionSlugs: [
      "bac-lieu",
      "ca-mau",
      "dong-thap",
      "soc-trang",
      "can-tho",
      "kien-giang",
      "an-giang",
    ],
    conservationTrend: null,
    population: null,
  },
};

const bronzeWingedJacana: NewSpecies = {
  photos: [
    {
      fileUrl: `${thumb}6/6b/Bronze-winged_jacana_%28Metopidius_indicus%29.jpg/1920px-Bronze-winged_jacana_%28Metopidius_indicus%29.jpg`,
      pageUrl: `${commons}Bronze-winged_jacana_(Metopidius_indicus).jpg`,
      author: "Charles J. Sharp",
      license: "CC BY-SA 4.0",
    },
    {
      fileUrl: `${thumb}e/ec/Bronze-winged_Jacana_in_Diara_January_2025_by_Tisha_Mukherjee_02.jpg/1920px-Bronze-winged_Jacana_in_Diara_January_2025_by_Tisha_Mukherjee_02.jpg`,
      pageUrl: `${commons}Bronze-winged_Jacana_in_Diara_January_2025_by_Tisha_Mukherjee_02.jpg`,
      author: "Tisha Mukherjee",
      license: "CC BY-SA 4.0",
    },
  ],
  animal: {
    slug: "ga-loi-nuoc-an-do",
    nameVi: "Gà lôi nước Ấn Độ",
    nameEn: "Bronze-winged Jacana",
    scientificName: "Metopidius indicus",
    taglineVi: "Đôi ngón chân siêu dài giúp nó “đi trên mặt nước”.",
    taglineEn: "Extra-long toes let it “walk on water”.",
    redListStatus: "LC",
    descriptionVi:
      "Gà lôi nước Ấn Độ là một loài chim nước cỡ trung bình, nổi bật với **đôi chân và ngón chân rất dài**, giúp chúng di chuyển trên các thảm thực vật nổi. Chim trưởng thành có đầu, cổ và phần dưới cơ thể màu xanh lục ánh kim, lưng và cánh màu nâu đồng, cùng một dải mày trắng nổi bật.",
    descriptionEn:
      "The Bronze-winged Jacana is a medium-sized waterbird with **very long legs and toes** that let it walk across floating vegetation. Adults have a glossy green head, neck and underparts, a bronze back and wings, and a bold white eyebrow stripe.",
    storyVi:
      "Gà lôi nước Ấn Độ được IUCN đánh giá Ít quan tâm (LC), và tại Vườn quốc gia Tràm Chim được ghi nhận là loài định cư, rất phổ biến.\n\nDù chưa bị đe dọa ở cấp độ toàn cầu, loài vẫn phụ thuộc hoàn toàn vào các vùng đất ngập nước có thực vật nổi. Mất sinh cảnh, suy giảm thực vật thủy sinh, ô nhiễm và chuyển đổi đất ngập nước đều có thể thu hẹp nơi sống của chúng.",
    storyEn:
      "The IUCN lists the Bronze-winged Jacana as Least Concern, and at Tram Chim National Park it is recorded as a very common resident.\n\nAlthough it is not threatened globally, it depends entirely on wetlands with floating plants. Habitat loss, declining aquatic vegetation, pollution and the conversion of wetlands can all shrink its home.",
    threats: [
      "Mất sinh cảnh đất ngập nước",
      "Suy giảm thực vật thủy sinh",
      "Ô nhiễm nguồn nước",
      "Chuyển đổi đất ngập nước",
    ],
    threatCards: [
      {
        kind: "habitat-loss",
        titleVi: "Mất sinh cảnh đất ngập nước",
        titleEn: "Wetland loss",
        descriptionVi: "Thu hẹp môi trường sống.",
        descriptionEn: "Shrinks its habitat.",
      },
      {
        kind: "other",
        titleVi: "Suy giảm thực vật thủy sinh",
        titleEn: "Declining aquatic plants",
        descriptionVi: "Làm mất nơi kiếm ăn và làm tổ.",
        descriptionEn: "Removes places to feed and nest.",
      },
      {
        kind: "pollution",
        titleVi: "Ô nhiễm nguồn nước",
        titleEn: "Water pollution",
        descriptionVi: "Ảnh hưởng đến chất lượng sinh cảnh.",
        descriptionEn: "Degrades the habitat.",
      },
      {
        kind: "habitat-loss",
        titleVi: "Chuyển đổi đất ngập nước",
        titleEn: "Wetland conversion",
        descriptionVi: "Làm giảm diện tích sinh cảnh phù hợp.",
        descriptionEn: "Reduces the area of suitable habitat.",
      },
    ],
    facts: [
      {
        titleVi: "“Đi trên mặt nước”",
        titleEn: "“Walking on water”",
        contentVi:
          "Gà lôi nước Ấn Độ sở hữu **đôi chân và ngón chân cực dài**, giúp nó phân tán trọng lượng khi bước trên lá sen, súng và các thảm thực vật nổi.\n\n**Bạn có biết?** Nhìn chúng di chuyển trên mặt hồ, bạn có thể tưởng chúng đang **đi trên mặt nước**.",
        contentEn:
          "The Bronze-winged Jacana has **extremely long legs and toes** that spread its weight as it steps across lotus, water-lily leaves and floating mats.\n\n**Did you know?** Watching it cross a lake, you might think it is **walking on the water**.",
      },
      {
        titleVi: "Chim bố mới là người chăm con",
        titleEn: "Dad does the childcare",
        contentVi:
          "Ở loài này, **con đực đảm nhận việc ấp trứng và chăm sóc chim non**.\n\nThậm chí khi gặp nguy hiểm, chim bố có thể **mang chim non dưới cánh để đưa chúng đến nơi an toàn**.",
        contentEn:
          "In this species **the male incubates the eggs and raises the chicks**.\n\nWhen danger appears, the father can even **carry the chicks under his wings to safety**.",
      },
      {
        titleVi: "Một con cái, nhiều “ông bố”",
        titleEn: "One mother, several fathers",
        contentVi:
          "Gà lôi nước Ấn Độ có hệ thống sinh sản **đa phối ở con cái**: một con cái có thể giao phối với nhiều con đực trong mùa sinh sản. Sau đó, những con đực sẽ đảm nhận việc ấp trứng và chăm sóc con non.",
        contentEn:
          "The species is **polyandrous**: one female can mate with several males in a breeding season. The males then take on incubating the eggs and caring for the young.",
      },
    ],
    profile: {
      lengthCm: 28,
      dietType: "omnivore",
      dietVi:
        "Thực vật thủy sinh, hạt, côn trùng và động vật không xương sống nhỏ",
      dietEn: "Aquatic plants, seeds, insects and small invertebrates",
      activity: "diurnal",
      habitatVi: "Hồ, đầm lầy, ao và ruộng ngập có nhiều thực vật nổi",
      habitatEn:
        "Lakes, marshes, ponds and flooded fields with floating plants",
    },
    taxonomy: {
      class: { scientific: "Aves", vi: "Chim", en: "Birds" },
      order: {
        scientific: "Charadriiformes",
        vi: "Bộ Rẽ",
        en: "Shorebirds",
      },
      family: {
        scientific: "Jacanidae",
        vi: "Họ Gà lôi nước",
        en: "Jacanas",
      },
    },
    identification: [
      {
        labelVi: "Kích thước",
        labelEn: "Size",
        valueVi: "Khoảng 27–30 cm",
        valueEn: "About 27–30 cm",
      },
      {
        labelVi: "Đầu & cổ",
        labelEn: "Head & neck",
        valueVi: "Màu xanh lục ánh kim",
        valueEn: "Glossy green",
      },
      {
        labelVi: "Mày",
        labelEn: "Eyebrow",
        valueVi: "Dải mày trắng rộng, rất dễ nhận biết",
        valueEn: "Broad white stripe, easy to spot",
      },
      {
        labelVi: "Lưng & cánh",
        labelEn: "Back & wings",
        valueVi: "Màu nâu đồng ánh kim",
        valueEn: "Glossy bronze-brown",
      },
      {
        labelVi: "Ngực & bụng",
        labelEn: "Breast & belly",
        valueVi: "Xanh lục sẫm đến đen",
        valueEn: "Dark green to black",
      },
      {
        labelVi: "Chân",
        labelEn: "Legs",
        valueVi: "Dài, màu xám xanh",
        valueEn: "Long, grey-green",
      },
      {
        labelVi: "Ngón chân",
        labelEn: "Toes",
        valueVi: "Rất dài, giúp phân bố trọng lượng trên thực vật nổi",
        valueEn: "Very long, spreading its weight on floating plants",
      },
    ],
    dietDetails: [
      {
        labelVi: "Thực vật thủy sinh",
        labelEn: "Aquatic plants",
        valueVi: "Lá, chồi, hạt và phần mềm của cây thủy sinh",
        valueEn: "Leaves, shoots, seeds and soft parts of water plants",
      },
      {
        labelVi: "Hạt",
        labelEn: "Seeds",
        valueVi: "Hạt của thực vật vùng đất ngập nước",
        valueEn: "Seeds of wetland plants",
      },
      {
        labelVi: "Côn trùng",
        labelEn: "Insects",
        valueVi: "Côn trùng nhỏ trên thực vật nổi",
        valueEn: "Small insects on floating plants",
      },
      {
        labelVi: "Động vật không xương sống",
        labelEn: "Invertebrates",
        valueVi: "Sinh vật nhỏ sống trên hoặc gần mặt nước",
        valueEn: "Small creatures on or near the water surface",
      },
      {
        labelVi: "Thân mềm",
        labelEn: "Molluscs",
        valueVi: "Một số loài thân mềm nhỏ",
        valueEn: "Some small molluscs",
      },
    ],
    habitatDetails: [
      {
        labelVi: "Hồ nước ngọt",
        labelEn: "Freshwater lakes",
        valueVi: "Sinh cảnh kiếm ăn quan trọng",
        valueEn: "Important feeding habitat",
      },
      {
        labelVi: "Đầm lầy",
        labelEn: "Marshes",
        valueVi: "Nhiều thực vật nổi và nguồn thức ăn",
        valueEn: "Plenty of floating plants and food",
      },
      {
        labelVi: "Ao, hồ",
        labelEn: "Ponds",
        valueVi: "Đặc biệt những nơi có thực vật thủy sinh",
        valueEn: "Especially those with aquatic plants",
      },
      {
        labelVi: "Ruộng lúa ngập nước",
        labelEn: "Flooded rice fields",
        valueVi: "Có thể kiếm ăn và trú ngụ",
        valueEn: "Used for feeding and shelter",
      },
      {
        labelVi: "Thảm thực vật nổi",
        labelEn: "Floating vegetation",
        valueVi: "Nơi kiếm ăn và di chuyển chủ yếu",
        valueEn: "Where it mainly feeds and moves",
      },
    ],
    reproduction: [
      {
        labelVi: "Hình thức sinh sản",
        labelEn: "Mating system",
        valueVi: "Một con cái có thể giao phối với nhiều con đực (đa phối)",
        valueEn: "One female can mate with several males (polyandry)",
      },
      {
        labelVi: "Nơi làm tổ",
        labelEn: "Nest site",
        valueVi: "Trên thảm thực vật nổi hoặc thực vật thủy sinh",
        valueEn: "On floating mats or aquatic vegetation",
      },
      {
        labelVi: "Số trứng",
        labelEn: "Clutch size",
        valueVi: "Thường khoảng 4 trứng/lứa",
        valueEn: "Usually about 4 eggs per clutch",
      },
      {
        labelVi: "Màu trứng",
        labelEn: "Eggs",
        valueVi: "Nâu đồng bóng, có vệt sẫm màu",
        valueEn: "Glossy bronze-brown with dark markings",
      },
      {
        labelVi: "Ấp trứng",
        labelEn: "Incubation",
        valueVi: "Con đực đảm nhận việc ấp trứng",
        valueEn: "The male incubates the eggs",
      },
      {
        labelVi: "Chăm sóc con non",
        labelEn: "Parental care",
        valueVi:
          "Con đực chăm sóc chim non và có thể mang chúng dưới cánh khi gặp nguy hiểm",
        valueEn:
          "The male raises the chicks and can carry them under his wings when danger threatens",
      },
    ],
    worldDistribution: [
      {
        labelVi: "Nam Á",
        labelEn: "South Asia",
        valueVi: "Ấn Độ và các nước lân cận",
        valueEn: "India and neighbouring countries",
      },
      {
        labelVi: "Đông Nam Á",
        labelEn: "Southeast Asia",
        valueVi: "Nhiều quốc gia, trong đó có Việt Nam",
        valueEn: "Many countries, including Vietnam",
      },
      {
        labelVi: "Việt Nam",
        labelEn: "Vietnam",
        valueVi: "Ghi nhận ở nhiều vùng đất ngập nước",
        valueEn: "Recorded in many wetlands",
      },
    ],
    mekongDistribution: [
      {
        regionSlug: "dong-thap",
        provinceVi: "Đồng Tháp",
        provinceEn: "Dong Thap",
        siteVi: "Vườn quốc gia Tràm Chim",
        siteEn: "Tram Chim National Park",
      },
    ],
    ecologicalRoles: [
      {
        labelVi: "Kiểm soát côn trùng",
        labelEn: "Insect control",
        valueVi: "Ăn côn trùng và động vật không xương sống nhỏ",
        valueEn: "Eats insects and small invertebrates",
      },
      {
        labelVi: "Mắt xích chuỗi thức ăn",
        labelEn: "Food-chain link",
        valueVi: "Là một mắt xích trong hệ sinh thái đất ngập nước",
        valueEn: "Is a link in the wetland ecosystem",
      },
      {
        labelVi: "Tương tác với thực vật thủy sinh",
        labelEn: "Life on aquatic plants",
        valueVi: "Kiếm ăn và di chuyển trên các thảm thực vật nổi",
        valueEn: "Feeds and moves across floating vegetation",
      },
      {
        labelVi: "Đa dạng sinh học",
        labelEn: "Biodiversity",
        valueVi: "Loài chim đặc trưng của hệ sinh thái đất ngập nước",
        valueEn: "A characteristic bird of wetland ecosystems",
      },
    ],
    protection: {
      noteVi:
        "IUCN xếp Gà lôi nước Ấn Độ ở mức Ít quan tâm (LC), nên đây không phải loài nguy cấp. Tuy nhiên, sự suy giảm và chuyển đổi các vùng đất ngập nước vẫn có thể ảnh hưởng đến sinh cảnh của loài.",
      noteEn:
        "The IUCN lists the Bronze-winged Jacana as Least Concern, so it is not an endangered species. The loss and conversion of wetlands can still affect its habitat.",
    },
    sources: [
      {
        label: "CEBID – Báo cáo VQG Tràm Chim",
        url: "https://cebid.vn/wp-content/uploads/2023/10/Bai-3_021023-Bao-cao-quan-ly-chia-se-thong-tin_VQG-Tram-chim.pdf",
      },
      {
        label: "Vietnam Wildlife",
        url: "https://vietnamwildlife.org/2020/06/29/ga-loi-nuoc-an-do-bronze-winged-jacana/",
      },
      {
        label: "Vietnam Wild Tour – Photographic guide",
        url: "https://www.vietnamwildtour.com/photographic-guide-printing.pdf",
      },
      {
        label: "iNaturalist",
        url: "https://www.inaturalist.org/taxa/4576-Metopidius-indicus",
      },
      {
        label: "E-Pao!",
        url: "https://www.e-pao.net/epSubPageSelector.asp?ch=education&src=Waterfowl_species_of_Loktak_Ramsar_3&sub1=Science_and_Technology",
      },
      {
        label: "Oiseaux.net",
        url: "https://www.oiseaux.net/en/oiseaux/bronze-winged.jacana.html",
      },
      {
        label:
          "Bird Conservation International – The avifauna of the Vietnamese Mekong Delta",
        url: "https://www.cambridge.org/core/services/aop-cambridge-core/content/view/6E1E1379D418D17794C60CA824A8CECC/S0959270904000346a.pdf/div-class-title-the-avifauna-of-the-vietnamese-mekong-delta-div.pdf",
      },
      {
        label: "Wikipedia",
        url: "https://en.wikipedia.org/wiki/Bronze-winged_jacana",
      },
    ],
    regionSlugs: ["dong-thap"],
    conservationTrend: null,
    population: null,
  },
};

const greyHeadedSwamphen: NewSpecies = {
  photos: [
    {
      fileUrl: `${thumb}c/cb/Grey-headed_swamphen_%28Porphyrio_poliocephalus%29_male.jpg/1920px-Grey-headed_swamphen_%28Porphyrio_poliocephalus%29_male.jpg`,
      pageUrl: `${commons}Grey-headed_swamphen_(Porphyrio_poliocephalus)_male.jpg`,
      author: "Charles J. Sharp",
      license: "CC BY-SA 4.0",
    },
    {
      fileUrl: `${thumb}1/19/Grey-headed_Swamphen_by_Tisha_Mukherjee_02.jpg/1920px-Grey-headed_Swamphen_by_Tisha_Mukherjee_02.jpg`,
      pageUrl: `${commons}Grey-headed_Swamphen_by_Tisha_Mukherjee_02.jpg`,
      author: "Tisha Mukherjee",
      license: "CC BY-SA 4.0",
    },
  ],
  animal: {
    slug: "trich-co",
    nameVi: "Trích cồ",
    nameEn: "Grey-headed Swamphen",
    scientificName: "Porphyrio poliocephalus",
    taglineVi: "Đầu xám, thân xanh tím, mỏ đỏ, chân đỏ — khó mà nhầm.",
    taglineEn:
      "Grey head, violet-blue body, red bill, red legs — hard to miss.",
    redListStatus: "LC",
    descriptionVi:
      "Trích cồ là một loài chim nước có kích thước khá lớn, nổi bật với **đầu màu xám, thân và cánh xanh tím sẫm, mỏ và trán màu đỏ, chân dài màu đỏ**. Loài thường sinh sống ở các vùng đầm lầy nước ngọt, ruộng lúa và những nơi có nhiều thực vật thủy sinh.",
    descriptionEn:
      "The Grey-headed Swamphen is a fairly large waterbird with a **grey head, deep violet-blue body and wings, a red bill and forehead shield, and long red legs**. It lives in freshwater marshes, rice fields and places thick with aquatic plants.",
    storyVi:
      "Trích cồ là loài định cư và khá phổ biến ở Việt Nam, đặc biệt tại các vùng đất ngập nước. Tại Đồng bằng sông Cửu Long, loài vẫn được ghi nhận ở nhiều khu vực như Tràm Chim, Trà Sư và Trung tâm Nông nghiệp Mùa Xuân.\n\nĐây không phải một loài sắp tuyệt chủng (IUCN xếp Ít quan tâm – LC), mà là một loài chim đặc trưng giúp nhận diện sự đa dạng của đất ngập nước miền Tây. Các quần thể địa phương vẫn phụ thuộc vào chất lượng đầm lầy và có thể chịu ảnh hưởng của mất sinh cảnh, ô nhiễm và săn bắt.",
    storyEn:
      "The Grey-headed Swamphen is a common resident in Vietnam, especially in wetlands. In the Mekong Delta it is still recorded at Tram Chim, Tra Su and the Mua Xuan Agricultural Centre.\n\nIt is not a species on the brink (the IUCN lists it as Least Concern) but a signature bird that shows how rich the delta's wetlands are. Local populations still depend on healthy marshes and can be hit by habitat loss, pollution and hunting.",
    threats: [
      "Mất sinh cảnh",
      "Suy thoái đất ngập nước",
      "Ô nhiễm nguồn nước",
      "Chuyển đổi đất ngập nước",
      "Săn bắt",
    ],
    threatCards: [
      {
        kind: "habitat-loss",
        titleVi: "Mất sinh cảnh",
        titleEn: "Habitat loss",
        descriptionVi: "Thu hẹp đầm lầy và vùng thực vật thủy sinh.",
        descriptionEn: "Shrinks marshes and beds of aquatic plants.",
      },
      {
        kind: "habitat-loss",
        titleVi: "Suy thoái đất ngập nước",
        titleEn: "Wetland degradation",
        descriptionVi: "Làm giảm nơi kiếm ăn và sinh sản.",
        descriptionEn: "Reduces places to feed and breed.",
      },
      {
        kind: "pollution",
        titleVi: "Ô nhiễm nguồn nước",
        titleEn: "Water pollution",
        descriptionVi: "Ảnh hưởng đến chất lượng môi trường sống.",
        descriptionEn: "Degrades its habitat.",
      },
      {
        kind: "hunting",
        titleVi: "Săn bắt",
        titleEn: "Hunting",
        descriptionVi: "Có thể ảnh hưởng đến quần thể tại địa phương.",
        descriptionEn: "Can affect local populations.",
      },
    ],
    facts: [
      {
        titleVi: "“Mỏ đỏ, chân đỏ”",
        titleEn: "“Red bill, red legs”",
        contentVi:
          "Trích cồ có một combo màu cực kỳ nổi bật: **đầu xám + thân xanh tím + mỏ đỏ + chân đỏ**.\n\nPhần **mỏ và mảng trán đỏ** tương phản mạnh với bộ lông xanh tím, khiến chúng rất dễ nhận ra giữa các loài chim nước khác.",
        contentEn:
          "The Grey-headed Swamphen wears a striking combo: **grey head + violet-blue body + red bill + red legs**.\n\nIts **red bill and forehead shield** stand out sharply against the violet plumage, making it easy to pick out among other waterbirds.",
      },
      {
        titleVi: "Không có chân màng nhưng vẫn bơi giỏi",
        titleEn: "No webbed feet, still a good swimmer",
        contentVi:
          "Trích cồ **không có bàn chân có màng như vịt**, nhưng vẫn bơi khá tốt.\n\n**Bạn có biết?** Đây là ví dụ thú vị cho thấy không phải chim nước nào cũng cần chân màng.",
        contentEn:
          "The swamphen **lacks a duck's webbed feet**, yet it swims quite well.\n\n**Did you know?** It is a neat reminder that not every waterbird needs webbed feet.",
      },
      {
        titleVi: "“Hàng xóm” của ruộng lúa",
        titleEn: "A rice-field neighbour",
        contentVi:
          "Trích cồ thường xuất hiện ở **đầm lầy nước ngọt và ruộng lúa**, nơi vừa có thực vật vừa có nhiều sinh vật nhỏ làm thức ăn — một loài chim rất “đậm chất miền Tây”.",
        contentEn:
          "Swamphens turn up in **freshwater marshes and rice fields**, where there are both plants and plenty of small animals to eat — a truly Mekong Delta bird.",
      },
      {
        titleVi: "Có “vũ điệu” tán tỉnh",
        titleEn: "A courtship dance",
        contentVi:
          "Trong mùa sinh sản, Trích cồ có những hành vi **ve vãn và biểu diễn trước bạn tình**: con trống có thể cúi người và thực hiện các động tác đặc trưng khi tiếp cận con mái.",
        contentEn:
          "In the breeding season swamphens **court and display**: the male may bow and perform set moves as he approaches the female.",
      },
      {
        titleVi: "Có mặt tại Mùa Xuân, Hậu Giang",
        titleEn: "Found at Mua Xuan, Hau Giang",
        contentVi:
          "Trích cồ là một trong những loài chim được ghi nhận tại **Trung tâm Nông nghiệp Mùa Xuân**. Khu du lịch Mùa Xuân có rừng tràm và sân chim với khoảng **50 loài chim, khoảng 20.000 cá thể**.",
        contentEn:
          "The Grey-headed Swamphen is one of the birds recorded at the **Mua Xuan Agricultural Centre**. Its cajuput forest and bird sanctuary host about **50 bird species and some 20,000 birds**.",
      },
    ],
    profile: {
      lengthCm: 43,
      dietType: "omnivore",
      dietVi: "Thực vật thủy sinh, hạt, lúa, côn trùng, cá nhỏ và tôm tép",
      dietEn: "Water plants, seeds, rice, insects, small fish and shrimp",
      activity: "diurnal",
      habitatVi: "Đầm lầy nước ngọt, ruộng lúa, ao hồ và lau sậy",
      habitatEn: "Freshwater marshes, rice fields, ponds and reedbeds",
    },
    taxonomy: {
      class: { scientific: "Aves", vi: "Chim", en: "Birds" },
      order: {
        scientific: "Gruiformes",
        vi: "Bộ Sếu",
        en: "Cranes and rails",
      },
      family: {
        scientific: "Rallidae",
        vi: "Họ Gà nước",
        en: "Rails",
      },
    },
    identification: [
      {
        labelVi: "Kích thước",
        labelEn: "Size",
        valueVi: "Khoảng 43 cm, thuộc nhóm lớn nhất họ Gà nước",
        valueEn: "About 43 cm, among the largest rails",
      },
      {
        labelVi: "Đầu",
        labelEn: "Head",
        valueVi: "Màu xám — nguồn gốc tên “Grey-headed Swamphen”",
        valueEn: "Grey — the origin of its English name",
      },
      {
        labelVi: "Mỏ",
        labelEn: "Bill",
        valueVi: "To, dày, màu đỏ; trán có mảng đỏ",
        valueEn: "Large, thick and red, with a red forehead shield",
      },
      {
        labelVi: "Bộ lông",
        labelEn: "Plumage",
        valueVi: "Xanh tím đến xanh lam sẫm, có ánh màu",
        valueEn: "Violet to deep blue, with a sheen",
      },
      {
        labelVi: "Chân",
        labelEn: "Legs",
        valueVi: "Dài, khỏe, màu đỏ hoặc đỏ tím",
        valueEn: "Long, strong, red or purplish red",
      },
      {
        labelVi: "Mắt",
        labelEn: "Eyes",
        valueVi: "Màu đỏ",
        valueEn: "Red",
      },
      {
        labelVi: "Đuôi",
        labelEn: "Tail",
        valueVi: "Lông dưới đuôi màu trắng, dễ nhận biết",
        valueEn: "White undertail feathers, easy to spot",
      },
    ],
    dietDetails: [
      {
        labelVi: "Thực vật thủy sinh",
        labelEn: "Aquatic plants",
        valueVi: "Lá, chồi và phần non của cây thủy sinh",
        valueEn: "Leaves, shoots and young parts of water plants",
      },
      {
        labelVi: "Hạt",
        labelEn: "Seeds",
        valueVi: "Hạt của cây vùng đất ngập nước",
        valueEn: "Seeds of wetland plants",
      },
      {
        labelVi: "Lúa và ngũ cốc",
        labelEn: "Rice and grain",
        valueVi: "Có thể kiếm ăn ở ruộng lúa",
        valueEn: "May feed in rice fields",
      },
      {
        labelVi: "Côn trùng",
        labelEn: "Insects",
        valueVi: "Các loài côn trùng nhỏ",
        valueEn: "Small insects",
      },
      {
        labelVi: "Động vật thủy sinh nhỏ",
        labelEn: "Small aquatic animals",
        valueVi: "Cá nhỏ, tôm tép và các sinh vật nhỏ khác",
        valueEn: "Small fish, shrimp and other small creatures",
      },
      {
        labelVi: "Cách kiếm ăn",
        labelEn: "How it feeds",
        valueVi: "Dùng mỏ khỏe để cắt hoặc kéo các phần thực vật",
        valueEn: "Uses its strong bill to cut or pull up plants",
      },
    ],
    habitatDetails: [
      {
        labelVi: "Đầm lầy nước ngọt",
        labelEn: "Freshwater marshes",
        valueVi: "Sinh cảnh sống quan trọng",
        valueEn: "Key habitat",
      },
      {
        labelVi: "Ruộng lúa",
        labelEn: "Rice fields",
        valueVi: "Nơi kiếm ăn phổ biến",
        valueEn: "Common feeding grounds",
      },
      {
        labelVi: "Ao, hồ",
        labelEn: "Ponds and lakes",
        valueVi: "Cung cấp nước và nguồn thức ăn",
        valueEn: "Provide water and food",
      },
      {
        labelVi: "Vùng lau sậy",
        labelEn: "Reedbeds",
        valueVi: "Nơi trú ẩn và làm tổ",
        valueEn: "Shelter and nest sites",
      },
      {
        labelVi: "Thảm thực vật thủy sinh",
        labelEn: "Aquatic vegetation",
        valueVi: "Khu vực kiếm ăn và di chuyển",
        valueEn: "Where it feeds and moves about",
      },
    ],
    reproduction: [
      {
        labelVi: "Mùa sinh sản",
        labelEn: "Breeding season",
        valueVi: "Khoảng tháng 2–6",
        valueEn: "Around February–June",
      },
      {
        labelVi: "Nơi làm tổ",
        labelEn: "Nest site",
        valueVi: "Bụi rậm, lau sậy và các đám cỏ hoặc thực vật nổi",
        valueEn: "Thickets, reeds and clumps of grass or floating plants",
      },
      {
        labelVi: "Số trứng",
        labelEn: "Clutch size",
        valueVi: "Khoảng 3–7 trứng/lứa",
        valueEn: "About 3–7 eggs per clutch",
      },
      {
        labelVi: "Hình thức sống",
        labelEn: "Behaviour",
        valueVi: "Có tính lãnh thổ, nhất là trong mùa sinh sản",
        valueEn: "Territorial, especially when breeding",
      },
      {
        labelVi: "Chăm sóc con non",
        labelEn: "Parental care",
        valueVi: "Chim bố mẹ cùng bảo vệ và chăm sóc chim non",
        valueEn: "Both parents guard and care for the chicks",
      },
    ],
    worldDistribution: [
      {
        labelVi: "Nam Á",
        labelEn: "South Asia",
        valueVi: "Phân bố rộng khắp khu vực",
        valueEn: "Widespread across the region",
      },
      {
        labelVi: "Đông Nam Á",
        labelEn: "Southeast Asia",
        valueVi: "Nhiều quốc gia, trong đó có Việt Nam",
        valueEn: "Many countries, including Vietnam",
      },
      {
        labelVi: "Đông Á",
        labelEn: "East Asia",
        valueVi: "Khu vực phía nam Trung Quốc",
        valueEn: "Southern China",
      },
      {
        labelVi: "Việt Nam",
        labelEn: "Vietnam",
        valueVi: "Từ Bắc Bộ, Trung Bộ đến Nam Bộ",
        valueEn: "From the north through the centre to the south",
      },
    ],
    mekongDistribution: [
      {
        regionSlug: "hau-giang",
        provinceVi: "Hậu Giang",
        provinceEn: "Hau Giang",
        siteVi: "Trung tâm Nông nghiệp Mùa Xuân",
        siteEn: "Mua Xuan Agricultural Centre",
      },
      {
        regionSlug: "dong-thap",
        provinceVi: "Đồng Tháp",
        provinceEn: "Dong Thap",
        siteVi: "Vườn quốc gia Tràm Chim",
        siteEn: "Tram Chim National Park",
      },
      {
        regionSlug: "an-giang",
        provinceVi: "An Giang",
        provinceEn: "An Giang",
        siteVi: "Rừng tràm Trà Sư",
        siteEn: "Tra Su Cajuput Forest",
      },
    ],
    ecologicalRoles: [
      {
        labelVi: "Kiểm soát sinh vật nhỏ",
        labelEn: "Small-animal control",
        valueVi: "Ăn côn trùng và động vật nhỏ, góp phần điều hòa quần thể",
        valueEn:
          "Eats insects and small animals, keeping their numbers in check",
      },
      {
        labelVi: "Tương tác với thực vật",
        labelEn: "Plant interactions",
        valueVi: "Ăn và di chuyển giữa các loại thực vật thủy sinh",
        valueEn: "Feeds on and moves through aquatic plants",
      },
      {
        labelVi: "Mắt xích chuỗi thức ăn",
        labelEn: "Food-chain link",
        valueVi: "Là nguồn thức ăn cho các động vật săn mồi lớn hơn",
        valueEn: "Is food for larger predators",
      },
      {
        labelVi: "Đa dạng sinh học",
        labelEn: "Biodiversity",
        valueVi: "Loài chim nước đặc trưng của hệ sinh thái đất ngập nước",
        valueEn: "A characteristic waterbird of wetland ecosystems",
      },
    ],
    protection: {
      noteVi:
        "Trích cồ được đánh giá Ít quan tâm (LC), vì vậy đây không phải loài nguy cấp. Các quần thể địa phương vẫn phụ thuộc vào chất lượng của các vùng đất ngập nước.",
      noteEn:
        "The Grey-headed Swamphen is listed as Least Concern, so it is not an endangered species. Local populations still depend on the quality of their wetlands.",
    },
    sources: [
      {
        label: "Birdwatching Vietnam",
        url: "https://birdwatchingvietnam.com/species/porphyrio-porphyrio/243",
      },
      {
        label: "Vietnam Wildlife",
        url: "https://vietnamwildlife.org/2017/10/22/con-xit-western-swamphen-van-long-092017/",
      },
      {
        label: "Rừng Tràm Trà Sư",
        url: "https://www.trasu.vn/2021/06/chim-trich-co.html",
      },
      {
        label: "Báo Cần Thơ",
        url: "https://baocantho.com.vn/-iem-den-ly-tuong-khu-du-lich-mua-xuan-a110283.html",
      },
      {
        label: "Wikipedia",
        url: "https://en.wikipedia.org/wiki/Grey-headed_swamphen",
      },
    ],
    // Hau Giang → Can Tho.
    regionSlugs: ["hau-giang", "can-tho", "dong-thap", "an-giang"],
    conservationTrend: null,
    population: null,
  },
};

export const NEW_SPECIES: NewSpecies[] = [
  littleCormorant,
  bronzeWingedJacana,
  greyHeadedSwamphen,
];
