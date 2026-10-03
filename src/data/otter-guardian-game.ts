import type { AnimalGame, ForestGuardianConfig } from "@/types/game";

const osg2001 = "https://iucnosgbull.org/Volume18/Nguyen_et_al_2001.html";
const sourcebook =
  "https://www.thiennhienviet.org.vn/sourcebook/source_book/Mekong%20Delta/SB%20U%20Minh%20Thuong.htm";

/** First-party publication content. Animal identity still comes only from Firestore. */
export function buildOtterGuardianGame(): AnimalGame {
  const config: ForestGuardianConfig = {
    turns: 8,
    actionPoints: 4,
    seasons: ["dry", "wet"],
    targetOtters: 9,
    targetHabitat: 55,
    zones: [
      {
        id: "core-forest",
        nameVi: "Lõi rừng tràm",
        nameEn: "Melaleuca core",
        x: 50,
        y: 46,
        habitat: 75,
        fireRisk: 45,
        pressure: 30,
        snares: 1,
        otters: 4,
        factId: "otter-ramsar-site",
      },
      {
        id: "north-canals",
        nameVi: "Kênh rạch phía bắc",
        nameEn: "Northern canals",
        x: 22,
        y: 18,
        habitat: 60,
        fireRisk: 35,
        pressure: 50,
        snares: 2,
        otters: 2,
        factId: "otter-diet-fish",
      },
      {
        id: "east-buffer",
        nameVi: "Vùng đệm phía đông",
        nameEn: "Eastern buffer zone",
        x: 82,
        y: 22,
        habitat: 50,
        fireRisk: 40,
        pressure: 70,
        snares: 3,
        otters: 1,
        factId: "otter-cites",
      },
      {
        id: "burned-forest",
        nameVi: "Rừng từng bị cháy",
        nameEn: "Fire-scarred forest",
        x: 18,
        y: 72,
        habitat: 40,
        fireRisk: 60,
        pressure: 35,
        snares: 1,
        otters: 1,
        factId: "otter-fire-2002",
      },
      {
        id: "peat-swamp",
        nameVi: "Đầm lầy than bùn",
        nameEn: "Peat swamp",
        x: 80,
        y: 70,
        habitat: 70,
        fireRisk: 55,
        pressure: 40,
        snares: 2,
        otters: 3,
        factId: "otter-hairy-nose",
      },
      {
        id: "south-buffer",
        nameVi: "Vùng đệm phía nam",
        nameEn: "Southern buffer zone",
        x: 50,
        y: 84,
        habitat: 55,
        fireRisk: 30,
        pressure: 60,
        snares: 2,
        otters: 1,
        factId: "otter-monitoring",
      },
    ],
    actions: [
      { id: "patrol", cost: 1, factId: "otter-trapping-fur" },
      { id: "water", cost: 1, factId: "otter-drainage" },
      { id: "outreach", cost: 2, factId: "otter-pet-trade" },
      { id: "camera", cost: 1, factId: "otter-rediscovery" },
      { id: "restore", cost: 2, factId: "otter-peat-habitat" },
    ],
    facts: [
      {
        id: "otter-status",
        textVi:
          "Rái cá lông mũi là loài rái cá hiếm nhất châu Á. Từ năm 2014, IUCN xếp loài này vào nhóm Nguy cấp (EN), và quần thể vẫn đang giảm.",
        textEn:
          "The hairy-nosed otter is Asia's rarest otter. IUCN has listed it as Endangered since 2014, and its population is decreasing.",
        sourceUrl: "https://www.iucnosgbull.org/Volume37/Pain_2020.pdf",
      },
      {
        id: "otter-rediscovery",
        textVi:
          "Năm 2000, bẫy ảnh ở U Minh Thượng chụp được rái cá lông mũi. Đó là bằng chứng một quần thể vẫn còn sống sót ở Việt Nam. Ngày nay, bẫy ảnh vẫn là công cụ chính để theo dõi loài khó gặp này.",
        textEn:
          "In 2000, camera traps in U Minh Thượng photographed hairy-nosed otters, proving a population survived in Vietnam. Camera traps remain key to monitoring this elusive species.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-hairy-nose",
        textVi:
          "Dấu hiệu nhận biết là phần da mũi phủ lông ngắn dày, chỉ chừa viền quanh lỗ mũi. Rái cá vuốt bé thì có mũi trơn.",
        textEn:
          "Its tell-tale feature is a nose pad covered in dense short hair except a thin rim around each nostril; the small-clawed otter's nose pad is bare.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-diet-fish",
        textVi:
          "Phân rái cá ở U Minh Thượng chứa chủ yếu vảy và xương cá, nên rái cá lông mũi ăn chủ yếu là cá. Kênh rạch nhiều cá là nguồn sống của chúng.",
        textEn:
          "Otter droppings at U Minh Thượng held mostly fish scales and bones: the hairy-nosed otter eats mainly fish, so fish-rich waterways keep it alive.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-peat-habitat",
        textVi:
          "Môi trường sống ưa thích của rái cá lông mũi là rừng tràm trên đất than bùn. U Minh Thượng có lớp than bùn dày 1–3 m.",
        textEn:
          "The hairy-nosed otter favours peat swamp forest with melaleuca. U Minh Thượng sits on a peat layer 1–3 m thick.",
        sourceUrl: "https://www.otter.org/hairy-nosed-otter",
      },
      {
        id: "otter-ramsar-site",
        textVi:
          "Năm 2015, U Minh Thượng trở thành khu Ramsar thứ 8 của Việt Nam. Đây là một trong ba nơi duy nhất trên thế giới được biết có quần thể rái cá lông mũi.",
        textEn:
          "In 2015, U Minh Thượng became Vietnam's 8th Ramsar site, one of only three places known to hold a hairy-nosed otter population.",
        sourceUrl:
          "https://news.tuoitre.vn/news/audio/20160301/vietnam%E2%80%99s-southern-national-park-recognized-as-ramsar-site/25147.html",
      },
      {
        id: "otter-trapping-fur",
        textVi:
          "Năm 1995–1996, thợ săn mang bẫy kẹp chân bằng kim loại vào U Minh Thượng và bắt hàng trăm con rái cá để lấy da. Tuần tra gỡ bẫy giúp cứu từng cá thể.",
        textEn:
          "In 1995–96, hunters brought metal leg-hold traps to U Minh Thượng and caught hundreds of otters for their skins. Patrols that remove traps save individual otters.",
        sourceUrl: osg2001,
      },
      {
        id: "otter-pet-trade",
        textVi:
          "Buôn bán rái cá làm thú cưng qua mạng là mối đe doạ mới lớn ở Đông Nam Á. Hơn 70% số rái cá rao bán trên mạng chưa đầy một tuổi.",
        textEn:
          "The online pet trade is a major new threat to otters in Southeast Asia. Over 70% of otters offered online were under one year old.",
        sourceUrl:
          "https://news.mongabay.com/2018/06/online-pet-trade-in-southeast-asia-poses-a-major-new-threat-to-otters/",
      },
      {
        id: "otter-fire-2002",
        textVi:
          "Năm 2002, một loạt đám cháy dữ dội đã thiêu rụi phần lớn rừng tràm trong Vườn quốc gia U Minh Thượng.",
        textEn:
          "In 2002, a series of devastating fires destroyed much of the melaleuca forest in U Minh Thượng National Park.",
        sourceUrl: sourcebook,
      },
      {
        id: "otter-drainage",
        textVi:
          "Các chuyên gia khuyến nghị không đào thêm kênh mới trong vườn quốc gia, vì kênh làm than bùn khô thêm. Cháy rừng và than bùn khô là những mối đe doạ chính ở U Minh Thượng.",
        textEn:
          "Experts advise against new canals in the park because they dry the peat further. Forest fire and peat dry-out are leading threats at U Minh Thượng.",
        sourceUrl: sourcebook,
      },
      {
        id: "otter-cites",
        textVi:
          "Năm 2020, IUCN kêu gọi chuyển rái cá lông mũi lên Phụ lục I của CITES, mức bảo vệ cao nhất trong thương mại quốc tế. Đồng thời, IUCN kêu gọi các nước cấm nuôi rái cá làm thú cưng.",
        textEn:
          "In 2020, IUCN urged moving the hairy-nosed otter to CITES Appendix I, the strongest protection in international trade, and called on governments to ban keeping otters as pets.",
        sourceUrl:
          "https://portals.iucn.org/library/sites/library/files/resrecfiles/WCC_2020_RES_098_EN.pdf",
      },
      {
        id: "otter-monitoring",
        textVi:
          "Các nhà khoa học ưu tiên hai việc: theo dõi quần thể rái cá và nâng cao nhận thức cộng đồng về bảo tồn rái cá.",
        textEn:
          "Scientists give top priority to monitoring otter populations and raising public awareness of otter conservation.",
        sourceUrl: osg2001,
      },
    ],
    questions: [
      {
        questionVi: "Làm sao nhận biết rái cá lông mũi?",
        questionEn: "How can you recognise a hairy-nosed otter?",
        factRevealVi:
          "Phần da mũi của loài này phủ lông ngắn dày, khác với mũi trơn của rái cá vuốt bé.",
        factRevealEn:
          "Its nose pad is covered in dense short hair, unlike the bare nose of the small-clawed otter.",
        options: [
          {
            textVi: "Da mũi phủ lông",
            textEn: "A hair-covered nose pad",
            correct: true,
          },
          { textVi: "Không có móng vuốt", textEn: "No claws", correct: false },
          {
            textVi: "Bộ lông có đốm",
            textEn: "A spotted coat",
            correct: false,
          },
        ],
      },
      {
        questionVi:
          "Năm 2000, rái cá lông mũi được phát hiện vẫn còn sống ở đâu tại Việt Nam?",
        questionEn:
          "Where was the species found still surviving in Vietnam in 2000?",
        factRevealVi:
          "Bẫy ảnh ở U Minh Thượng đã chụp được rái cá lông mũi vào tháng 3 và tháng 6 năm 2000.",
        factRevealEn:
          "Camera traps in U Minh Thượng photographed hairy-nosed otters in March and June 2000.",
        options: [
          { textVi: "Cát Tiên", textEn: "Cát Tiên", correct: false },
          { textVi: "U Minh Thượng", textEn: "U Minh Thượng", correct: true },
          { textVi: "Phong Nha", textEn: "Phong Nha", correct: false },
        ],
      },
      {
        questionVi: "Rái cá lông mũi ở U Minh Thượng ăn chủ yếu gì?",
        questionEn: "What do hairy-nosed otters at U Minh Thượng mainly eat?",
        factRevealVi:
          "Phân của chúng chứa chủ yếu vảy và xương cá. Nguồn nước sạch, nhiều cá rất quan trọng với loài này.",
        factRevealEn:
          "Their droppings held mostly fish scales and bones, so clean, fish-rich water matters.",
        options: [
          { textVi: "Cá", textEn: "Fish", correct: true },
          { textVi: "Trái cây", textEn: "Fruit", correct: false },
          { textVi: "Côn trùng", textEn: "Insects", correct: false },
        ],
      },
      {
        questionVi:
          "Vì sao không nên đào thêm kênh trong rừng than bùn U Minh?",
        questionEn: "Why are new canals discouraged in the U Minh peat forest?",
        factRevealVi:
          "Kênh làm than bùn khô thêm, nên rừng dễ cháy hơn. Năm 2002, cháy rừng đã thiêu rụi phần lớn rừng tràm U Minh Thượng.",
        factRevealEn:
          "Canals dry the peat and raise fire risk; fires in 2002 destroyed much of U Minh Thượng's melaleuca forest.",
        options: [
          {
            textVi: "Làm than bùn khô, dễ cháy",
            textEn: "They dry the peat and raise fire risk",
            correct: true,
          },
          {
            textVi: "Cản đường khách du lịch",
            textEn: "They block tourists",
            correct: false,
          },
          {
            textVi: "Chi phí quá cao",
            textEn: "They are too expensive",
            correct: false,
          },
        ],
      },
    ],
    takeaways: [
      {
        id: "no-pet-otters",
        textVi:
          'Đừng mua, nuôi hay chia sẻ video "rái cá thú cưng". Nhu cầu đó đang đẩy rái cá con ra khỏi rừng.',
        textEn:
          'Don\'t buy, keep or share "pet otter" content: demand pulls young otters out of the wild.',
      },
      {
        id: "report-trade",
        textVi:
          "Thấy động vật hoang dã bị rao bán, nuôi nhốt hay vận chuyển, hãy gọi đường dây nóng miễn phí 1800-1522.",
        textEn:
          "If you see wildlife being sold, caged or transported, call the free hotline 1800-1522.",
      },
      {
        id: "no-fur",
        textVi: "Từ chối sản phẩm làm từ da, lông động vật hoang dã.",
        textEn: "Refuse products made from wildlife fur and skins.",
      },
      {
        id: "fire-safe",
        textVi:
          "Khi tham quan rừng U Minh vào mùa khô, tuyệt đối không đốt lửa hay vứt tàn thuốc.",
        textEn:
          "When visiting U Minh forests in the dry season, never light fires or drop cigarette ends.",
      },
    ],
  };
  return {
    id: "otter-forest-guardian",
    type: "forest-guardian",
    version: 1,
    enabled: true,
    titleVi: "Người giữ rừng U Minh",
    titleEn: "Guardian of U Minh",
    descriptionVi:
      "Làm kiểm lâm qua 8 mùa: gỡ bẫy, chống cháy than bùn, vận động cộng đồng và đặt bẫy ảnh để bảo vệ rái cá lông mũi.",
    descriptionEn:
      "Serve as a ranger for 8 seasons: remove snares, prevent peat fires, work with communities and set camera traps to protect the hairy-nosed otter.",
    config: { ...config },
  };
}
