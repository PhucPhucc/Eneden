import type { Locale } from "./config";

export const dictionaries = {
  vi: {
    metadata: {
      title: "Eneden",
      description:
        "Một hành trình nhập vai vào trái tim những khu rừng nguyên sinh Việt Nam đang biến mất.",
    },
    language: {
      label: "Ngôn ngữ",
      vi: "Tiếng Việt",
      en: "English",
      zh: "中文",
    },
    nav: {
      logoAlt: "Logo Eneden",
      links: [
        { href: "#hero", label: "Khu rừng" },
        { href: "#species", label: "Loài quý hiếm" },
        { href: "#museum", label: "Sách Đỏ" },
        { href: "#action", label: "Bảo tồn" },
      ],
      learn: "Tìm hiểu",
      protect: "Hành động",
      openMenu: "Mở menu điều hướng",
      closeMenu: "Đóng menu điều hướng",
    },
    hero: {
      heading: "Khu rừng đang thì thầm... lời từ biệt.",
      subtitle:
        "Một hành trình nhập vai vào trái tim những khu rừng nguyên sinh Việt Nam đang biến mất.",
    },
    quote:
      "Hãy lắng nghe thật gần. Dưới tiếng ồn của thế giới hiện đại, lá phổi cổ xưa của Đông Nam Á đang thở những nhịp cạn dần. Rừng nguyên sinh Việt Nam, từng là biển xanh thẳm rộng lớn, nay co lại thành những hòn đảo của sương mù và ký ức.",
    story: {
      panels: [
        {
          id: "canopy",
          label: "Khởi đầu",
          title: "Tán rừng từng là một mái nhà",
          body: "Rừng giữ nước, giữ đất và che chở cho tiếng hót, dấu chân, hơi thở của muôn loài. Khi tán cây còn liền mạch, sự sống có đường đi và có nơi trở về.",
        },
        {
          id: "decline",
          label: "Suy giảm nhanh",
          title: "Khoảng trống lớn dần",
          body: "Mỗi con đường mới, mỗi vạt rừng bị chặt, mỗi bẫy thú đặt xuống đều làm bản đồ sống nhỏ lại. Thiên nhiên không biến mất trong một khoảnh khắc; nó rút lui từng ngày trước mắt chúng ta.",
        },
        {
          id: "silence",
          label: "Sự im lặng",
          title: "Động vật lùi vào bóng tối",
          body: "Dấu chân thưa hơn, tiếng gọi xa hơn, những đàn thú từng đi qua nay chỉ còn trong lời kể. Khi sinh cảnh bị chia cắt, mỗi loài phải sống trong một hòn đảo cô độc.",
        },
        {
          id: "action",
          label: "Hành động",
          title: "Con người có thể đổi hướng",
          body: "Bảo vệ rừng còn lại, nối lại hành lang sinh thái, tháo bẫy, dừng tiêu thụ động vật hoang dã và phục hồi sinh cảnh. Nếu sự suy giảm do con người gây ra, sự hồi sinh cũng phải bắt đầu từ con người.",
        },
      ],
    },
    museum: {
      badge: "Sách Đỏ Việt Nam",
      heading: "Bảo tàng Sách Đỏ",
      description:
        "Các loài động vật quý hiếm trong Sách Đỏ Việt Nam, mỗi loài là một câu chuyện về sự sống đang dần biến mất.",
      comingSoon: "MÔ HÌNH 3D SẮP RA MẮT",
      modelTitle: "Mô hình 3D",
      facts: {
        habitat: "Sinh cảnh",
        discovered: "Phát hiện",
        population: "Quần thể",
      },
      species: [
        {
          id: "saola",
          name: "Sao La",
          scientificName: "Pseudoryx nghetinhensis",
          status: "CR",
          statusLabel: "Cực kỳ nguy cấp",
          habitat: "Dãy Trường Sơn, Việt Nam và Lào",
          discovered: "1992",
          population: "Ước tính dưới 100 cá thể",
          description:
            "Kỳ lân châu Á, một trong những loài thú hiếm nhất thế giới, được phát hiện năm 1992.",
        },
        {
          id: "ca-thu-lu",
          name: "Cá Thù Lù",
          scientificName: "Heniochus",
          status: "VU",
          statusLabel: "Sẽ nguy cấp",
          habitat: "Rạn san hô, miền Trung Việt Nam",
          discovered: "Chưa rõ",
          population: "Thiếu dữ liệu",
          description:
            "Cá bướm rạn san hô với vây lưng dài đặc trưng, hiện diện trong vùng biển Việt Nam.",
        },
        {
          id: "vooc-cat-ba",
          name: "Voọc Cát Bà",
          scientificName: "Trachypithecus poliocephalus",
          status: "CR",
          statusLabel: "Cực kỳ nguy cấp",
          habitat: "Đảo Cát Bà, Hải Phòng",
          discovered: "Chưa rõ",
          population: "Khoảng 60-70 cá thể",
          description:
            "Một trong những loài linh trưởng quý hiếm nhất Trái Đất, đặc hữu đảo Cát Bà.",
        },
        {
          id: "rua-ho-guom",
          name: "Rùa Hồ Gươm",
          scientificName: "Rafetus swinhoei",
          status: "CR",
          statusLabel: "Cực kỳ nguy cấp",
          habitat: "Hồ Gươm và hồ Đồng Mô",
          discovered: "Chưa rõ",
          population: "Không quá 4 cá thể toàn cầu",
          description:
            "Rùa giải Hồ Gươm huyền thoại, biểu tượng gắn với lịch sử độc lập của Việt Nam.",
        },
        {
          id: "te-te",
          name: "Tê Tê Java",
          scientificName: "Manis javanica",
          status: "CR",
          statusLabel: "Cực kỳ nguy cấp",
          habitat: "Rừng thấp, Nam Việt Nam",
          discovered: "Chưa rõ",
          population: "Suy giảm nhanh chóng",
          description:
            "Tê tê Sunda, một trong những loài động vật bị buôn bán trái phép nhiều nhất thế giới.",
        },
        {
          id: "vuon-den",
          name: "Vượn Đen Má Trắng",
          scientificName: "Nomascus leucogenys",
          status: "CR",
          statusLabel: "Cực kỳ nguy cấp",
          habitat: "Bắc Việt Nam và Lào",
          discovered: "Chưa rõ",
          population: "Ước tính dưới 500 cá thể",
          description:
            "Vượn đen má trắng phương Bắc, nổi tiếng với tiếng hót buổi sáng đặc trưng.",
        },
      ],
    },
    cta: {
      heading: "Vẫn còn thời gian.",
      body: "Đồng hành cùng kiểm lâm. Hỗ trợ phục hồi sinh cảnh. Đừng để tán rừng biến mất trong im lặng.",
      button: "Bảo vệ sự im lặng",
    },
    footer: {
      copyright:
        "© 2026 Eneden. Dành tặng những khu rừng nguyên sinh Việt Nam.",
      links: ["Dữ liệu khoa học", "Quyền riêng tư", "Liên hệ"],
    },
    stubs: {
      details: "Chi tiết",
      map: "Bản đồ",
    },
  },
  en: {
    metadata: {
      title: "Eneden",
      description:
        "An immersive journey into the heart of Vietnam's disappearing primary forests.",
    },
    language: {
      label: "Language",
      vi: "Tiếng Việt",
      en: "English",
      zh: "中文",
    },
    nav: {
      logoAlt: "Eneden logo",
      links: [
        { href: "#hero", label: "The Forest" },
        { href: "#species", label: "Species" },
        { href: "#museum", label: "Red Data Book" },
        { href: "#action", label: "Conservation" },
      ],
      learn: "Learn More",
      protect: "Protect Now",
      openMenu: "Open nav menu",
      closeMenu: "Close nav menu",
    },
    hero: {
      heading: "The Forest is Whispering... Goodbye.",
      subtitle:
        "An immersive journey into the heart of Vietnam's disappearing primary forests.",
    },
    quote:
      "Listen closely. Beneath the hum of the modern world, the ancient lungs of Southeast Asia are drawing shallow breaths. The primary forests of Vietnam, once a vast, emerald sea, are shrinking into isolated islands of mist and memory.",
    story: {
      panels: [
        {
          id: "canopy",
          label: "Beginning",
          title: "The canopy was once a home",
          body: "The forest held water, soil, birdsong, footprints, and breath. When the canopy was connected, life had a path forward and a place to return.",
        },
        {
          id: "decline",
          label: "Rapid decline",
          title: "The gaps are growing",
          body: "Every new road, felled tree, and snare makes the living map smaller. Nature does not disappear in one moment; it retreats day by day in front of us.",
        },
        {
          id: "silence",
          label: "The silence",
          title: "Animals withdraw into shadow",
          body: "Footprints thin out, calls travel farther, and herds that once crossed the forest survive only in stories. When habitat is split apart, each species is forced onto a lonely island.",
        },
        {
          id: "action",
          label: "Action",
          title: "People can change the direction",
          body: "Protect what remains, reconnect habitat corridors, remove snares, reject wildlife consumption, and restore damaged ground. If people accelerated the decline, recovery must also begin with people.",
        },
      ],
    },
    museum: {
      badge: "Vietnam Red Data Book",
      heading: "Red Data Book Museum",
      description:
        "Rare animals listed in the Vietnam Red Data Book, each one a story of life slowly disappearing.",
      comingSoon: "3D MODEL COMING SOON",
      modelTitle: "3D Model",
      facts: {
        habitat: "Habitat",
        discovered: "Discovered",
        population: "Population",
      },
      species: [
        {
          id: "saola",
          name: "Saola",
          scientificName: "Pseudoryx nghetinhensis",
          status: "CR",
          statusLabel: "Critically Endangered",
          habitat: "Annamite Range, Vietnam and Laos",
          discovered: "1992",
          population: "Estimated under 100 individuals",
          description:
            "The Asian Unicorn, one of the rarest mammals on Earth, first documented in 1992.",
        },
        {
          id: "ca-thu-lu",
          name: "Bannerfish",
          scientificName: "Heniochus",
          status: "VU",
          statusLabel: "Vulnerable",
          habitat: "Coral reefs, central Vietnam",
          discovered: "Unknown",
          population: "Data deficient",
          description:
            "A coral reef butterflyfish with a distinctive trailing dorsal fin, found in Vietnamese waters.",
        },
        {
          id: "vooc-cat-ba",
          name: "Cat Ba Langur",
          scientificName: "Trachypithecus poliocephalus",
          status: "CR",
          statusLabel: "Critically Endangered",
          habitat: "Cat Ba Island, Hai Phong",
          discovered: "Unknown",
          population: "About 60-70 individuals",
          description:
            "One of the rarest primates on Earth, endemic to Cat Ba Island.",
        },
        {
          id: "rua-ho-guom",
          name: "Hoan Kiem Turtle",
          scientificName: "Rafetus swinhoei",
          status: "CR",
          statusLabel: "Critically Endangered",
          habitat: "Hoan Kiem Lake and Dong Mo Lake",
          discovered: "Unknown",
          population: "No more than 4 globally",
          description:
            "The legendary Hoan Kiem softshell turtle, a symbol tied to Vietnam's independence history.",
        },
        {
          id: "te-te",
          name: "Sunda Pangolin",
          scientificName: "Manis javanica",
          status: "CR",
          statusLabel: "Critically Endangered",
          habitat: "Lowland forests, southern Vietnam",
          discovered: "Unknown",
          population: "Rapidly declining",
          description:
            "The Sunda pangolin, among the most heavily trafficked animals in the world.",
        },
        {
          id: "vuon-den",
          name: "Northern White-cheeked Gibbon",
          scientificName: "Nomascus leucogenys",
          status: "CR",
          statusLabel: "Critically Endangered",
          habitat: "Northern Vietnam and Laos",
          discovered: "Unknown",
          population: "Estimated under 500 individuals",
          description:
            "A northern white-cheeked gibbon known for its distinctive morning song.",
        },
      ],
    },
    cta: {
      heading: "There is Still Time.",
      body: "Stand with the rangers. Support habitat restoration. Refuse to let the canopy vanish without a sound.",
      button: "Protect the Silence",
    },
    footer: {
      copyright: "© 2026 Eneden. Dedicated to the primary forests of Vietnam.",
      links: ["Scientific Data", "Privacy Policy", "Contact Agency"],
    },
    stubs: {
      details: "Details",
      map: "Map",
    },
  },
  zh: {
    metadata: {
      title: "Eneden",
      description: "一段深入越南正在消失的原始森林核心的沉浸式旅程。",
    },
    language: {
      label: "语言",
      vi: "Tiếng Việt",
      en: "English",
      zh: "中文",
    },
    nav: {
      logoAlt: "Eneden 标志",
      links: [
        { href: "#hero", label: "森林" },
        { href: "#species", label: "珍稀物种" },
        { href: "#museum", label: "红皮书" },
        { href: "#action", label: "保护" },
      ],
      learn: "了解更多",
      protect: "立即行动",
      openMenu: "打开导航菜单",
      closeMenu: "关闭导航菜单",
    },
    hero: {
      heading: "森林正在低语……告别。",
      subtitle: "一段深入越南正在消失的原始森林核心的沉浸式旅程。",
    },
    quote:
      "请仔细聆听。在现代世界的喧嚣之下，东南亚古老的肺叶正变得呼吸微弱。越南的原始森林曾是一片辽阔的翡翠之海，如今正收缩成雾与记忆中的孤岛。",
    story: {
      panels: [
        {
          id: "canopy",
          label: "开端",
          title: "树冠曾是一座家园",
          body: "森林守住水土，也守住鸟鸣、足迹和万物的呼吸。当树冠彼此相连，生命就有前行的道路，也有归来的地方。",
        },
        {
          id: "decline",
          label: "快速减少",
          title: "缺口正在扩大",
          body: "每一条新路、每一片被砍倒的树林、每一个陷阱，都会让生命的地图变小。自然不是在一瞬间消失，而是在我们眼前一天天退后。",
        },
        {
          id: "silence",
          label: "沉默",
          title: "动物退入阴影",
          body: "足迹越来越少，呼唤越来越远，曾经穿过森林的兽群只留在故事里。当栖息地被切碎，每个物种都被迫困在孤独的岛上。",
        },
        {
          id: "action",
          label: "行动",
          title: "人类可以改变方向",
          body: "保护剩下的森林，重新连接生态廊道，清除陷阱，拒绝消费野生动物，并修复受损栖息地。如果减少由人类加速，复苏也必须从人类开始。",
        },
      ],
    },
    museum: {
      badge: "越南红皮书",
      heading: "红皮书博物馆",
      description:
        "越南红皮书中的珍稀动物，每一个物种都是关于生命逐渐消失的故事。",
      comingSoon: "3D 模型即将推出",
      modelTitle: "3D 模型",
      facts: {
        habitat: "栖息地",
        discovered: "发现时间",
        population: "种群",
      },
      species: [
        {
          id: "saola",
          name: "中南大羚",
          scientificName: "Pseudoryx nghetinhensis",
          status: "CR",
          statusLabel: "极危",
          habitat: "越南和老挝的安南山脉",
          discovered: "1992",
          population: "估计少于 100 只",
          description:
            "亚洲独角兽，地球上最稀有的哺乳动物之一，首次记录于 1992 年。",
        },
        {
          id: "ca-thu-lu",
          name: "马夫鱼",
          scientificName: "Heniochus",
          status: "VU",
          statusLabel: "易危",
          habitat: "越南中部珊瑚礁",
          discovered: "未知",
          population: "数据不足",
          description: "一种珊瑚礁蝴蝶鱼，拥有醒目的长背鳍，可见于越南海域。",
        },
        {
          id: "vooc-cat-ba",
          name: "吉婆叶猴",
          scientificName: "Trachypithecus poliocephalus",
          status: "CR",
          statusLabel: "极危",
          habitat: "海防吉婆岛",
          discovered: "未知",
          population: "约 60-70 只",
          description: "地球上最稀有的灵长类之一，为吉婆岛特有物种。",
        },
        {
          id: "rua-ho-guom",
          name: "还剑湖鳖",
          scientificName: "Rafetus swinhoei",
          status: "CR",
          statusLabel: "极危",
          habitat: "还剑湖和同模湖",
          discovered: "未知",
          population: "全球不超过 4 只",
          description: "传说中的还剑湖巨鳖，是与越南独立历史相连的象征。",
        },
        {
          id: "te-te",
          name: "马来穿山甲",
          scientificName: "Manis javanica",
          status: "CR",
          statusLabel: "极危",
          habitat: "越南南部低地森林",
          discovered: "未知",
          population: "快速下降",
          description: "马来穿山甲，世界上遭非法贩运最严重的动物之一。",
        },
        {
          id: "vuon-den",
          name: "北白颊长臂猿",
          scientificName: "Nomascus leucogenys",
          status: "CR",
          statusLabel: "极危",
          habitat: "越南北部和老挝",
          discovered: "未知",
          population: "估计少于 500 只",
          description: "北白颊长臂猿，以清晨独特的鸣唱而闻名。",
        },
      ],
    },
    cta: {
      heading: "仍然来得及。",
      body: "与护林员并肩。支持栖息地修复。不要让树冠在无声中消失。",
      button: "守护这片寂静",
    },
    footer: {
      copyright: "© 2026 Eneden。献给越南的原始森林。",
      links: ["科学数据", "隐私政策", "联系我们"],
    },
    stubs: {
      details: "详情",
      map: "地图",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
