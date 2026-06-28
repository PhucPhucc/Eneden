import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const regions = [
  {
    slug: 'an-giang',
    nameVi: 'An Giang',
    nameEn: 'An Giang',
    province: 'An Giang',
    lat: 10.5216,
    lng: 105.1259,
    heroImage: '/images/regions/an-giang.jpg',
    descriptionVi:
      'An Giang nổi tiếng với rừng tràm Trà Sư, dãy Thất Sơn và hệ sinh thái đất ngập nước phong phú. Đây là nơi cư trú của nhiều loài chim nước, bò sát và động vật thủy sinh.',
    descriptionEn:
      'An Giang is known for Trà Sư Cajuput Forest, the Seven Mountains and rich wetland ecosystems that support diverse birds, reptiles and freshwater wildlife.',
  },
  {
    slug: 'bac-lieu',
    nameVi: 'Bạc Liêu',
    nameEn: 'Bac Lieu',
    province: 'Bạc Liêu',
    lat: 9.2941,
    lng: 105.7215,
    heroImage: '/images/regions/bac-lieu.jpg',
    descriptionVi:
      'Bạc Liêu có hệ sinh thái rừng ngập mặn, bãi bồi ven biển và Vườn chim Bạc Liêu - nơi sinh sống của hàng nghìn cá thể chim nước.',
    descriptionEn:
      'Bac Lieu features mangrove forests, coastal mudflats and the Bac Lieu Bird Sanctuary, home to thousands of waterbirds.',
  },
  {
    slug: 'ben-tre',
    nameVi: 'Bến Tre',
    nameEn: 'Ben Tre',
    province: 'Bến Tre',
    lat: 10.2434,
    lng: 106.3756,
    heroImage: '/images/regions/ben-tre.jpg',
    descriptionVi:
      'Bến Tre được mệnh danh là xứ Dừa với mạng lưới sông ngòi dày đặc và hệ sinh thái cửa sông đa dạng.',
    descriptionEn:
      'Ben Tre, known as the Coconut Land, has dense river networks and rich estuarine ecosystems.',
  },
  {
    slug: 'ca-mau',
    nameVi: 'Cà Mau',
    nameEn: 'Ca Mau',
    province: 'Cà Mau',
    lat: 9.1769,
    lng: 105.1524,
    heroImage: '/images/regions/ca-mau.jpg',
    descriptionVi:
      'Cà Mau là điểm cực Nam Việt Nam với Vườn Quốc gia Mũi Cà Mau và U Minh Hạ, nổi tiếng với rừng ngập mặn.',
    descriptionEn:
      'Ca Mau is Vietnam’s southernmost province, home to Cape Ca Mau and U Minh Ha National Parks with extensive mangrove forests.',
  },
  {
    slug: 'can-tho',
    nameVi: 'Cần Thơ',
    nameEn: 'Can Tho',
    province: 'Cần Thơ',
    lat: 10.0452,
    lng: 105.7469,
    heroImage: '/images/regions/can-tho.jpg',
    descriptionVi:
      'Cần Thơ là trung tâm của Đồng bằng sông Cửu Long với hệ thống sông ngòi, chợ nổi và đa dạng sinh học thủy sinh.',
    descriptionEn:
      'Can Tho is the heart of the Mekong Delta, famous for floating markets and freshwater biodiversity.',
  },
  {
    slug: 'dong-thap',
    nameVi: 'Đồng Tháp',
    nameEn: 'Dong Thap',
    province: 'Đồng Tháp',
    lat: 10.4938,
    lng: 105.6882,
    heroImage: '/images/regions/dong-thap.jpg',
    descriptionVi:
      'Đồng Tháp nổi tiếng với Vườn Quốc gia Tràm Chim, nơi bảo tồn sếu đầu đỏ và nhiều loài chim quý hiếm.',
    descriptionEn:
      'Dong Thap is home to Tram Chim National Park, an important wetland for Sarus cranes and many bird species.',
  },
  {
    slug: 'hau-giang',
    nameVi: 'Hậu Giang',
    nameEn: 'Hau Giang',
    province: 'Hậu Giang',
    lat: 9.7579,
    lng: 105.6413,
    heroImage: '/images/regions/hau-giang.jpg',
    descriptionVi:
      'Hậu Giang có hệ thống kênh rạch dày đặc cùng nhiều vùng đất ngập nước đặc trưng của đồng bằng.',
    descriptionEn:
      'Hau Giang is characterized by canals, wetlands and rich freshwater ecosystems.',
  },
  {
    slug: 'kien-giang',
    nameVi: 'Kiên Giang',
    nameEn: 'Kien Giang',
    province: 'Kiên Giang',
    lat: 10.0125,
    lng: 105.0809,
    heroImage: '/images/regions/kien-giang.jpg',
    descriptionVi:
      'Kiên Giang sở hữu bờ biển dài, nhiều đảo và Vườn Quốc gia U Minh Thượng với hệ động thực vật phong phú.',
    descriptionEn:
      'Kien Giang features islands, long coastlines and U Minh Thuong National Park with rich biodiversity.',
  },
  {
    slug: 'long-an',
    nameVi: 'Long An',
    nameEn: 'Long An',
    province: 'Long An',
    lat: 10.6956,
    lng: 106.2431,
    heroImage: '/images/regions/long-an.jpg',
    descriptionVi:
      'Long An là cửa ngõ Đồng bằng sông Cửu Long với Khu bảo tồn đất ngập nước Láng Sen.',
    descriptionEn:
      'Long An is the gateway to the Mekong Delta and home to Lang Sen Wetland Reserve.',
  },
  {
    slug: 'soc-trang',
    nameVi: 'Sóc Trăng',
    nameEn: 'Soc Trang',
    province: 'Sóc Trăng',
    lat: 9.6037,
    lng: 105.98,
    heroImage: '/images/regions/soc-trang.jpg',
    descriptionVi:
      'Sóc Trăng có vùng cửa sông, rừng ngập mặn và nhiều loài chim nước quý.',
    descriptionEn:
      'Soc Trang contains estuaries, mangrove forests and habitats for numerous waterbirds.',
  },
  {
    slug: 'tien-giang',
    nameVi: 'Tiền Giang',
    nameEn: 'Tien Giang',
    province: 'Tiền Giang',
    lat: 10.4493,
    lng: 106.342,
    heroImage: '/images/regions/tien-giang.jpg',
    descriptionVi:
      'Tiền Giang nổi tiếng với Cù lao Thới Sơn, sông Tiền và các vườn cây ăn trái.',
    descriptionEn:
      'Tien Giang is famous for Thoi Son Islet, the Tien River and lush fruit orchards.',
  },
  {
    slug: 'tra-vinh',
    nameVi: 'Trà Vinh',
    nameEn: 'Tra Vinh',
    province: 'Trà Vinh',
    lat: 9.9477,
    lng: 106.3423,
    heroImage: '/images/regions/tra-vinh.jpg',
    descriptionVi:
      'Trà Vinh có hệ sinh thái ven biển, rừng ngập mặn và là nơi sinh sống của nhiều loài chim nước.',
    descriptionEn:
      'Tra Vinh features coastal wetlands, mangrove forests and important habitats for waterbirds.',
  },
  {
    slug: 'vinh-long',
    nameVi: 'Vĩnh Long',
    nameEn: 'Vinh Long',
    province: 'Vĩnh Long',
    lat: 10.2537,
    lng: 105.9722,
    heroImage: '/images/regions/vinh-long.jpg',
    descriptionVi:
      'Vĩnh Long nằm giữa sông Tiền và sông Hậu, nổi tiếng với các cù lao và hệ sinh thái sông nước.',
    descriptionEn:
      'Vinh Long lies between the Tien and Hau Rivers, known for river islands and freshwater ecosystems.',
  },
];

