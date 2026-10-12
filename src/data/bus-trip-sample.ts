import { BUS_TRIP_DEFAULT_EVENT_CODE } from "@/data/bus-trip";
import type { BusTripSpecies } from "@/types/bus-trip";

/**
 * TEMPORARY: stands in for `busTrip/{eventCode}` until the collection is
 * published (`scripts/bus-trip-event.ts --publish`), then this file is
 * deleted. Same shape as the Firestore documents and parsed by the same
 * validators; species identity, regions and diet still come from
 * `animals/{slug}`. Copy is a draft for the team to review.
 */
export const BUS_TRIP_SAMPLE_EVENT_CODE = BUS_TRIP_DEFAULT_EVENT_CODE;

export const BUS_TRIP_SAMPLE_EVENT = {
  nameVi: "Chuyến xe Eneden",
  nameEn: "The Eneden Bus",
  opensAt: "2026-10-01T00:00:00+07:00",
  closesAt: "2026-10-28T00:00:00+07:00",
};

/** `species/{animalSlug}` documents; the doc id is the slug. */
export const BUS_TRIP_SAMPLE_SPECIES: Record<
  string,
  Omit<BusTripSpecies, "animalSlug">
> = {
  // Checked against animals/rai-ca-long-mui (dietDetails, habitatDetails,
  // mekongDistribution, threatCards, conservationTrend) and the sourced
  // cards in otter-guardian-game.ts on 2026-10-08.
  "rai-ca-long-mui": {
    enabled: true,
    version: 1,
    greetingVi:
      "Chào bạn! Tôi là rái cá lông mũi, hành khách của chuyến xe hôm nay. Bạn muốn hỏi gì về tôi nào?",
    greetingEn:
      "Hi! I'm a hairy-nosed otter, your passenger on today's bus. What would you like to ask me?",
    chat: [
      {
        // facts[0], identification card in otter-guardian-game (IUCN OSG 2001)
        id: "name",
        questionVi: "Sao bạn lại tên là rái cá lông mũi?",
        questionEn: "Why are you called the hairy-nosed otter?",
        answerVi:
          "Vì da mũi của tôi phủ một lớp lông ngắn, còn họ hàng như rái cá vuốt bé thì có mũi trơn. Tên khoa học của tôi là Lutra sumatrana.",
        answerEn:
          "Because the pad of my nose is covered in short hair, while relatives like the small-clawed otter have a bare nose. My scientific name is Lutra sumatrana.",
      },
      {
        // habitatDetails
        id: "home",
        questionVi: "Nhà bạn ở đâu?",
        questionEn: "Where do you live?",
        answerVi:
          "Tôi sống ở đầm lầy nước ngọt, rừng tràm và rừng ngập nước. Kênh rạch tự nhiên là đường tôi đi lại và săn mồi.",
        answerEn:
          "I live in freshwater swamps, cajuput forests and flooded forests. Natural canals are the corridors where I travel and hunt.",
      },
      {
        // mekongDistribution (Kiên Giang merged into An Giang in 2025)
        id: "where",
        questionVi: "Ở miền Tây, người ta từng gặp bạn ở đâu?",
        questionEn: "Where in the Mekong Delta have people seen you?",
        answerVi:
          "Ở Cà Mau (U Minh Hạ), ở An Giang (U Minh Thượng, quanh Long Xuyên) và vài lần trước đây ở Cần Thơ.",
        answerEn:
          "In Ca Mau (U Minh Ha), in An Giang (U Minh Thuong, around Long Xuyen) and a few times in the past in Can Tho.",
      },
      {
        // dietDetails; fish-scale droppings card (IUCN OSG 2001)
        id: "food",
        questionVi: "Bạn thích ăn gì?",
        questionEn: "What do you like to eat?",
        answerVi:
          "Món chính của tôi là cá nước ngọt nhỏ và vừa. Tôi cũng ăn tôm, cua, ếch và nhái. Tôi săn vào ban đêm, lúc bình minh và hoàng hôn.",
        answerEn:
          "Mostly small and medium-sized freshwater fish. I also eat shrimp, crabs, frogs and toads. I hunt at night, at dawn and at dusk.",
      },
      {
        // threatCards; status card (IUCN OSG Bulletin 2020); conservationTrend
        id: "danger",
        questionVi: "Vì sao loài bạn đang nguy cấp?",
        questionEn: "Why is your species endangered?",
        answerVi:
          "Rừng tràm bị phá, đầm lầy bị san lấp, nước bị ô nhiễm, và chúng tôi bị săn bắt, buôn bán làm thú cưng. Từ năm 2014, IUCN xếp loài tôi vào nhóm Nguy cấp và số lượng vẫn đang giảm.",
        answerEn:
          "Cajuput forests are cleared, swamps filled in and water polluted, and we are hunted and traded as pets. Since 2014 the IUCN has listed my species as Endangered, and our numbers are still falling.",
      },
      {
        // the pledges (PLEDGE_IDS) and the pet-trade card
        id: "help",
        questionVi: "Mình có thể giúp bạn thế nào?",
        questionEn: "How can I help you?",
        answerVi:
          "Đừng mua hay nuôi rái cá làm thú cưng, đừng xả rác xuống kênh rạch. Nếu thấy bẫy hay rái cá bị rao bán, hãy báo cho kiểm lâm nhé!",
        answerEn:
          "Don't buy or keep otters as pets, and don't throw litter into canals. If you see traps or otters for sale, please tell the rangers!",
      },
    ],
    sprites: {},
    items: [
      {
        id: "freshwater-fish",
        nameVi: "Cá nước ngọt",
        nameEn: "Freshwater fish",
        kind: "food",
      },
      { id: "shrimp", nameVi: "Tôm", nameEn: "Shrimp", kind: "food" },
      { id: "crab", nameVi: "Cua", nameEn: "Crab", kind: "food" },
      { id: "frog", nameVi: "Ếch", nameEn: "Frog", kind: "food" },
      {
        id: "fried-fish-ball",
        nameVi: "Cá viên chiên",
        nameEn: "Fried fish balls",
        kind: "wrong-food",
      },
      {
        id: "dried-squid",
        nameVi: "Khô mực",
        nameEn: "Dried squid",
        kind: "wrong-food",
      },
      { id: "bread", nameVi: "Bánh mì", nameEn: "Bread", kind: "wrong-food" },
      {
        id: "plastic-bottle",
        nameVi: "Chai nhựa",
        nameEn: "Plastic bottle",
        kind: "trash",
      },
      {
        id: "plastic-bag",
        nameVi: "Túi nilon",
        nameEn: "Plastic bag",
        kind: "trash",
      },
      { id: "can", nameVi: "Lon nước", nameEn: "Drink can", kind: "trash" },
      { id: "pothole", nameVi: "Ổ gà", nameEn: "Pothole", kind: "obstacle" },
      {
        id: "motorbike",
        nameVi: "Xe máy",
        nameEn: "Motorbike",
        kind: "obstacle",
      },
      {
        id: "fallen-crate",
        nameVi: "Thùng hàng rơi",
        nameEn: "Fallen crate",
        kind: "obstacle",
      },
    ],
  },
};
