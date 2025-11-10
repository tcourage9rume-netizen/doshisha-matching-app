import { drizzle } from "drizzle-orm/mysql2";
import { hobbies, stores, coupons } from "../drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

async function seedData() {
  console.log("Starting data seeding...");

  // Seed hobbies
  console.log("Seeding hobbies...");
  const hobbyData = [
    // Sports
    { nameJa: "サッカー", nameEn: "Soccer", category: "sports" },
    { nameJa: "バスケットボール", nameEn: "Basketball", category: "sports" },
    { nameJa: "テニス", nameEn: "Tennis", category: "sports" },
    { nameJa: "野球", nameEn: "Baseball", category: "sports" },
    { nameJa: "バドミントン", nameEn: "Badminton", category: "sports" },
    { nameJa: "ランニング", nameEn: "Running", category: "sports" },
    { nameJa: "ヨガ", nameEn: "Yoga", category: "sports" },
    { nameJa: "水泳", nameEn: "Swimming", category: "sports" },
    
    // Music
    { nameJa: "音楽鑑賞", nameEn: "Listening to Music", category: "music" },
    { nameJa: "カラオケ", nameEn: "Karaoke", category: "music" },
    { nameJa: "ギター", nameEn: "Guitar", category: "music" },
    { nameJa: "ピアノ", nameEn: "Piano", category: "music" },
    { nameJa: "ダンス", nameEn: "Dance", category: "music" },
    { nameJa: "K-POP", nameEn: "K-POP", category: "music" },
    { nameJa: "J-POP", nameEn: "J-POP", category: "music" },
    
    // Arts & Culture
    { nameJa: "映画鑑賞", nameEn: "Watching Movies", category: "arts" },
    { nameJa: "読書", nameEn: "Reading", category: "arts" },
    { nameJa: "写真撮影", nameEn: "Photography", category: "arts" },
    { nameJa: "絵画", nameEn: "Painting", category: "arts" },
    { nameJa: "書道", nameEn: "Calligraphy", category: "arts" },
    { nameJa: "茶道", nameEn: "Tea Ceremony", category: "arts" },
    { nameJa: "華道", nameEn: "Flower Arrangement", category: "arts" },
    { nameJa: "アニメ", nameEn: "Anime", category: "arts" },
    { nameJa: "マンガ", nameEn: "Manga", category: "arts" },
    
    // Food
    { nameJa: "料理", nameEn: "Cooking", category: "food" },
    { nameJa: "カフェ巡り", nameEn: "Cafe Hopping", category: "food" },
    { nameJa: "食べ歩き", nameEn: "Food Tasting", category: "food" },
    { nameJa: "ラーメン", nameEn: "Ramen", category: "food" },
    { nameJa: "寿司", nameEn: "Sushi", category: "food" },
    
    // Games & Tech
    { nameJa: "ゲーム", nameEn: "Gaming", category: "games" },
    { nameJa: "プログラミング", nameEn: "Programming", category: "tech" },
    { nameJa: "ロボット工学", nameEn: "Robotics", category: "tech" },
    { nameJa: "AI・機械学習", nameEn: "AI & Machine Learning", category: "tech" },
    
    // Travel & Outdoor
    { nameJa: "旅行", nameEn: "Travel", category: "travel" },
    { nameJa: "ハイキング", nameEn: "Hiking", category: "outdoor" },
    { nameJa: "キャンプ", nameEn: "Camping", category: "outdoor" },
    { nameJa: "サイクリング", nameEn: "Cycling", category: "outdoor" },
    
    // Language & Study
    { nameJa: "言語交換", nameEn: "Language Exchange", category: "language" },
    { nameJa: "英語学習", nameEn: "English Learning", category: "language" },
    { nameJa: "日本語学習", nameEn: "Japanese Learning", category: "language" },
    { nameJa: "韓国語学習", nameEn: "Korean Learning", category: "language" },
    { nameJa: "中国語学習", nameEn: "Chinese Learning", category: "language" },
    
    // Social
    { nameJa: "ボランティア", nameEn: "Volunteering", category: "social" },
    { nameJa: "国際交流", nameEn: "International Exchange", category: "social" },
    { nameJa: "飲み会", nameEn: "Social Drinking", category: "social" },
  ];

  await db.insert(hobbies).values(hobbyData);
  console.log(`Seeded ${hobbyData.length} hobbies`);

  // Seed stores (京都周辺の店舗)
  console.log("Seeding stores...");
  const storeData = [
    {
      name: "カフェ・ド・京都",
      nameEn: "Cafe de Kyoto",
      category: "カフェ",
      description: "同志社大学近くのおしゃれなカフェ。留学生と日本人学生の交流スポット。",
      address: "京都府京都市上京区今出川通烏丸東入",
      prefecture: "京都府",
      city: "京都市",
      latitude: "35.0304",
      longitude: "135.7625",
      imageUrl: null,
      websiteUrl: null,
      isActive: true,
    },
    {
      name: "京都ラーメン横丁",
      nameEn: "Kyoto Ramen Alley",
      category: "ラーメン",
      description: "本格的な京都ラーメンが楽しめる人気店。",
      address: "京都府京都市上京区今出川通",
      prefecture: "京都府",
      city: "京都市",
      latitude: "35.0312",
      longitude: "135.7630",
      imageUrl: null,
      websiteUrl: null,
      isActive: true,
    },
    {
      name: "ブックカフェ同志社",
      nameEn: "Book Cafe Doshisha",
      category: "書店・カフェ",
      description: "読書と勉強ができる静かなカフェ。",
      address: "京都府京都市上京区烏丸通",
      prefecture: "京都府",
      city: "京都市",
      latitude: "35.0298",
      longitude: "135.7618",
      imageUrl: null,
      websiteUrl: null,
      isActive: true,
    },
    {
      name: "居酒屋さくら",
      nameEn: "Izakaya Sakura",
      category: "居酒屋",
      description: "学生に人気の居酒屋。国際交流イベントも開催。",
      address: "京都府京都市上京区寺町通",
      prefecture: "京都府",
      city: "京都市",
      latitude: "35.0320",
      longitude: "135.7640",
      imageUrl: null,
      websiteUrl: null,
      isActive: true,
    },
    {
      name: "京都スポーツジム",
      nameEn: "Kyoto Sports Gym",
      category: "スポーツジム",
      description: "学生割引あり。最新設備完備。",
      address: "京都府京都市上京区堀川通",
      prefecture: "京都府",
      city: "京都市",
      latitude: "35.0290",
      longitude: "135.7600",
      imageUrl: null,
      websiteUrl: null,
      isActive: true,
    },
  ];

  const insertedStores = await db.insert(stores).values(storeData);
  console.log(`Seeded ${storeData.length} stores`);

  // Seed coupons
  console.log("Seeding coupons...");
  const now = new Date();
  const validFrom = now;
  const validUntil = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 days from now

  const couponData = [
    {
      storeId: 1, // カフェ・ド・京都
      title: "ドリンク10%オフ",
      titleEn: "10% Off Drinks",
      description: "全ドリンクメニュー10%割引",
      discountType: "percentage",
      discountValue: 10,
      pointCost: 50,
      validFrom,
      validUntil,
      maxRedemptions: 100,
      currentRedemptions: 0,
      isActive: true,
    },
    {
      storeId: 1, // カフェ・ド・京都
      title: "ケーキセット無料",
      titleEn: "Free Cake Set",
      description: "ドリンク注文でケーキ1個無料",
      discountType: "free_item",
      discountValue: null,
      pointCost: 100,
      validFrom,
      validUntil,
      maxRedemptions: 50,
      currentRedemptions: 0,
      isActive: true,
    },
    {
      storeId: 2, // 京都ラーメン横丁
      title: "ラーメン200円引き",
      titleEn: "200 Yen Off Ramen",
      description: "全ラーメンメニュー200円割引",
      discountType: "fixed_amount",
      discountValue: 200,
      pointCost: 80,
      validFrom,
      validUntil,
      maxRedemptions: 200,
      currentRedemptions: 0,
      isActive: true,
    },
    {
      storeId: 3, // ブックカフェ同志社
      title: "2時間利用無料",
      titleEn: "2 Hours Free",
      description: "カフェスペース2時間利用無料",
      discountType: "free_item",
      discountValue: null,
      pointCost: 60,
      validFrom,
      validUntil,
      maxRedemptions: 80,
      currentRedemptions: 0,
      isActive: true,
    },
    {
      storeId: 4, // 居酒屋さくら
      title: "飲み放題500円引き",
      titleEn: "500 Yen Off All-You-Can-Drink",
      description: "飲み放題コース500円割引",
      discountType: "fixed_amount",
      discountValue: 500,
      pointCost: 150,
      validFrom,
      validUntil,
      maxRedemptions: 60,
      currentRedemptions: 0,
      isActive: true,
    },
    {
      storeId: 5, // 京都スポーツジム
      title: "1日利用券",
      titleEn: "1-Day Pass",
      description: "ジム1日利用券",
      discountType: "free_item",
      discountValue: null,
      pointCost: 120,
      validFrom,
      validUntil,
      maxRedemptions: 40,
      currentRedemptions: 0,
      isActive: true,
    },
  ];

  await db.insert(coupons).values(couponData);
  console.log(`Seeded ${couponData.length} coupons`);

  console.log("Data seeding completed successfully!");
  process.exit(0);
}

seedData().catch((error) => {
  console.error("Error seeding data:", error);
  process.exit(1);
});
