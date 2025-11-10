import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean, decimal } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * User profiles table
 */
export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  userType: mysqlEnum("userType", ["japanese", "international"]).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  bio: text("bio"),
  bioEn: text("bioEn"),
  bioZh: text("bioZh"),
  bioKo: text("bioKo"),
  bioEs: text("bioEs"),
  bioFr: text("bioFr"),
  profileImageUrl: text("profileImageUrl"),
  languagesSpoken: json("languagesSpoken").$type<string[]>(),
  languagesLearning: json("languagesLearning").$type<string[]>(),
  // Location info for regional matching
  prefecture: varchar("prefecture", { length: 50 }), // 都道府県
  city: varchar("city", { length: 100 }), // 市区町村
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;

/**
 * User points table
 */
export const userPoints = mysqlTable("userPoints", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  totalPoints: int("totalPoints").default(0).notNull(),
  availablePoints: int("availablePoints").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPoints = typeof userPoints.$inferSelect;
export type InsertUserPoints = typeof userPoints.$inferInsert;

/**
 * Point history table
 */
export const pointHistory = mysqlTable("pointHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  points: int("points").notNull(), // Positive for earning, negative for spending
  type: mysqlEnum("type", ["match_nearby", "match_accepted", "event_join", "coupon_redeem", "bonus"]).notNull(),
  description: text("description"),
  relatedMatchId: int("relatedMatchId").references(() => matches.id),
  relatedEventId: int("relatedEventId").references(() => events.id),
  relatedCouponId: int("relatedCouponId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointHistory = typeof pointHistory.$inferSelect;
export type InsertPointHistory = typeof pointHistory.$inferInsert;

/**
 * Stores/Shops master table
 */
export const stores = mysqlTable("stores", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  nameEn: varchar("nameEn", { length: 200 }),
  category: varchar("category", { length: 100 }), // カフェ、レストラン、書店など
  description: text("description"),
  address: text("address"),
  prefecture: varchar("prefecture", { length: 50 }),
  city: varchar("city", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  imageUrl: text("imageUrl"),
  websiteUrl: text("websiteUrl"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Store = typeof stores.$inferSelect;
export type InsertStore = typeof stores.$inferInsert;

/**
 * Coupons table
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  storeId: int("storeId").notNull().references(() => stores.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  titleEn: varchar("titleEn", { length: 200 }),
  description: text("description"),
  discountType: mysqlEnum("discountType", ["percentage", "fixed_amount", "free_item"]).notNull(),
  discountValue: int("discountValue"), // Percentage (10 = 10%) or fixed amount in yen
  pointCost: int("pointCost").notNull(), // Points required to redeem
  imageUrl: text("imageUrl"),
  validFrom: timestamp("validFrom").notNull(),
  validUntil: timestamp("validUntil").notNull(),
  maxRedemptions: int("maxRedemptions"), // Total available
  currentRedemptions: int("currentRedemptions").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * User coupons (redeemed coupons)
 */
export const userCoupons = mysqlTable("userCoupons", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  couponId: int("couponId").notNull().references(() => coupons.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["active", "used", "expired"]).default("active").notNull(),
  redeemedAt: timestamp("redeemedAt").defaultNow().notNull(),
  usedAt: timestamp("usedAt"),
  expiresAt: timestamp("expiresAt").notNull(),
  qrCode: varchar("qrCode", { length: 255 }), // QR code for in-store verification
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCoupon = typeof userCoupons.$inferSelect;
export type InsertUserCoupon = typeof userCoupons.$inferInsert;

/**
 * Hobbies/Interests master table
 */
export const hobbies = mysqlTable("hobbies", {
  id: int("id").autoincrement().primaryKey(),
  nameJa: varchar("nameJa", { length: 100 }).notNull(),
  nameEn: varchar("nameEn", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Hobby = typeof hobbies.$inferSelect;
export type InsertHobby = typeof hobbies.$inferInsert;

/**
 * User hobbies junction table
 */
export const userHobbies = mysqlTable("userHobbies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  hobbyId: int("hobbyId").notNull().references(() => hobbies.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserHobby = typeof userHobbies.$inferSelect;
export type InsertUserHobby = typeof userHobbies.$inferInsert;

/**
 * Events table
 */
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 200 }),
  eventDate: timestamp("eventDate").notNull(),
  maxParticipants: int("maxParticipants"),
  imageUrl: text("imageUrl"),
  relatedHobbyId: int("relatedHobbyId").references(() => hobbies.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

/**
 * Event participants junction table
 */
export const eventParticipants = mysqlTable("eventParticipants", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["interested", "confirmed", "cancelled"]).default("interested").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventParticipant = typeof eventParticipants.$inferSelect;
export type InsertEventParticipant = typeof eventParticipants.$inferInsert;

/**
 * Matches table
 */
export const matches = mysqlTable("matches", {
  id: int("id").autoincrement().primaryKey(),
  user1Id: int("user1Id").notNull().references(() => users.id, { onDelete: "cascade" }),
  user2Id: int("user2Id").notNull().references(() => users.id, { onDelete: "cascade" }),
  matchScore: int("matchScore"),
  isNearby: boolean("isNearby").default(false).notNull(), // Whether users are in nearby regions
  distance: decimal("distance", { precision: 10, scale: 2 }), // Distance in km
  status: mysqlEnum("status", ["pending", "accepted", "rejected"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Match = typeof matches.$inferSelect;
export type InsertMatch = typeof matches.$inferInsert;

/**
 * Translation cache table
 */
export const translationCache = mysqlTable("translationCache", {
  id: int("id").autoincrement().primaryKey(),
  sourceText: text("sourceText").notNull(),
  sourceLang: varchar("sourceLang", { length: 10 }).notNull(),
  targetLang: varchar("targetLang", { length: 10 }).notNull(),
  translatedText: text("translatedText").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TranslationCache = typeof translationCache.$inferSelect;
export type InsertTranslationCache = typeof translationCache.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  points: one(userPoints, {
    fields: [users.id],
    references: [userPoints.userId],
  }),
  hobbies: many(userHobbies),
  createdEvents: many(events),
  eventParticipations: many(eventParticipants),
  matchesAsUser1: many(matches, { relationName: "user1Matches" }),
  matchesAsUser2: many(matches, { relationName: "user2Matches" }),
  pointHistory: many(pointHistory),
  userCoupons: many(userCoupons),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const userPointsRelations = relations(userPoints, ({ one }) => ({
  user: one(users, {
    fields: [userPoints.userId],
    references: [users.id],
  }),
}));

export const pointHistoryRelations = relations(pointHistory, ({ one }) => ({
  user: one(users, {
    fields: [pointHistory.userId],
    references: [users.id],
  }),
  match: one(matches, {
    fields: [pointHistory.relatedMatchId],
    references: [matches.id],
  }),
  event: one(events, {
    fields: [pointHistory.relatedEventId],
    references: [events.id],
  }),
}));

export const storesRelations = relations(stores, ({ many }) => ({
  coupons: many(coupons),
}));

export const couponsRelations = relations(coupons, ({ one, many }) => ({
  store: one(stores, {
    fields: [coupons.storeId],
    references: [stores.id],
  }),
  userCoupons: many(userCoupons),
}));

export const userCouponsRelations = relations(userCoupons, ({ one }) => ({
  user: one(users, {
    fields: [userCoupons.userId],
    references: [users.id],
  }),
  coupon: one(coupons, {
    fields: [userCoupons.couponId],
    references: [coupons.id],
  }),
}));

export const hobbiesRelations = relations(hobbies, ({ many }) => ({
  users: many(userHobbies),
  events: many(events),
}));

export const userHobbiesRelations = relations(userHobbies, ({ one }) => ({
  user: one(users, {
    fields: [userHobbies.userId],
    references: [users.id],
  }),
  hobby: one(hobbies, {
    fields: [userHobbies.hobbyId],
    references: [hobbies.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  creator: one(users, {
    fields: [events.creatorId],
    references: [users.id],
  }),
  relatedHobby: one(hobbies, {
    fields: [events.relatedHobbyId],
    references: [hobbies.id],
  }),
  participants: many(eventParticipants),
}));

export const eventParticipantsRelations = relations(eventParticipants, ({ one }) => ({
  event: one(events, {
    fields: [eventParticipants.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [eventParticipants.userId],
    references: [users.id],
  }),
}));

export const matchesRelations = relations(matches, ({ one }) => ({
  user1: one(users, {
    fields: [matches.user1Id],
    references: [users.id],
    relationName: "user1Matches",
  }),
  user2: one(users, {
    fields: [matches.user2Id],
    references: [users.id],
    relationName: "user2Matches",
  }),
}));
