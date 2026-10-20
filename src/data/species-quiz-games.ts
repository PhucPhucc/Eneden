import type { AnimalGame } from "@/types/game";

/**
 * Quiz and matching games for species that had no playable game. Written from
 * each species' research fields in Firestore; published to `animals/{slug}.games`
 * by `scripts/publish-species-games.ts` (and `publish-new-species.ts` for the
 * October 2026 birds). After that, editors change them in FireCMS.
 */

interface QuizOption {
  textVi: string;
  textEn: string;
  correct: boolean;
}

interface QuizQuestion {
  questionVi: string;
  questionEn: string;
  options: QuizOption[];
  factRevealVi: string;
  factRevealEn: string;
}

interface MatchingPair {
  leftVi: string;
  leftEn: string;
  rightVi: string;
  rightEn: string;
}

interface SpeciesGameContent {
  nameVi: string;
  nameEn: string;
  questions: QuizQuestion[];
  pairs: MatchingPair[];
}

export const SPECIES_QUIZ_ID = "species-quiz";
export const SPECIES_MATCHING_ID = "species-matching";

/** A wrong answer. */
const no = (textVi: string, textEn: string): QuizOption => ({
  textVi,
  textEn,
  correct: false,
});

/** The right answer. */
const yes = (textVi: string, textEn: string): QuizOption => ({
  textVi,
  textEn,
  correct: true,
});

