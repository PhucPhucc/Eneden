/**
 * seed-typing-words.ts
 *
 * Cập nhật miniGame config cho các con vật ở Cà Mau thành type "typing".
 *
 * Chạy:  npm run seed:typing
 *
 * Yêu cầu: FIREBASE_SERVICE_ACCOUNT_PATH hoặc FIREBASE_SERVICE_ACCOUNT_JSON trong .env.local
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { config as loadEnv } from "dotenv";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

loadEnv({ path: ".env.local" });

// ── Firebase Admin init (same pattern as set-admin-claim.ts) ─────────────────
function loadServiceAccount(): Record<string, unknown> {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inline) return JSON.parse(inline) as Record<string, unknown>;
  const filePath = resolve(
    process.cwd(),
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH ?? "./firebase-adminsdk.json",
  );
  return JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function initAdmin() {
  if (getApps().length > 0) return;
  initializeApp({
    credential: cert(loadServiceAccount() as Parameters<typeof cert>[0]),
  });
}

// ────────────────────────────────────────────────────────────────────────────────
// Data từ vựng cho Cò Ốc (Asian Openbill Stork) — slug: co-oc
// isValidForAnimal: true = đặc điểm ĐÚNG, false = không phải loài này
// ────────────────────────────────────────────────────────────────────────────────

const CO_OC_TYPING_WORDS = [
  // ✅ Valid
  {
    word: "oc buou vang",
    wordEn: "golden apple snail",
    category: "food",
    factVi:
      "Thức ăn chính của Cò Ốc là ốc bươu vàng — loài sinh vật xâm hại phá hoại lúa. Nhờ Cò Ốc, nông dân được hỗ trợ kiểm soát sâu hại tự nhiên!",
    factEn:
      "The Asian Openbill's main food is the golden apple snail — an invasive rice pest. Thanks to this bird, farmers get natural pest control!",
    isValidForAnimal: true,
  },
  {
    word: "dat ngap nuoc",
    wordEn: "wetland",
    category: "habitat",
    factVi:
      "Vùng đất ngập nước là môi trường lý tưởng của Cò Ốc — nơi ốc, cá và sinh vật thủy sinh dồi dào, đặc biệt vào mùa nước nổi.",
    factEn:
      "Wetlands are the ideal habitat for Asian Openbills — abundant in snails, fish, and aquatic organisms, especially during flood season.",
    isValidForAnimal: true,
  },
  {
    word: "mo ho",
    wordEn: "open beak",
    category: "behavior",
    factVi:
      "Chiếc mỏ của Cò Ốc có khe hở tự nhiên — đây là công cụ tiến hóa hoàn hảo để kẹp và tách vỏ ốc nước ngọt một cách chính xác.",
    factEn:
      "The Asian Openbill's beak has a natural gap — a perfectly evolved tool for gripping and prying open freshwater snail shells.",
    isValidForAnimal: true,
  },
  {
    word: "song theo dan",
    wordEn: "colonial nesting",
    category: "behavior",
    factVi:
      "Cò Ốc sống và làm tổ tập thể — một khu làm tổ có thể tập trung hàng nghìn cá thể. Sống đàn giúp phát hiện kẻ săn mồi và bảo vệ con non.",
    factEn:
      "Asian Openbills nest in large colonies — one nesting area can have thousands of individuals. Group living helps detect predators and protect chicks.",
    isValidForAnimal: true,
  },
  {
    word: "mua nuoc noi",
    wordEn: "flood season",
    category: "behavior",
    factVi:
      "Cò Ốc xuất hiện nhiều nhất vào mùa nước nổi khi thức ăn dồi dào. Người dân miền Tây xem đàn Cò Ốc bay về đồng là biểu tượng mùa lũ.",
    factEn:
      "Asian Openbills are most abundant during flood season. Locals see flocks returning to fields as a symbol of the flood season.",
    isValidForAnimal: true,
  },
  {
    word: "ca nuoc ngot",
    wordEn: "freshwater fish",
    category: "food",
    factVi:
      "Ngoài ốc, Cò Ốc cũng ăn cá nước ngọt nhỏ, ếch và các sinh vật thủy sinh khác trong vùng đất ngập nước.",
    factEn:
      "Besides snails, Asian Openbills also eat small freshwater fish, frogs, and other aquatic organisms in wetland areas.",
    isValidForAnimal: true,
  },
  {
    word: "ca mau",
    wordEn: "ca mau",
    category: "habitat",
    factVi:
      "Cà Mau — cực Nam Việt Nam — là một trong những vùng phân bố quan trọng của Cò Ốc, với diện tích rừng ngập mặn và đất ngập nước rộng lớn.",
    factEn:
      "Ca Mau — Vietnam's southernmost province — is a key distribution area for Asian Openbills, with vast mangrove forests and wetlands.",
    isValidForAnimal: true,
  },
  {
    word: "bao ve mua mang",
    wordEn: "crop protection",
    category: "misc",
    factVi:
      "Một đàn Cò Ốc có thể tiêu thụ hàng trăm con ốc bươu vàng mỗi ngày, giúp bảo vệ lúa gạo mà không cần thuốc trừ sâu — dịch vụ sinh thái vô giá!",
    factEn:
      "A flock can consume hundreds of golden apple snails daily, protecting rice crops without pesticides — an invaluable ecosystem service!",
    isValidForAnimal: true,
  },
  {
    word: "ruong lua",
    wordEn: "rice paddy",
    category: "habitat",
    factVi:
      "Ruộng lúa ngập nước là địa điểm kiếm ăn yêu thích của Cò Ốc — nơi ốc bươu vàng sinh sống và sinh sản nhiều nhất.",
    factEn:
      "Flooded rice paddies are the Asian Openbill's favorite foraging ground — where golden apple snails live and reproduce most.",
    isValidForAnimal: true,
  },
  {
    word: "kien giang",
    wordEn: "kien giang",
    category: "habitat",
    factVi:
      "Kiên Giang là một trong những vùng tập trung đàn Cò Ốc lớn nhất Đồng bằng sông Cửu Long, cùng với Cà Mau và An Giang.",
    factEn:
      "Kien Giang is one of the largest Asian Openbill aggregation areas in the Mekong Delta, along with Ca Mau and An Giang.",
    isValidForAnimal: true,
  },
  // ❌ Invalid — KHÔNG phải đặc điểm của Cò Ốc
  {
    word: "rung nguyen sinh",
    wordEn: "primary forest",
    category: "habitat",
    factVi:
      "Cò Ốc KHÔNG sống trong rừng nguyên sinh! Chúng cần vùng đất ngập nước, đồng ruộng và ao hồ — không phải rừng rậm sâu.",
    factEn:
      "Asian Openbills do NOT live in primary forests! They need wetlands, paddy fields, and ponds — not deep dense jungle.",
    isValidForAnimal: false,
  },
  {
    word: "bien ca man",
    wordEn: "saltwater ocean",
    category: "habitat",
    factVi:
      "Cò Ốc KHÔNG sống ở biển nước mặn. Chúng cần nước ngọt — ruộng lúa, ao, sông nội địa.",
    factEn:
      "Asian Openbills do NOT live in saltwater oceans. They need freshwater — rice fields, ponds, and inland rivers.",
    isValidForAnimal: false,
  },
  {
    word: "san thu lon",
    wordEn: "large mammal prey",
    category: "food",
    factVi:
      "Cò Ốc không săn thú lớn. Chúng chuyên ăn ốc nước ngọt và sinh vật thủy sinh nhỏ — không phải thú săn mồi.",
    factEn:
      "Asian Openbills don't hunt large mammals. They specialize in freshwater snails and small aquatic organisms.",
    isValidForAnimal: false,
  },
  {
    word: "tao san ho",
    wordEn: "coral reef",
    category: "habitat",
    factVi:
      "Rạn san hô là môi trường biển — hoàn toàn không phải nơi sống của Cò Ốc. Loài này cần nước ngọt nội địa.",
    factEn:
      "Coral reefs are marine environments — completely unsuitable for Asian Openbills, which need inland freshwater.",
    isValidForAnimal: false,
  },
  {
    word: "tuyet phu",
    wordEn: "snow",
    category: "habitat",
    factVi:
      "Cò Ốc sống ở vùng nhiệt đới ấm áp — không có tuyết! Chúng cần khí hậu nóng ẩm của Đồng bằng sông Cửu Long.",
    factEn:
      "Asian Openbills live in warm tropical regions — no snow here! They need the hot, humid climate of the Mekong Delta.",
    isValidForAnimal: false,
  },
];

// ────────────────────────────────────────────────────────────────────────────────
// Main
// ────────────────────────────────────────────────────────────────────────────────

async function seedTypingWords() {
  initAdmin();
  const db = getFirestore();

  const updates = [{ slug: "co-oc", typingWords: CO_OC_TYPING_WORDS }];

  for (const { slug, typingWords } of updates) {
    const snap = await db
      .collection("animals")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    if (snap.empty) {
      console.warn(`⚠️  Animal '${slug}' not found in Firestore. Skipping.`);
      continue;
    }

    const doc = snap.docs[0];
    const typingGame = {
      id: "co-oc-typing-defense",
      type: "typing",
      version: 1,
      enabled: true,
      titleVi: "Gõ đúng từ — Bảo vệ Cò Ốc",
      titleEn: "Type right words — Protect Openbill",
      descriptionVi:
        "Gõ nhanh các từ khóa sinh thái chính xác của loài Cò Ốc để bảo vệ chúng khỏi các mối đe dọa.",
      descriptionEn:
        "Quickly type correct ecological traits of Asian Openbills to protect them from threats.",
      config: {
        durationSeconds: 60,
        targetScore: 30,
        typingWords,
      },
    };

    const data = doc.data();
    const existingGames = Array.isArray(data.games)
      ? data.games.filter(
          (g: Record<string, unknown>) => g.id !== "co-oc-typing-defense",
        )
      : [];

    await doc.ref.update({
      games: [...existingGames, typingGame],
      "miniGame.type": "typing",
      "miniGame.config": {
        durationSeconds: 60,
        targetScore: 30,
        typingWords,
      },
    });
    console.log(
      `✅ '${slug}' → games + miniGame seeded (${typingWords.length} words).`,
    );
  }

  console.log("\n🎉 Seed hoàn thành! Vào /vi/animal/co-oc/game để test.");
  process.exit(0);
}

seedTypingWords().catch((err: unknown) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
