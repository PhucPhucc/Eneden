import type { AnimalGame, ForestGuardianConfig } from "@/types/game";

const osg2001 = "https://iucnosgbull.org/Volume18/Nguyen_et_al_2001.html";
const sourcebook =
  "https://www.thiennhienviet.org.vn/sourcebook/source_book/Mekong%20Delta/SB%20U%20Minh%20Thuong.htm";

/** First-party publication content. Animal identity still comes only from Firestore. */
export function buildOtterGuardianGame(): AnimalGame {
  const config: ForestGuardianConfig = {
    hearts: 5,
    stages: [
      {
        id: "rainy-canal",
        nameVi: "Kênh rạch mùa mưa",
        nameEn: "Rainy-season canal",
        season: "wet",
        seconds: 40,
        fishGoal: 6,
        traps: 0.25,
        poachers: 0,
        smoke: 0,
        cardId: "otter-status",
      },
      {
        id: "melaleuca-swamp",
        nameVi: "Rừng tràm ngập nước",
        nameEn: "Flooded melaleuca forest",
        season: "wet",
        seconds: 45,
        fishGoal: 8,
        traps: 0.3,
        poachers: 0.5,
        smoke: 0,
        cardId: "otter-habitat",
      },
      {
        id: "dry-peat",
        nameVi: "Than bùn mùa khô",
        nameEn: "Dry-season peatland",
        season: "dry",
        seconds: 45,
        fishGoal: 8,
        traps: 0.3,
        poachers: 0.4,
        smoke: 0.6,
        cardId: "otter-drainage",
      },
    ],
    cards: [
      {
        id: "otter-nose",
        trigger: "intro",
        titleVi: "Chiếc mũi có lông",
        titleEn: "A hairy nose",
        textVi:
          "Nhận biết rái cá lông mũi qua phần da mũi phủ lông ngắn. Rái cá vuốt bé thì có mũi trơn.",
        textEn:
          "Spot a hairy-nosed otter by its hair-covered nose pad; the small-clawed otter's is bare.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-fish",
        trigger: "fish",
        titleVi: "Món chính là cá",
        titleEn: "Fish first",
        textVi:
          "Rái cá lông mũi ăn chủ yếu là cá. Phân của chúng ở U Minh Thượng đầy vảy và xương cá.",
        textEn:
          "Hairy-nosed otters eat mainly fish; their droppings at U Minh Thượng are full of fish scales and bones.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-trap",
        trigger: "trap",
        titleVi: "Bẫy kẹp",
        titleEn: "Leg-hold traps",
        textVi:
          "Năm 1995–1996, thợ săn đặt bẫy kẹp chân bắt hàng trăm con rái cá ở U Minh Thượng để lấy da.",
        textEn:
          "In 1995–96, hunters used leg-hold traps to catch hundreds of otters at U Minh Thượng for their skins.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-pet-trade",
        trigger: "poacher",
        titleVi: "Buôn bán thú cưng",
        titleEn: "The pet trade",
        textVi:
          "Buôn bán rái cá làm thú cưng là mối đe doạ mới. Hơn 70% số rái cá rao bán trên mạng chưa đầy 1 tuổi.",
        textEn:
          "The pet trade is a new threat: over 70% of otters sold online were under one year old.",
        sourceUrl:
          "https://news.mongabay.com/2018/06/online-pet-trade-in-southeast-asia-poses-a-major-new-threat-to-otters/",
      },
      {
        id: "otter-fire",
        trigger: "fire",
        titleVi: "Cháy than bùn",
        titleEn: "Peat fire",
        textVi:
          "Năm 2002, cháy rừng đã thiêu rụi phần lớn rừng tràm U Minh Thượng.",
        textEn:
          "In 2002, fires destroyed much of U Minh Thượng's melaleuca forest.",
        sourceUrl: sourcebook,
      },
      {
        id: "otter-camera",
        trigger: "camera",
        titleVi: "Bẫy ảnh",
        titleEn: "Camera trap",
        textVi:
          "Năm 2000, bẫy ảnh ở U Minh Thượng chụp được rái cá lông mũi, chứng minh loài này vẫn còn ở Việt Nam.",
        textEn:
          "In 2000, camera traps at U Minh Thượng photographed hairy-nosed otters, proving they survived in Vietnam.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-ramsar",
        trigger: "den",
        titleVi: "Nơi hiếm có",
        titleEn: "A rare refuge",
        textVi:
          "U Minh Thượng là một trong ba nơi duy nhất trên thế giới được biết có quần thể rái cá lông mũi.",
        textEn:
          "U Minh Thượng is one of only three places known to hold a hairy-nosed otter population.",
        sourceUrl:
          "https://news.tuoitre.vn/news/audio/20160301/vietnam%E2%80%99s-southern-national-park-recognized-as-ramsar-site/25147.html",
      },
      {
        id: "otter-status",
        titleVi: "Nguy cấp",
        titleEn: "Endangered",
        textVi:
          "Từ năm 2014, IUCN xếp rái cá lông mũi vào nhóm Nguy cấp, và quần thể vẫn đang giảm.",
        textEn:
          "Since 2014, IUCN has listed the hairy-nosed otter as Endangered, and its numbers are falling.",
        sourceUrl: "https://www.iucnosgbull.org/Volume37/Pain_2020.pdf",
      },
      {
        id: "otter-habitat",
        titleVi: "Rừng tràm than bùn",
        titleEn: "Peat melaleuca forest",
        textVi:
          "Môi trường sống ưa thích của rái cá lông mũi là rừng tràm trên đất than bùn.",
        textEn:
          "The hairy-nosed otter's favourite home is melaleuca forest on peat.",
        sourceUrl: "https://www.otter.org/hairy-nosed-otter",
      },
      {
        id: "otter-drainage",
        titleVi: "Kênh cạn, than bùn khô",
        titleEn: "Low canals, dry peat",
        textVi:
          "Đào thêm kênh làm than bùn khô thêm. Cháy rừng và than bùn khô là những mối đe doạ chính ở U Minh Thượng.",
        textEn:
          "New canals dry out the peat; forest fire and peat dry-out are top threats at U Minh Thượng.",
        sourceUrl: sourcebook,
      },
    ],
    takeaways: [
      {
        id: "no-pet-otters",
        textVi: 'Đừng mua, nuôi hay chia sẻ video "rái cá thú cưng".',
        textEn: 'Don\'t buy, keep or share "pet otter" content.',
      },
      {
        id: "report-trade",
        textVi:
          "Thấy động vật hoang dã bị rao bán hay nuôi nhốt, hãy gọi đường dây nóng miễn phí 1800-1522.",
        textEn:
          "If you see wildlife sold or caged, call the free hotline 1800-1522.",
      },
      {
        id: "no-fur",
        textVi: "Từ chối sản phẩm làm từ da, lông động vật hoang dã.",
        textEn: "Refuse products made from wildlife fur and skins.",
      },
      {
        id: "fire-safe",
        textVi:
          "Khi vào rừng U Minh mùa khô, tuyệt đối không đốt lửa hay vứt tàn thuốc.",
        textEn:
          "In U Minh forests in the dry season, never light fires or drop cigarette ends.",
      },
    ],
  };
  return {
    id: "otter-forest-guardian",
    type: "forest-guardian",
    version: 1,
    enabled: true,
    titleVi: "Rái cá rừng U Minh",
    titleEn: "Otter of U Minh",
    descriptionVi:
      "Bơi qua kênh rạch U Minh, bắt cá mang về cho đàn con: né bẫy kẹp, lặn tránh ghe săn rái cá và khói cháy than bùn.",
    descriptionEn:
      "Swim U Minh's canals catching fish for your cubs: dodge leg-hold traps, dive away from poachers' boats and peat-fire smoke.",
    config: { ...config },
  };
}