const CONTENT: Record<string, SpeciesGameContent> = {
  "bo-nong-chan-xam": {
    nameVi: "Bồ nông chân xám",
    nameEn: "Spot-billed Pelican",
    questions: [
      {
        questionVi:
          "Bồ nông chân xám dùng bộ phận nào như một chiếc vợt để bắt cá?",
        questionEn:
          "Which body part does the Spot-billed Pelican use like a net to catch fish?",
        options: [
          no("Đôi cánh", "Its wings"),
          yes("Túi da dưới mỏ", "The skin pouch under its bill"),
          no("Bàn chân", "Its feet"),
          no("Chiếc đuôi", "Its tail"),
        ],
        factRevealVi:
          "Bồ nông xúc cả cá và nước vào túi họng, đẩy nước ra rồi giữ lại con mồi. Túi có thể chứa tới vài lít nước.",
        factRevealEn:
          "The pelican scoops fish and water into its throat pouch, pushes the water out and keeps the prey. The pouch can hold several litres.",
      },
      {
        questionVi: "Sải cánh của Bồ nông chân xám dài khoảng bao nhiêu?",
        questionEn: "About how wide is a Spot-billed Pelican's wingspan?",
        options: [
          no("Khoảng 50 cm", "About 50 cm"),
          no("Khoảng 1 mét", "About 1 metre"),
          yes("Khoảng 2–2,5 mét", "About 2–2.5 metres"),
        ],
        factRevealVi:
          "Sải cánh 2–2,5 mét rộng hơn chiều cao của phần lớn người trưởng thành, giúp chúng lượn hàng giờ mà ít phải đập cánh.",
        factRevealEn:
          "A 2–2.5 m wingspan is wider than most adults are tall, letting it glide for hours with few wingbeats.",
      },
      {
        questionVi: "Bồ nông chân xám thường săn cá theo cách nào?",
        questionEn: "How do Spot-billed Pelicans often hunt fish?",
        options: [
          yes(
            "Theo nhóm, cùng dồn đàn cá vào vùng nước cạn",
            "In groups, herding fish into shallow water",
          ),
          no("Lặn sâu xuống đáy sông", "Diving to the riverbed"),
          no(
            "Đứng trên cây chờ cá nhảy lên",
            "Waiting in trees for fish to jump",
          ),
        ],
        factRevealVi:
          "Săn theo nhóm giúp chúng tiết kiệm năng lượng và bắt được nhiều cá hơn hẳn so với săn đơn lẻ.",
        factRevealEn:
          "Hunting together saves energy and catches far more fish than hunting alone.",
      },
      {
        questionVi: "Khi bay theo đàn, bồ nông thường xếp thành đội hình gì?",
        questionEn: "What formation do pelicans often fly in as a flock?",
        options: [
          no("Vòng tròn", "A circle"),
          no("Hình vuông", "A square"),
          yes("Hàng dài hoặc chữ V", "A line or a V"),
        ],
        factRevealVi:
          "Bay theo chữ V giúp cả đàn giảm sức cản của gió và tiết kiệm năng lượng.",
        factRevealEn:
          "Flying in a V cuts wind resistance and saves energy for the whole flock.",
      },
      {
        questionVi: "Bồ nông con được bố mẹ nuôi bằng gì?",
        questionEn: "What do pelican parents feed their chicks?",
        options: [
          no("Mật hoa", "Nectar"),
          yes(
            "Thức ăn dự trữ trong túi họng của bố mẹ",
            "Food stored in the parents' throat pouch",
          ),
          no("Hạt lúa khô", "Dry rice grains"),
        ],
        factRevealVi:
          "Cả chim bố và chim mẹ cùng chăm con; chim non chỉ rời tổ sau nhiều tuần tuổi.",
        factRevealEn:
          "Both parents raise the chicks, which leave the nest only after several weeks.",
      },
    ],
    pairs: [
      {
        leftVi: "Túi da dưới mỏ",
        leftEn: "Throat pouch",
        rightVi: "Xúc cá cùng nước như một chiếc vợt",
        rightEn: "Scoops up fish and water like a net",
      },
      {
        leftVi: "Sải cánh 2–2,5 m",
        leftEn: "2–2.5 m wingspan",
        rightVi: "Lượn hàng giờ mà ít phải đập cánh",
        rightEn: "Glides for hours with few wingbeats",
      },
      {
        leftVi: "Đội hình chữ V",
        leftEn: "V formation",
        rightVi: "Giảm sức cản của gió khi bay theo đàn",
        rightEn: "Cuts wind resistance in flight",
      },
      {
        leftVi: "Săn mồi theo nhóm",
        leftEn: "Group hunting",
        rightVi: "Dồn đàn cá vào vùng nước cạn",
        rightEn: "Herds fish into shallow water",
      },
      {
        leftVi: "Cây cao gần nước",
        leftEn: "Tall trees near water",
        rightVi: "Nơi cả đàn làm tổ",
        rightEn: "Where the colony nests",
      },
    ],
  },

  "co-oc": {
    nameVi: "Cò ốc",
    nameEn: "Asian Openbill",
    questions: [
      {
        questionVi: "Chiếc mỏ của Cò ốc có gì đặc biệt?",
        questionEn: "What is special about the Asian Openbill's bill?",
        options: [
          no("Có răng nhỏ", "It has tiny teeth"),
          no("Ngắn như mỏ chim sẻ", "It is short like a sparrow's"),
          yes(
            "Có khe hở giữa mỏ trên và mỏ dưới",
            "There is a gap between the upper and lower bill",
          ),
          no("Có túi da lớn bên dưới", "It has a big pouch underneath"),
        ],
        factRevealVi:
          "Khe hở này giúp Cò ốc kẹp chặt, tách vỏ và lấy thịt ốc dễ dàng — vì thế tên tiếng Anh là Openbill, “mỏ hở”.",
        factRevealEn:
          "The gap helps it grip snails and pull them from their shells — hence the English name Openbill.",
      },
      {
        questionVi: "Món ăn chính của Cò ốc là gì?",
        questionEn: "What is the Asian Openbill's main food?",
        options: [
          yes(
            "Ốc bươu và các loài ốc nước ngọt",
            "Apple snails and other freshwater snails",
          ),
          no("Trái cây chín", "Ripe fruit"),
          no("Hạt lúa", "Rice grains"),
        ],
        factRevealVi:
          "Ngoài ốc, Cò ốc còn ăn trai, cua, cá nhỏ, ếch nhái và côn trùng thủy sinh.",
        factRevealEn:
          "Besides snails it also eats mussels, crabs, small fish, frogs and aquatic insects.",
      },
      {
        questionVi:
          "Vì sao nông dân miền Tây xem Cò ốc như “người bảo vệ mùa màng”?",
        questionEn:
          "Why do Mekong farmers see the Asian Openbill as a crop guardian?",
        options: [
          no("Vì chúng gieo hạt lúa", "It sows rice seeds"),
          yes(
            "Vì chúng ăn ốc bươu vàng hại lúa",
            "It eats the golden apple snails that damage rice",
          ),
          no("Vì chúng đuổi chuột", "It chases away rats"),
        ],
        factRevealVi:
          "Một đàn Cò ốc có thể ăn hàng trăm con ốc bươu vàng mỗi ngày, giúp bảo vệ lúa mà không cần thuốc hóa học.",
        factRevealEn:
          "A flock can eat hundreds of golden apple snails a day, protecting rice without chemicals.",
      },
      {
        questionVi: "Cò ốc làm tổ như thế nào?",
        questionEn: "How do Asian Openbills nest?",
        options: [
          no("Đơn lẻ trong hang đất", "Alone in burrows"),
          no("Trên mặt nước", "On the water surface"),
          yes(
            "Theo đàn lớn trên cây cao gần nước",
            "In big colonies in tall trees near water",
          ),
        ],
        factRevealVi:
          "Một khu làm tổ có thể có hàng trăm đến hàng nghìn tổ; cả chim bố và mẹ cùng ấp trứng và nuôi con.",
        factRevealEn:
          "A colony can hold hundreds to thousands of nests, and both parents incubate and raise the young.",
      },
      {
        questionVi:
          "Ở miền Tây, đàn Cò ốc thường xuất hiện nhiều nhất vào lúc nào?",
        questionEn:
          "When are Asian Openbill flocks most common in the Mekong Delta?",
        options: [
          no("Giữa mùa khô hạn nhất", "At the height of the dry season"),
          yes("Mùa mưa và mùa nước nổi", "The rainy and flood seasons"),
          no("Chỉ vào ban đêm", "Only at night"),
        ],
        factRevealVi:
          "Khi nước dâng, đồng ruộng đầy ốc, cá và sinh vật thủy sinh — đàn Cò ốc là hình ảnh đặc trưng của mùa nước nổi.",
        factRevealEn:
          "When the water rises the fields fill with snails, fish and other prey — openbill flocks are a hallmark of the flood season.",
      },
    ],
    pairs: [
      {
        leftVi: "Khe hở trên mỏ",
        leftEn: "Gap in the bill",
        rightVi: "Kẹp và tách thịt ốc khỏi vỏ",
        rightEn: "Grips snails and pulls them from shells",
      },
      {
        leftVi: "Ốc bươu vàng",
        leftEn: "Golden apple snail",
        rightVi: "Món khoái khẩu, cũng là loài hại lúa",
        rightEn: "Favourite food and a rice pest",
      },
      {
        leftVi: "Làm tổ theo đàn",
        leftEn: "Colonial nesting",
        rightVi: "Hàng trăm đến hàng nghìn tổ một mùa",
        rightEn: "Hundreds to thousands of nests a season",
      },
      {
        leftVi: "Mùa nước nổi",
        leftEn: "Flood season",
        rightVi: "Lúc đồng ruộng đầy thức ăn cho Cò ốc",
        rightEn: "When the fields are full of food",
      },
      {
        leftVi: "Cánh đen ánh xanh",
        leftEn: "Glossy black wings",
        rightVi: "Tương phản với bộ lông trắng xám",
        rightEn: "Contrast with the grey-white body",
      },
    ],
  },

  "dieu-lua": {
    nameVi: "Diều lửa",
    nameEn: "Brahminy Kite",
    questions: [
      {
        questionVi: "Đặc điểm nào giúp nhận ra Diều lửa dễ nhất?",
        questionEn: "What makes the Brahminy Kite easiest to recognise?",
        options: [
          no("Toàn thân đen tuyền", "An all-black body"),
          yes(
            "Đầu và ngực trắng, thân nâu đỏ",
            "A white head and breast with a chestnut body",
          ),
          no("Mỏ dài cong xuống", "A long down-curved bill"),
          no("Đuôi chẻ đôi rất sâu", "A deeply forked tail"),
        ],
        factRevealVi:
          "Sự tương phản giữa đầu trắng và thân nâu đỏ khiến diều lửa dễ phân biệt ngay cả khi đang bay trên nền trời.",
        factRevealEn:
          "The contrast between white head and chestnut body makes it easy to tell apart even in flight.",
      },
      {
        questionVi: "Diều lửa thuộc nhóm chim nào?",
        questionEn: "What kind of bird is the Brahminy Kite?",
        options: [
          no("Chim hút mật", "A nectar-feeding bird"),
          no("Chim nước ăn hạt", "A seed-eating waterbird"),
          yes("Chim săn mồi", "A bird of prey"),
        ],
        factRevealVi:
          "Diều lửa là chim săn mồi cỡ trung bình, dài khoảng 43–50 cm.",
        factRevealEn: "It is a medium-sized bird of prey, about 43–50 cm long.",
      },
      {
        questionVi: "Diều lửa thường kiếm ăn ở đâu?",
        questionEn: "Where does the Brahminy Kite usually hunt?",
        options: [
          yes(
            "Gần sông, hồ, ruộng ngập và ven biển",
            "Near rivers, lakes, flooded fields and coasts",
          ),
          no("Trên núi tuyết", "On snowy mountains"),
          no("Trong hang động tối", "In dark caves"),
        ],
        factRevealVi:
          "Những nơi gần nước có nhiều cá, cua, ếch và động vật nhỏ — thức ăn quen thuộc của diều lửa.",
        factRevealEn:
          "Places near water are full of fish, crabs, frogs and small animals — its usual food.",
      },
      {
        questionVi: "Ngoài săn con mồi sống, Diều lửa còn ăn gì?",
        questionEn: "Besides live prey, what else does the Brahminy Kite eat?",
        options: [
          no("Lá cây non", "Young leaves"),
          yes("Xác động vật và thức ăn thải", "Carrion and scraps"),
          no("Mật hoa", "Nectar"),
        ],
        factRevealVi:
          "Ăn xác động vật giúp diều lửa “dọn dẹp” môi trường, loại bỏ bớt vật chất hữu cơ.",
        factRevealEn:
          "Eating carrion makes it a clean-up crew, removing dead organic matter.",
      },
      {
        questionVi: "Tại Việt Nam, Diều lửa được quản lý thế nào?",
        questionEn: "How is the Brahminy Kite protected in Vietnam?",
        options: [
          no(
            "Là vật nuôi, mua bán tự do",
            "It is a pet that can be traded freely",
          ),
          no("Là loài gây hại cần diệt trừ", "It is a pest to be removed"),
          yes(
            "Thuộc Nhóm IIB và Phụ lục II CITES, cần được bảo vệ",
            "It is in Group IIB and CITES Appendix II, so it is protected",
          ),
        ],
        factRevealVi:
          "Tháng 7/2026, một người dân ở phường Cái Vồn, Vĩnh Long đã giao nộp một cá thể diều lửa cho công an sau khi biết đây là động vật hoang dã cần bảo vệ.",
        factRevealEn:
          "In July 2026 a resident of Cai Von ward, Vinh Long, handed a Brahminy Kite to the police after learning it is protected wildlife.",
      },
    ],
    pairs: [
      {
        leftVi: "Đầu trắng, thân nâu đỏ",
        leftEn: "White head, chestnut body",
        rightVi: "Dễ nhận ra khi bay trên nền trời",
        rightEn: "Easy to spot against the sky",
      },
      {
        leftVi: "Cá, cua, ếch",
        leftEn: "Fish, crabs, frogs",
        rightVi: "Con mồi quen thuộc ở vùng ngập nước",
        rightEn: "Common prey in wetlands",
      },
      {
        leftVi: "Ăn xác động vật",
        leftEn: "Eating carrion",
        rightVi: "Dọn dẹp chất hữu cơ trong môi trường",
        rightEn: "Cleans up dead organic matter",
      },
      {
        leftVi: "Đuôi tròn",
        leftEn: "Rounded tail",
        rightVi: "Không chẻ sâu như một số loài diều khác",
        rightEn: "Not deeply forked like some kites",
      },
      {
        leftVi: "Phụ lục II CITES",
        leftEn: "CITES Appendix II",
        rightVi: "Buôn bán quốc tế bị kiểm soát",
        rightEn: "International trade is controlled",
      },
    ],
  },

  "quam-den": {
    nameVi: "Quắm đen",
    nameEn: "Glossy Ibis",
    questions: [
      {
        questionVi: "Từ “Glossy” trong tên tiếng Anh Glossy Ibis nghĩa là gì?",
        questionEn: "Why is it called the “Glossy” Ibis?",
        options: [
          no("To lớn", "Because it is huge"),
          yes(
            "Bóng, óng ánh — như bộ lông của nó",
            "Its feathers are shiny and iridescent",
          ),
          no("Ồn ào", "Because it is noisy"),
          no("Nhanh nhẹn", "Because it is fast"),
        ],
        factRevealVi:
          "Nhìn từ xa Quắm đen gần như đen, nhưng dưới ánh sáng bộ lông phản chiếu xanh lục, tím và ánh đồng.",
        factRevealEn:
          "From afar it looks almost black, but in the light its feathers flash green, purple and bronze.",
      },
      {
        questionVi: "Quắm đen tìm thức ăn bằng cách nào?",
        questionEn: "How does the Glossy Ibis find food?",
        options: [
          no("Lặn sâu xuống nước", "Diving deep underwater"),
          no("Bắt côn trùng giữa không trung", "Catching insects in mid-air"),
          yes(
            "Dùng mỏ dài cong thăm dò bùn và đất ẩm",
            "Probing mud and damp soil with its long curved bill",
          ),
        ],
        factRevealVi:
          "Quắm đen có thể phát hiện con mồi ẩn trong bùn mà không cần nhìn thấy trực tiếp.",
        factRevealEn: "It can find prey hidden in the mud without seeing it.",
      },
      {
        questionVi: "Quắm đen ăn gì?",
        questionEn: "What does the Glossy Ibis eat?",
        options: [
          yes(
            "Côn trùng, giáp xác, ốc và cá nhỏ",
            "Insects, crustaceans, snails and small fish",
          ),
          no("Trái cây chín", "Ripe fruit"),
          no("Lá cây rừng", "Forest leaves"),
        ],
        factRevealVi:
          "Ếch nhái và nhiều sinh vật nhỏ sống trong bùn cũng nằm trong thực đơn của Quắm đen.",
        factRevealEn:
          "Frogs and many small mud-dwelling creatures are on the menu too.",
      },
      {
        questionVi: "Đôi chân dài giúp Quắm đen điều gì?",
        questionEn: "How do long legs help the Glossy Ibis?",
        options: [
          no("Chạy thật nhanh trên cát", "Running fast on sand"),
          yes(
            "Lội vùng nước nông và bùn lầy",
            "Wading through shallow water and mud",
          ),
          no("Leo cây", "Climbing trees"),
        ],
        factRevealVi:
          "Quắm đen gắn liền với vùng nước nông, bùn và thảm thực vật của đất ngập nước.",
        factRevealEn:
          "It is tied to the shallow water, mud and plants of wetlands.",
      },
      {
        questionVi: "Ở Đồng bằng sông Cửu Long, Quắm đen được ghi nhận ở đâu?",
        questionEn:
          "Where has the Glossy Ibis been recorded in the Mekong Delta?",
        options: [
          no("Đỉnh núi Bà Đen", "The top of Ba Den Mountain"),
          no("Ngoài khơi Biển Đông", "Far out in the East Sea"),
          yes(
            "Vườn chim Hai Chìa, Vĩnh Long",
            "Hai Chia bird garden, Vinh Long",
          ),
        ],
        factRevealVi:
          "Vườn chim Hai Chìa ở xã Trà Côn là nơi trú ngụ của nhiều loài chim nước, trong đó có Quắm đen.",
        factRevealEn:
          "Hai Chia bird garden in Tra Con commune shelters many waterbirds, including the Glossy Ibis.",
      },
    ],
    pairs: [
      {
        leftVi: "Mỏ dài cong",
        leftEn: "Long curved bill",
        rightVi: "Thăm dò bùn tìm con mồi ẩn",
        rightEn: "Probes mud for hidden prey",
      },
      {
        leftVi: "Lông ánh kim",
        leftEn: "Iridescent plumage",
        rightVi: "Phản chiếu xanh lục và tím dưới nắng",
        rightEn: "Flashes green and purple in sunlight",
      },
      {
        leftVi: "Chân dài",
        leftEn: "Long legs",
        rightVi: "Lội vùng nước nông và bùn lầy",
        rightEn: "Wade through shallows and mud",
      },
      {
        leftVi: "Sống theo đàn",
        leftEn: "Flocking",
        rightVi: "Cùng nhau kiếm ăn ngoài mùa sinh sản",
        rightEn: "Feeds together outside the breeding season",
      },
      {
        leftVi: "Chỉ thị môi trường",
        leftEn: "Environmental indicator",
        rightVi: "Cho biết tình trạng của đất ngập nước",
        rightEn: "Reveals the health of wetlands",
      },
    ],
  },

  "rua-hop-lung-den": {
    nameVi: "Rùa hộp lưng đen",
    nameEn: "Southeast Asian Box Turtle",
    questions: [
      {
        questionVi: "Điều gì giúp rùa hộp “đóng kín” cơ thể như một chiếc hộp?",
        questionEn: "What lets the box turtle seal itself in like a box?",
        options: [
          no("Mai mềm như da", "A soft, leathery shell"),
          yes("Phần yếm có bản lề", "A hinged plastron (belly shell)"),
          no("Chiếc đuôi dài", "A long tail"),
        ],
        factRevealVi:
          "Không chỉ rụt đầu vào mai, rùa hộp còn khép được yếm lại nên được bảo vệ tốt hơn trước kẻ săn mồi.",
        factRevealEn:
          "It does not just pull its head in — it can close its plastron too, staying better protected from predators.",
      },
      {
        questionVi: "Đầu của Rùa hộp lưng đen có dấu hiệu gì?",
        questionEn: "What marks the head of a Southeast Asian Box Turtle?",
        options: [
          no("Một chiếc sừng nhỏ", "A small horn"),
          no("Mào đỏ", "A red crest"),
          yes("Các sọc vàng", "Yellow stripes"),
        ],
        factRevealVi:
          "Một sọc vàng chạy từ mõm qua phía trên mắt về phía cổ, cùng các sọc khác ở hai bên đầu.",
        factRevealEn:
          "One yellow stripe runs from the snout over the eye to the neck, with more along the sides of the head.",
      },
      {
        questionVi: "Rùa hộp lưng đen đang ở mức đe dọa nào?",
        questionEn: "How threatened is the Southeast Asian Box Turtle?",
        options: [
          yes("Nguy cấp (EN)", "Endangered (EN)"),
          no("Ít quan tâm (LC)", "Least Concern (LC)"),
          no("Đã tuyệt chủng", "Extinct"),
        ],
        factRevealVi:
          "Loài được xếp Nguy cấp theo IUCN và Sách Đỏ Việt Nam 2024, chủ yếu do mất sinh cảnh và bị khai thác để buôn bán.",
        factRevealEn:
          "It is Endangered on the IUCN Red List and in Vietnam's 2024 Red Book, mainly because of habitat loss and collection for trade.",
      },
      {
        questionVi: "Rùa hộp lưng đen sống ở đâu?",
        questionEn: "Where does the Southeast Asian Box Turtle live?",
        options: [
          no("Chỉ ngoài biển khơi", "Only in the open sea"),
          yes(
            "Giữa ao, đầm lầy, kênh rạch và đất ẩm",
            "Between ponds, marshes, canals and damp ground",
          ),
          no("Trên núi cao khô ráo", "On dry, high mountains"),
        ],
        factRevealVi:
          "Chúng không chỉ sống dưới nước mà còn tận dụng cả những vùng đất ẩm trên cạn.",
        factRevealEn:
          "It does not live only in water — it also uses damp land.",
      },
      {
        questionVi: "Sau khi nở, rùa con được chăm sóc thế nào?",
        questionEn: "How are hatchlings cared for?",
        options: [
          no(
            "Được rùa mẹ cõng trên lưng",
            "The mother carries them on her back",
          ),
          no("Được bố mẹ mớm mồi", "Both parents feed them"),
          yes("Tự lập, không cần bố mẹ", "They fend for themselves"),
        ],
        factRevealVi:
          "Rùa mẹ đẻ khoảng 2–5 trứng hình bầu dục ở đất mềm, khoảng tháng 4–6; rùa con tự lớn lên sau khi nở.",
        factRevealEn:
          "Females lay about 2–5 oval eggs in soft ground around April–June, and the young grow up on their own.",
      },
    ],
    pairs: [
      {
        leftVi: "Yếm có bản lề",
        leftEn: "Hinged plastron",
        rightVi: "Khép kín cơ thể để tự vệ",
        rightEn: "Seals the body shut for defence",
      },
      {
        leftVi: "Sọc vàng trên đầu",
        leftEn: "Yellow head stripes",
        rightVi: "Dấu hiệu nhận dạng của loài",
        rightEn: "The species' tell-tale mark",
      },
      {
        leftVi: "Ăn tạp",
        leftEn: "Omnivore",
        rightVi: "Thực vật thủy sinh, giun, ốc và tôm nhỏ",
        rightEn: "Water plants, worms, snails and small shrimp",
      },
      {
        leftVi: "Mai hình vòm",
        leftEn: "Domed shell",
        rightVi: "Bộ giáp nhẵn màu xám đen",
        rightEn: "Smooth dark-grey armour",
      },
      {
        leftVi: "Buôn bán trái phép",
        leftEn: "Illegal trade",
        rightVi: "Một nguyên nhân chính khiến loài suy giảm",
        rightEn: "A main cause of its decline",
      },
    ],
  },

  "doi-ngua-lon": {
    nameVi: "Dơi ngựa lớn",
    nameEn: "Large Flying Fox",
    questions: [
      {
        questionVi:
          "Điều gì khiến dơi ngựa lớn khác với phần lớn các loài dơi khác?",
        questionEn:
          "What makes the large flying fox different from most other bats?",
        options: [
          no("Chúng chỉ ăn côn trùng", "It only eats insects"),
          no("Chúng sống dưới nước", "It lives underwater"),
          yes(
            "Chúng định hướng chủ yếu bằng thị giác và khứu giác thay vì sóng âm",
            "It finds its way mainly by sight and smell rather than echolocation",
          ),
          no("Chúng không biết bay", "It cannot fly"),
        ],
        factRevealVi:
          "Đôi mắt to và khứu giác nhạy giúp dơi ngựa lớn tìm cây có quả chín hoặc hoa nở trong đêm.",
        factRevealEn:
          "Big eyes and a keen nose let it find trees with ripe fruit or open flowers at night.",
      },
      {
        questionVi: "Dơi ngựa lớn ăn gì?",
        questionEn: "What does the large flying fox eat?",
        options: [
          no("Máu động vật", "Animal blood"),
          yes(
            "Trái cây chín, mật hoa và phấn hoa",
            "Ripe fruit, nectar and pollen",
          ),
          no("Cá dưới sông", "Fish from rivers"),
        ],
        factRevealVi:
          "Chỉ có 3 loài dơi hút máu trong hơn 1.400 loài dơi trên thế giới, và dơi ngựa lớn không nằm trong số đó.",
        factRevealEn:
          "Only 3 of the world's 1,400-plus bat species drink blood, and the flying fox is not one of them.",
      },
      {
        questionVi: "Sải cánh của dơi ngựa lớn dài khoảng bao nhiêu?",
        questionEn: "About how wide is the large flying fox's wingspan?",
        options: [
          no("Khoảng 30 cm", "About 30 cm"),
          yes("Khoảng 1,2–1,5 mét", "About 1.2–1.5 metres"),
          no("Khoảng 3 mét", "About 3 metres"),
        ],
        factRevealVi:
          "Sải cánh này gần bằng chiều cao của một em bé 6–7 tuổi, vậy mà chúng vẫn bay hàng chục kilomet mỗi đêm.",
        factRevealEn:
          "That is about the height of a 6–7-year-old child, yet it still flies dozens of kilometres a night.",
      },
      {
        questionVi:
          "Vì sao dơi ngựa lớn được gọi là “người làm vườn của rừng nhiệt đới”?",
        questionEn:
          "Why is the large flying fox called the gardener of the tropical forest?",
        options: [
          yes(
            "Chúng phát tán hạt giống đi rất xa",
            "It spreads seeds over long distances",
          ),
          no("Chúng đào đất trồng cây", "It digs soil to plant trees"),
          no("Chúng tỉa cành cây", "It prunes branches"),
        ],
        factRevealVi:
          "Sau khi ăn quả, chúng thả hạt cách xa hàng chục kilomet, giúp rừng tái sinh sau cháy hoặc khai thác.",
        factRevealEn:
          "After eating fruit it drops seeds tens of kilometres away, helping forests regrow after fire or logging.",
      },
      {
        questionVi: "Mỗi lứa, dơi ngựa lớn mẹ sinh mấy con?",
        questionEn:
          "How many young does a large flying fox mother have per litter?",
        options: [yes("1 con", "1"), no("3 con", "3"), no("10 con", "10")],
        factRevealVi:
          "Dơi mẹ mang thai khoảng 5–6 tháng và mang con theo khi bay trong giai đoạn đầu — vì sinh sản chậm nên quần thể khó phục hồi.",
        factRevealEn:
          "Mothers are pregnant for about 5–6 months and carry the pup in flight at first — slow breeding makes populations slow to recover.",
      },
    ],
    pairs: [
      {
        leftVi: "Đôi mắt to",
        leftEn: "Big eyes",
        rightVi: "Tìm cây có quả chín trong đêm",
        rightEn: "Find fruiting trees at night",
      },
      {
        leftVi: "Sải cánh 1,2–1,5 m",
        leftEn: "1.2–1.5 m wingspan",
        rightVi: "Một trong những loài dơi lớn nhất thế giới",
        rightEn: "One of the world's largest bats",
      },
      {
        leftVi: "Ăn trái cây",
        leftEn: "Eating fruit",
        rightVi: "Phát tán hạt giống, tái sinh rừng",
        rightEn: "Spreads seeds and regrows forests",
      },
      {
        leftVi: "Chùa Dơi",
        leftEn: "Bat Pagoda",
        rightVi: "Nơi nghỉ ngơi nổi tiếng ở Sóc Trăng",
        rightEn: "Famous roost in Soc Trang",
      },
      {
        leftVi: "Năm 2022",
        leftEn: "2022",
        rightVi: "IUCN nâng mức đánh giá lên Nguy cấp",
        rightEn: "IUCN uplisted it to Endangered",
      },
    ],
  },

  "rua-rang": {
    nameVi: "Rùa răng",
    nameEn: "Yellow-headed Temple Turtle",
    questions: [
      {
        questionVi: "Rùa răng thường sống ở môi trường nào?",
        questionEn:
          "What kind of habitat does the Yellow-headed Temple Turtle live in?",
        options: [
          no("Sa mạc", "Desert"),
          no("Biển khơi", "The open sea"),
          yes(
            "Ao, hồ, đầm lầy và kênh rạch nước ngọt",
            "Freshwater ponds, lakes, marshes and canals",
          ),
          no("Rừng núi cao", "High mountain forest"),
        ],
        factRevealVi:
          "Rùa răng phụ thuộc vào những vùng đất ngập nước khỏe mạnh để kiếm ăn, trú ẩn và sinh sản.",
        factRevealEn:
          "It depends on healthy wetlands to feed, shelter and breed.",
      },
      {
        questionVi: "Rùa răng có răng thật không?",
        questionEn: "Does the temple turtle really have teeth?",
        options: [
          no("Có, răng giống động vật có vú", "Yes, like a mammal's"),
          yes(
            "Không, mép hàm có gờ sắc giống răng",
            "No, its jaw edges have sharp, tooth-like ridges",
          ),
          no("Có, răng nanh có nọc độc", "Yes, venomous fangs"),
        ],
        factRevealVi:
          "Như mọi loài rùa hiện đại, rùa răng không có răng; gờ hàm sắc giúp nghiền ốc và thực vật thủy sinh.",
        factRevealEn:
          "Like all modern turtles it has no teeth; sharp jaw ridges crush snails and water plants.",
      },
      {
        questionVi: "Vì sao rùa răng hay leo lên khúc gỗ để phơi nắng?",
        questionEn: "Why does the temple turtle climb onto logs to bask?",
        options: [
          no("Để rình bắt chim", "To ambush birds"),
          yes(
            "Để điều hòa thân nhiệt và hạn chế ký sinh trùng trên mai",
            "To warm up and keep parasites off its shell",
          ),
          no("Để đẻ trứng", "To lay eggs"),
        ],
        factRevealVi:
          "Một con rùa có thể nằm yên hàng giờ dưới ánh nắng mặt trời.",
        factRevealEn: "A turtle can lie still in the sun for hours.",
      },
      {
        questionVi: "IUCN hiện xếp rùa răng ở mức nào?",
        questionEn: "How does the IUCN currently list the temple turtle?",
        options: [
          no("Ít quan tâm (LC)", "Least Concern (LC)"),
          no("Đã tuyệt chủng (EX)", "Extinct (EX)"),
          yes("Cực kỳ nguy cấp (CR)", "Critically Endangered (CR)"),
        ],
        factRevealVi:
          "Kích thước lớn và giá trị thương mại khiến rùa răng bị săn bắt và buôn bán trong nhiều năm.",
        factRevealEn:
          "Its large size and market value made it a target for hunting and trade for years.",
      },
      {
        questionVi: "Điều gì giúp rùa răng bơi linh hoạt?",
        questionEn: "What helps the temple turtle swim so well?",
        options: [
          yes("Chân có màng bơi", "Webbed feet"),
          no("Vây giống cá", "Fish-like fins"),
          no("Mai mềm", "A soft shell"),
        ],
        factRevealVi:
          "Chậm trên cạn nhưng nhanh dưới nước: chân có màng giúp chúng len qua thảm thực vật thủy sinh dày đặc.",
        factRevealEn:
          "Slow on land but nimble in water: webbed feet let it slip through dense water plants.",
      },
    ],
    pairs: [
      {
        leftVi: "Gờ hàm sắc",
        leftEn: "Sharp jaw ridges",
        rightVi: "Nghiền ốc và thực vật thủy sinh",
        rightEn: "Crush snails and water plants",
      },
      {
        leftVi: "Chân có màng",
        leftEn: "Webbed feet",
        rightVi: "Len qua thảm thực vật dưới nước",
        rightEn: "Slip through underwater plants",
      },
      {
        leftVi: "Phơi nắng",
        leftEn: "Basking",
        rightVi: "Điều hòa thân nhiệt",
        rightEn: "Regulates body temperature",
      },
      {
        leftVi: "Yếm vàng kem",
        leftEn: "Cream-yellow plastron",
        rightVi: "Phần bụng dễ nhận ra",
        rightEn: "Its easy-to-spot belly",
      },
      {
        leftVi: "Săn bắt và buôn bán",
        leftEn: "Hunting and trade",
        rightVi: "Mối đe dọa lớn nhất của loài",
        rightEn: "Its biggest threats",
      },
    ],
  },

  "cong-coc": {
    nameVi: "Còng cọc",
    nameEn: "Little Cormorant",
    questions: [
      {
        questionVi: "Còng cọc bắt cá bằng cách nào?",
        questionEn: "How does the Little Cormorant catch fish?",
        options: [
          no("Đứng yên trên bờ chờ cá", "Waiting still on the bank"),
          yes(
            "Lặn hẳn xuống nước và đuổi theo cá",
            "Diving underwater and chasing fish",
          ),
          no("Dùng túi họng xúc cá", "Scooping fish with a throat pouch"),
        ],
        factRevealVi:
          "Còng cọc có thể biến mất hoàn toàn dưới mặt nước khi truy đuổi cá — nhìn từ xa như nó vừa “biến mất”.",
        factRevealEn:
          "It can vanish completely below the surface while chasing fish — from afar it seems to disappear.",
      },
      {
        questionVi: "Vì sao Còng cọc hay đậu trên cành và dang rộng hai cánh?",
        questionEn:
          "Why does the Little Cormorant perch with its wings spread?",
        options: [
          no("Để dọa kẻ thù", "To scare enemies"),
          no("Để khoe màu lông", "To show off its colours"),
          yes(
            "Để hong khô bộ lông sau khi lặn",
            "To dry its feathers after diving",
          ),
        ],
        factRevealVi:
          "Lông của Còng cọc không chống nước hoàn toàn: giúp lặn tốt hơn nhưng bị ướt sau khi kiếm ăn.",
        factRevealEn:
          "Its feathers are not fully waterproof: that helps it dive but leaves it soaked after feeding.",
      },
      {
        questionVi: "Bộ phận nào giúp Còng cọc tạo lực đẩy khi bơi dưới nước?",
        questionEn: "What gives the Little Cormorant its push underwater?",
        options: [
          yes("Chân có màng bơi", "Webbed feet"),
          no("Chiếc đuôi xòe", "A fanned tail"),
          no("Chiếc mỏ dài", "Its long bill"),
        ],
        factRevealVi:
          "Chân có màng đẩy Còng cọc đi dưới nước, còn mỏ cong như móc câu giữ chặt con cá trơn.",
        factRevealEn:
          "Webbed feet drive it through the water, and a hooked bill grips slippery fish.",
      },
      {
        questionVi: "Mỏ của Còng cọc trông như thế nào?",
        questionEn: "What does the Little Cormorant's bill look like?",
        options: [
          no("Ngắn và dày như mỏ vẹt", "Short and thick like a parrot's"),
          yes(
            "Hẹp, dài, chóp cong như móc câu",
            "Narrow and long with a hooked tip",
          ),
          no("Có khe hở ở giữa", "It has a gap in the middle"),
        ],
        factRevealVi:
          "Chóp mỏ cong xuống giúp Còng cọc giữ chặt cá sau khi chộp được.",
        factRevealEn:
          "The down-curved tip helps it hold on to fish once caught.",
      },
      {
        questionVi: "IUCN xếp Còng cọc ở mức nào?",
        questionEn: "How does the IUCN list the Little Cormorant?",
        options: [
          no("Cực kỳ nguy cấp (CR)", "Critically Endangered (CR)"),
          no("Nguy cấp (EN)", "Endangered (EN)"),
          yes("Ít quan tâm (LC)", "Least Concern (LC)"),
        ],
        factRevealVi:
          "Dù chưa bị đe dọa, Còng cọc vẫn cần đất ngập nước sạch, nhiều cá và nơi làm tổ yên tĩnh.",
        factRevealEn:
          "It is not threatened, but it still needs clean wetlands, plenty of fish and quiet nesting sites.",
      },
    ],
    pairs: [
      {
        leftVi: "Chân có màng",
        leftEn: "Webbed feet",
        rightVi: "Tạo lực đẩy khi lặn",
        rightEn: "Push it along underwater",
      },
      {
        leftVi: "Mỏ cong như móc câu",
        leftEn: "Hooked bill",
        rightVi: "Giữ chặt cá trơn",
        rightEn: "Grips slippery fish",
      },
      {
        leftVi: "Dang cánh trên cành",
        leftEn: "Wings spread on a branch",
        rightVi: "Hong khô lông sau khi lặn",
        rightEn: "Dries its feathers after a dive",
      },
      {
        leftVi: "Sân chim Bạc Liêu, Cà Mau",
        leftEn: "Bac Lieu and Ca Mau bird sanctuaries",
        rightVi: "Nơi làm tổ thành đàn",
        rightEn: "Where colonies nest",
      },
      {
        leftVi: "Tháng 5–9",
        leftEn: "May–September",
        rightVi: "Mùa sinh sản ở một số quần thể",
        rightEn: "Breeding season in some populations",
      },
    ],
  },

  "ga-loi-nuoc-an-do": {
    nameVi: "Gà lôi nước Ấn Độ",
    nameEn: "Bronze-winged Jacana",
    questions: [
      {
        questionVi:
          "Điều gì giúp Gà lôi nước Ấn Độ bước trên lá sen, lá súng mà không chìm?",
        questionEn:
          "What lets the Bronze-winged Jacana walk on lotus and lily leaves without sinking?",
        options: [
          no("Đôi cánh rất lớn", "Huge wings"),
          no("Chân có màng như vịt", "Duck-like webbed feet"),
          yes(
            "Ngón chân rất dài giúp phân tán trọng lượng",
            "Very long toes that spread its weight",
          ),
        ],
        factRevealVi:
          "Nhìn từ xa, Gà lôi nước Ấn Độ trông như đang đi trên mặt nước.",
        factRevealEn: "From a distance it looks as if it is walking on water.",
      },
      {
        questionVi: "Ở loài này, ai là người ấp trứng?",
        questionEn: "In this species, who incubates the eggs?",
        options: [
          yes("Chim bố", "The father"),
          no("Chim mẹ", "The mother"),
          no("Cả đàn thay phiên", "The whole flock in turns"),
        ],
        factRevealVi:
          "Con cái có thể giao phối với nhiều con đực; các con đực sẽ ấp trứng và chăm sóc chim non.",
        factRevealEn:
          "A female may mate with several males, and the males incubate the eggs and raise the chicks.",
      },
      {
        questionVi: "Khi chim non gặp nguy hiểm, chim bố có thể làm gì?",
        questionEn: "What can the father do when the chicks are in danger?",
        options: [
          no("Giấu chúng dưới bùn", "Hide them in the mud"),
          yes(
            "Mang chúng dưới cánh đến nơi an toàn",
            "Carry them under his wings to safety",
          ),
          no("Bay đi tìm chim mẹ", "Fly off to find the mother"),
        ],
        factRevealVi:
          "Đây là một hành vi rất đặc trưng của các loài gà lôi nước.",
        factRevealEn: "This is a hallmark behaviour of jacanas.",
      },
      {
        questionVi: "Dấu hiệu nào trên đầu giúp nhận ra Gà lôi nước Ấn Độ?",
        questionEn: "Which head marking identifies the Bronze-winged Jacana?",
        options: [
          no("Mào đỏ", "A red crest"),
          no("Sọc vàng", "Yellow stripes"),
          yes("Dải mày trắng rộng", "A broad white eyebrow"),
        ],
        factRevealVi:
          "Mày trắng, đầu cổ xanh lục ánh kim và cánh nâu đồng tạo nên vẻ ngoài khó nhầm lẫn.",
        factRevealEn:
          "A white eyebrow, glossy green head and neck and bronze wings make it hard to mistake.",
      },
      {
        questionVi: "Gà lôi nước Ấn Độ làm tổ ở đâu?",
        questionEn: "Where does the Bronze-winged Jacana nest?",
        options: [
          yes("Trên thảm thực vật nổi", "On floating vegetation"),
          no("Trên ngọn cây cao", "At the top of tall trees"),
          no("Trong hang đất", "In earth burrows"),
        ],
        factRevealVi:
          "Mỗi lứa thường có khoảng 4 trứng màu nâu đồng bóng với các vệt sẫm.",
        factRevealEn:
          "A clutch usually has about 4 glossy bronze eggs with dark markings.",
      },
    ],
    pairs: [
      {
        leftVi: "Ngón chân rất dài",
        leftEn: "Very long toes",
        rightVi: "Bước trên lá sen mà không chìm",
        rightEn: "Walk on lotus leaves without sinking",
      },
      {
        leftVi: "Mày trắng",
        leftEn: "White eyebrow",
        rightVi: "Dấu hiệu nhận dạng trên đầu",
        rightEn: "Its tell-tale head marking",
      },
      {
        leftVi: "Cánh nâu đồng",
        leftEn: "Bronze wings",
        rightVi: "Ánh kim đặc trưng của loài",
        rightEn: "The species' signature sheen",
      },
      {
        leftVi: "Chim bố",
        leftEn: "The father",
        rightVi: "Ấp trứng và chăm sóc chim non",
        rightEn: "Incubates eggs and raises chicks",
      },
      {
        leftVi: "VQG Tràm Chim",
        leftEn: "Tram Chim National Park",
        rightVi: "Nơi loài định cư và rất phổ biến",
        rightEn: "Where it is a common resident",
      },
    ],
  },

  "trich-co": {
    nameVi: "Trích cồ",
    nameEn: "Grey-headed Swamphen",
    questions: [
      {
        questionVi: "Combo màu nào thuộc về Trích cồ?",
        questionEn: "Which colour combo belongs to the Grey-headed Swamphen?",
        options: [
          no("Đầu trắng, thân nâu đỏ", "White head, chestnut body"),
          yes(
            "Đầu xám, thân xanh tím, mỏ đỏ, chân đỏ",
            "Grey head, violet-blue body, red bill, red legs",
          ),
          no("Toàn thân đen ánh kim", "All glossy black"),
          no("Trắng với mảng hồng trên cánh", "White with pink wing patches"),
        ],
        factRevealVi:
          "Mỏ và mảng trán đỏ tương phản mạnh với bộ lông xanh tím, khiến Trích cồ rất dễ nhận ra.",
        factRevealEn:
          "The red bill and forehead shield stand out against the violet plumage, making it easy to spot.",
      },
      {
        questionVi: "Trích cồ có bàn chân có màng như vịt không?",
        questionEn: "Does the swamphen have webbed feet like a duck?",
        options: [
          no("Có, màng rất rộng", "Yes, very broad webs"),
          yes(
            "Không, nhưng vẫn bơi khá tốt",
            "No, but it still swims quite well",
          ),
          no(
            "Không, và không bao giờ xuống nước",
            "No, and it never enters water",
          ),
        ],
        factRevealVi:
          "Không phải chim nước nào cũng cần chân màng: Trích cồ dùng đôi chân dài, khỏe để bơi và đi qua bùn lầy.",
        factRevealEn:
          "Not every waterbird needs webbed feet: the swamphen swims and crosses mud on long, strong legs.",
      },
      {
        questionVi: "Trích cồ thường kiếm ăn ở đâu?",
        questionEn: "Where does the Grey-headed Swamphen usually feed?",
        options: [
          yes(
            "Đầm lầy nước ngọt và ruộng lúa",
            "Freshwater marshes and rice fields",
          ),
          no("Rừng thông trên núi", "Mountain pine forests"),
          no("Bãi cát ven biển", "Sandy beaches"),
        ],
        factRevealVi:
          "Nơi đây vừa có thực vật thủy sinh, vừa có côn trùng, cá nhỏ và tôm tép cho Trích cồ.",
        factRevealEn:
          "These places offer both water plants and insects, small fish and shrimp.",
      },
      {
        questionVi: "Mùa sinh sản của Trích cồ thường vào khoảng nào?",
        questionEn: "When does the Grey-headed Swamphen usually breed?",
        options: [
          no("Tháng 10–12", "October–December"),
          yes("Tháng 2–6", "February–June"),
          no("Chỉ trong tháng 8", "Only in August"),
        ],
        factRevealVi:
          "Chúng làm tổ trong bụi rậm, lau sậy hoặc đám cỏ nổi và đẻ khoảng 3–7 trứng mỗi lứa.",
        factRevealEn:
          "They nest in thickets, reeds or floating grass and lay about 3–7 eggs.",
      },
      {
        questionVi: "Ở Hậu Giang, Trích cồ được ghi nhận tại đâu?",
        questionEn: "Where in Hau Giang has the swamphen been recorded?",
        options: [
          no("Chùa Dơi", "The Bat Pagoda"),
          no("Mũi Cà Mau", "Cape Ca Mau"),
          yes("Trung tâm Nông nghiệp Mùa Xuân", "Mua Xuan Agricultural Centre"),
        ],
        factRevealVi:
          "Khu du lịch Mùa Xuân có rừng tràm và sân chim với khoảng 50 loài chim, khoảng 20.000 cá thể.",
        factRevealEn:
          "Mua Xuan's cajuput forest and bird sanctuary hold about 50 bird species and some 20,000 birds.",
      },
    ],
    pairs: [
      {
        leftVi: "Mỏ đỏ, to và dày",
        leftEn: "Big, thick red bill",
        rightVi: "Cắt và kéo thực vật thủy sinh",
        rightEn: "Cuts and pulls up water plants",
      },
      {
        leftVi: "Đầu xám",
        leftEn: "Grey head",
        rightVi: "Nguồn gốc tên Grey-headed Swamphen",
        rightEn: "Where its English name comes from",
      },
      {
        leftVi: "Lông dưới đuôi trắng",
        leftEn: "White undertail",
        rightVi: "Dễ thấy khi chim đi lại",
        rightEn: "Easy to see as it walks",
      },
      {
        leftVi: "Vũ điệu tán tỉnh",
        leftEn: "Courtship dance",
        rightVi: "Con trống cúi người trước con mái",
        rightEn: "The male bows to the female",
      },
      {
        leftVi: "Mùa Xuân, Hậu Giang",
        leftEn: "Mua Xuan, Hau Giang",
        rightVi: "Sân chim với khoảng 50 loài chim",
        rightEn: "Bird sanctuary with about 50 species",
      },
    ],
  },
};

