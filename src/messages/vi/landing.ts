export const landing = {
  intro: {
    label: "Đang chuẩn bị trải nghiệm ENEDEN…",
    tagline: "Đồng bằng sông Cửu Long đang thức giấc",
  },
  hero: {
    eyebrow: "Đồng bằng sông Cửu Long",
    title: "Có những người con vật đang dần vắng bóng",
    subtitle:
      "Sếu đầu đỏ, rái cá, cá sấu Xiêm… từng là những cái tên quen thuộc của vùng sông nước. ENEDEN muốn cùng bạn tìm hiểu về chúng, nơi chúng sống và những điều đang khiến chúng ngày càng khó gặp hơn.",
    ctaMap: "Khám phá bản đồ",
    ctaStory: "Bắt đầu câu chuyện",
    scrollHint: "Cuộn để bắt đầu",
    modelCaption: "Sếu đầu đỏ · Antigone antigone",
  },
  vanish: {
    eyebrow: "Chương 01 · Đang biến mất",
    quote: "Có những loài, lâu rồi chúng ta không còn dễ dàng bắt gặp.",
    body: "Chúng không biến mất trong một ngày. Có khi chỉ là ít đi một chút, khó gặp hơn một chút… cho đến khi ta chợt nhận ra chúng đã trở nên rất hiếm.",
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
    title: "Vậy những người bạn ấy đang sống ở đâu?",
    body: "Từ rừng tràm, đồng cỏ đến vùng đất ngập nước, mỗi loài đều có một nơi phù hợp để sinh sống.",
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
        body: "Một chiếc bẫy hay một lần săn bắt cũng có thể lấy đi những cá thể vốn đã không còn nhiều.",
      },
      {
        title: "Mất sinh cảnh",
        body: "Khi rừng, đồng cỏ hay vùng đất ngập nước thu hẹp, các loài cũng mất dần nơi kiếm ăn và sinh sống.",
      },
      {
        title: "Biến đổi khí hậu và xâm nhập mặn",
        body: "Mùa nước, lượng mưa và độ mặn thay đổi khiến môi trường sống quen thuộc của nhiều loài không còn như trước.",
      },
      {
        title: "Ô nhiễm và hóa chất",
        body: "Nguồn nước và thức ăn bị ô nhiễm có thể ảnh hưởng trực tiếp đến sức khỏe và khả năng sinh tồn của động vật.",
      },
    ],
  },
  species: {
    eyebrow: "Chương 04 · Những gương mặt cần được nhớ",
    title: "Làm quen với những người bạn hoang dã.",
    body: "Mỗi loài đều có một câu chuyện riêng: chúng sống ở đâu, ăn gì, có gì đặc biệt và đang gặp những nguy cơ nào. Chọn một người bạn và cùng ENEDEN tìm hiểu nhé.",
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
    title: "Mọi chuyện vẫn có thể thay đổi.",
    body: "Chỉ cần chúng ta hiểu thêm một chút, quan tâm thêm một chút và biết cách hành động đúng, những loài này vẫn còn cơ hội tiếp tục sống trong tự nhiên.",
    closing: "Cùng ENEDEN giữ lại những sắc màu của miền Tây.",
    sponsor: {
      title: "Đồng hành cùng một loài",
      body: "Chọn một người bạn và tìm hiểu hành trình của chúng.",
    },
    passport: {
      title: "Nhận Passport",
      body: "Lưu lại những nơi bạn đã khám phá cùng ENEDEN.",
    },
    play: {
      title: "Bạn là loài nào?",
      body: "Làm bài trắc nghiệm tính cách và gặp người bạn hoang dã của mình.",
    },
    visitors: "<n>{count}</n> người đã ghé thăm và cùng lan tỏa thông điệp",
  },
} as const;
