export const landing = {
  intro: {
    label: "Đang chuẩn bị trải nghiệm ENEDEN…",
    tagline: "Đồng bằng sông Cửu Long đang thức giấc",
  },
  hero: {
    eyebrow: "Đồng bằng sông Cửu Long",
    title: "Đừng để tiếng gọi cuối cùng của đầm lầy tắt lịm.",
    subtitle:
      "Sếu đầu đỏ, rái cá, cá sấu Xiêm… những loài từng gắn với mùa nước nay chỉ còn lại rất ít. ENEDEN kể câu chuyện của chúng, để thế hệ trẻ biết, thương và cùng giữ lại.",
    ctaMap: "Khám phá bản đồ",
    ctaStory: "Bắt đầu câu chuyện",
    scrollHint: "Cuộn để bắt đầu",
    modelCaption: "Sếu đầu đỏ · Antigone antigone",
  },
  vanish: {
    eyebrow: "Chương 01 · Đang biến mất",
    quote: "Mỗi loài biến mất là một câu chuyện không bao giờ được kể tiếp.",
    body: "Sự tuyệt chủng không ồn ào. Nó diễn ra từng cá thể, từng mùa nước, cho đến khi không ai còn nhớ tiếng kêu của chúng.",
    statsTitle: "Trong danh mục loài của ENEDEN",
    stats: {
      CR: "Cực kỳ nguy cấp",
      EN: "Nguy cấp",
      VU: "Sắp nguy cấp",
      total: "Loài đang được theo dõi",
    },
  },
  map: {
    eyebrow: "Chương 02 · Bản đồ sự sống",
    title: "Nơi nước gặp đất, sự sống bắt đầu.",
    body: "Rừng tràm, đồng cỏ năng, bãi bồi và rừng ngập mặn tạo nên mạng lưới sinh cảnh cuối cùng của nhiều loài bản địa.",
    regionCount: "{count} sinh cảnh đang được theo dõi",
    hint: "Chạm vào điểm sáng để mở bản đồ",
    cta: "Mở bản đồ tương tác",
  },
  threats: {
    eyebrow: "Chương 03 · Khi màu sắc phai đi",
    title: "Không phải chúng biến mất trong một ngày.",
    signal: "Sự biến mất thường bắt đầu rất lặng lẽ.",
    items: [
      {
        title: "Săn bắt và buôn bán trái phép",
        body: "Bẫy, lưới và nhu cầu thịt rừng, thú cưng lạ đang lấy đi những cá thể cuối cùng.",
      },
      {
        title: "Mất sinh cảnh",
        body: "Đầm lầy bị san lấp, rừng tràm bị chia nhỏ — nơi kiếm ăn và sinh sản biến mất dần.",
      },
      {
        title: "Biến đổi khí hậu và xâm nhập mặn",
        body: "Mùa nước thất thường, mặn lấn sâu làm đảo lộn nhịp sống đã ổn định hàng nghìn năm.",
      },
      {
        title: "Ô nhiễm và hóa chất",
        body: "Thuốc trừ sâu và rác thải tích tụ trong chuỗi thức ăn, âm thầm làm suy yếu cả quần thể.",
      },
    ],
  },
  species: {
    eyebrow: "Chương 04 · Những gương mặt cần được nhớ",
    title: "Họ hàng hoang dã của chúng ta.",
    body: "Mỗi loài là một mắt xích. Hãy gặp từng cá thể, nghe câu chuyện của chúng và chọn một loài để đồng hành.",
    count: "{count} loài trong Sách Đỏ",
    viewDetail: "Xem câu chuyện",
    status: {
      EX: "Tuyệt chủng",
      EW: "Tuyệt chủng ngoài tự nhiên",
      CR: "Cực kỳ nguy cấp",
      EN: "Nguy cấp",
      VU: "Sắp nguy cấp",
      NT: "Sắp bị đe dọa",
      LC: "Ít quan ngại",
    },
  },
  action: {
    eyebrow: "Chương 05 · Màu sắc trở lại",
    title: "Màu sắc có thể trở lại — nếu chúng ta cùng hành động.",
    body: "Bảo tồn bắt đầu từ một ánh nhìn đúng, một lựa chọn có trách nhiệm và một câu chuyện được kể tiếp.",
    sponsor: {
      title: "Bảo trợ một loài",
      body: "Chọn một loài và đồng hành cùng hành trình hồi sinh của chúng.",
    },
    passport: {
      title: "Nhận Passport",
      body: "Thu thập huy hiệu sau mỗi lần khám phá và học hỏi.",
    },
    play: {
      title: "Bạn là loài nào?",
      body: "Làm bài trắc nghiệm tính cách và gặp người bạn hoang dã của mình.",
    },
    visitors: "<n>{count}</n> người đã ghé thăm và cùng lan tỏa thông điệp",
  },
} as const;