/** Slugs that get the quiz and matching pair. */
export const SPECIES_GAME_SLUGS = Object.keys(CONTENT);

/** The quiz and matching games for one species, enabled. */
export function buildSpeciesGames(slug: string): AnimalGame[] {
  const content = CONTENT[slug];
  if (!content) throw new Error(`No species games for ${slug}`);
  const { nameVi, nameEn, questions, pairs } = content;
  return [
    {
      id: SPECIES_QUIZ_ID,
      type: "quiz",
      version: 1,
      enabled: true,
      titleVi: `Đố vui: ${nameVi}`,
      titleEn: `${nameEn} quiz`,
      descriptionVi: `${questions.length} câu hỏi về ${nameVi}. Trả lời đúng từ 60% để hoàn thành.`,
      descriptionEn: `${questions.length} questions about the ${nameEn}. Get 60% right to finish.`,
      config: { questions },
    },
    {
      id: SPECIES_MATCHING_ID,
      type: "matching",
      version: 1,
      enabled: true,
      titleVi: `Ghép cặp: ${nameVi}`,
      titleEn: `${nameEn} matching`,
      descriptionVi: `Nối ${pairs.length} đặc điểm của ${nameVi} với ý nghĩa của chúng.`,
      descriptionEn: `Match ${pairs.length} traits of the ${nameEn} to what they do.`,
      config: { pairs },
    },
  ];
}