async function main() {
  for (const region of regions) {
    region.heroImage = region.heroImage || 'https://www.google.com/imgres?q=th%C3%A0nh%20ph%E1%BB%91%2C%20t%E1%BB%89nh%20%20image%20default&imgurl=https%3A%2F%2Fadmin.vov.gov.vn%2FUploadFolder%2FKhoTin%2FImages%2FUploadFolder%2FVOVVN%2FImages%2Fsites%2Fdefault%2Ffiles%2Fstyles%2Flarge%2Fpublic%2F2025-03%2Fd17844686bacdce7fdb351f03ce6deba_thanh-lap-thanh-pho-hoa-lu-dong-luc-phat-trien-cua-tinh-19c2e.jpg&imgrefurl=https%3A%2F%2Fvov.gov.vn%2Fthanh-pho-hoa-lu-sau-sap-xep-hoan-thanh-nhiem-vu-xay-dung-nong-thon-moi-mobiledtnew-1074234&docid=SNtT_gR92yvFcM&tbnid=uqJeE8fMp9uFpM&vet=12ahUKEwi32Y_MuqmVAxUHsVYBHTw9L-gQnPAOegUInQEQAA..i&w=1024&h=598&hcb=2&itg=1&ved=2ahUKEwi32Y_MuqmVAxUHsVYBHTw9L-gQnPAOegUInQEQAA';
    await prisma.region.upsert({
      where: {
        slug: region.slug,
      },
      update: region,
      create: region,
    });
  }

  console.log(`✅ Seeded ${regions.length} regions`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });