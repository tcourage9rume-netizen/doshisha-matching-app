import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { 
  profiles, 
  hobbies, 
  userHobbies, 
  events, 
  eventParticipants, 
  matches,
  translationCache,
  userPoints,
  pointHistory,
  stores,
  coupons,
  userCoupons
} from "../drizzle/schema";
import { eq, and, or, inArray, sql, gt, lt, gte, lte, desc } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Helper function to award points
async function awardPoints(
  db: any,
  userId: number,
  points: number,
  type: "match_nearby" | "match_accepted" | "event_join" | "coupon_redeem" | "bonus",
  description: string,
  relatedMatchId?: number,
  relatedEventId?: number,
  relatedCouponId?: number
) {
  // Get or create user points
  const [userPoint] = await db
    .select()
    .from(userPoints)
    .where(eq(userPoints.userId, userId))
    .limit(1);

  if (userPoint) {
    await db
      .update(userPoints)
      .set({
        totalPoints: userPoint.totalPoints + points,
        availablePoints: userPoint.availablePoints + points,
        updatedAt: new Date(),
      })
      .where(eq(userPoints.userId, userId));
  } else {
    await db.insert(userPoints).values({
      userId,
      totalPoints: points,
      availablePoints: points,
    });
  }

  // Record in history
  await db.insert(pointHistory).values({
    userId,
    points,
    type,
    description,
    relatedMatchId,
    relatedEventId,
    relatedCouponId,
  });
}

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Profile management
  profile: router({
    uploadAvatar: protectedProcedure
      .input(z.object({
        imageData: z.string(), // base64 encoded image
        fileName: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Convert base64 to buffer
        const base64Data = input.imageData.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const extension = input.fileName.split('.').pop() || 'jpg';
        const uniqueFileName = `avatar-${ctx.user.id}-${timestamp}.${extension}`;
        
        // Upload to S3 using storage helper
        const { storagePut } = await import("./_core/storage");
        const result = await storagePut(uniqueFileName, buffer, `image/${extension}`);
        
        // Update profile with new avatar URL
        await db
          .update(profiles)
          .set({
            profileImageUrl: result.url,
            updatedAt: new Date(),
          })
          .where(eq(profiles.userId, ctx.user.id));
        
        return { success: true, avatarUrl: result.url };
      }),
    get: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const [profile] = await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, ctx.user.id))
        .limit(1);
      return profile || null;
    }),

    upsert: protectedProcedure
      .input(z.object({
        userType: z.enum(["japanese", "international"]),
        nationality: z.string().optional(),
        bio: z.string(),
        profileImageUrl: z.string().optional(),
        languagesSpoken: z.array(z.string()).optional(),
        languagesLearning: z.array(z.string()).optional(),
        prefecture: z.string().optional(),
        city: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [existing] = await db
          .select()
          .from(profiles)
          .where(eq(profiles.userId, ctx.user.id))
          .limit(1);

        if (existing) {
          await db
            .update(profiles)
            .set({
              ...input,
              updatedAt: new Date(),
            })
            .where(eq(profiles.userId, ctx.user.id));
          return { success: true, profileId: existing.id };
        } else {
          const insertData: any = {
            userId: ctx.user.id,
            ...input,
          };
          const [result] = await db.insert(profiles).values(insertData);
          return { success: true, profileId: result.insertId };
        }
      }),

    getById: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const [profile] = await db
          .select()
          .from(profiles)
          .where(eq(profiles.userId, input.userId))
          .limit(1);
        return profile || null;
      }),
  }),

  // Translation
  translation: router({
    translateBio: protectedProcedure
      .input(z.object({
        text: z.string(),
        sourceLang: z.string().default("ja"),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const targetLangs = ["en", "zh", "ko", "es", "fr"];
        const translations: Record<string, string> = {};

        for (const targetLang of targetLangs) {
          const [cached] = await db
            .select()
            .from(translationCache)
            .where(
              and(
                eq(translationCache.sourceText, input.text),
                eq(translationCache.sourceLang, input.sourceLang),
                eq(translationCache.targetLang, targetLang)
              )
            )
            .limit(1);

          if (cached) {
            translations[targetLang] = cached.translatedText;
          } else {
            const prompt = `Translate the following text from ${input.sourceLang} to ${targetLang}. Only return the translated text without any explanation:\n\n${input.text}`;
            const result = await invokeLLM({ messages: [{ role: "user", content: prompt }] });
            const translatedText = result.choices[0].message.content as string;
            translations[targetLang] = translatedText;

            await db.insert(translationCache).values({
              sourceText: input.text,
              sourceLang: input.sourceLang,
              targetLang,
              translatedText,
            });
          }
        }

        return translations;
      }),

    updateProfileTranslations: protectedProcedure
      .input(z.object({
        bioEn: z.string().optional(),
        bioZh: z.string().optional(),
        bioKo: z.string().optional(),
        bioEs: z.string().optional(),
        bioFr: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .update(profiles)
          .set({
            ...input,
            updatedAt: new Date(),
          })
          .where(eq(profiles.userId, ctx.user.id));
        return { success: true };
      }),
  }),

  // Hobby management
  hobby: router({
    list: publicProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return await db.select().from(hobbies);
    }),

    getUserHobbies: protectedProcedure
      .input(z.object({ userId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const targetUserId = input.userId || ctx.user.id;
        return await db
          .select({
            id: hobbies.id,
            nameJa: hobbies.nameJa,
            nameEn: hobbies.nameEn,
            category: hobbies.category,
          })
          .from(userHobbies)
          .innerJoin(hobbies, eq(userHobbies.hobbyId, hobbies.id))
          .where(eq(userHobbies.userId, targetUserId));
      }),

    setUserHobbies: protectedProcedure
      .input(z.object({ hobbyIds: z.array(z.number()) }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db.delete(userHobbies).where(eq(userHobbies.userId, ctx.user.id));

        if (input.hobbyIds.length > 0) {
          await db.insert(userHobbies).values(
            input.hobbyIds.map(hobbyId => ({
              userId: ctx.user.id,
              hobbyId,
            }))
          );
        }

        return { success: true };
      }),
  }),

  // Matching with regional bonus
  matching: router({
    findMatches: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const myHobbies = await db
        .select({ hobbyId: userHobbies.hobbyId })
        .from(userHobbies)
        .where(eq(userHobbies.userId, ctx.user.id));

      if (myHobbies.length === 0) {
        return [];
      }

      const myHobbyIds = myHobbies.map((h: { hobbyId: number }) => h.hobbyId);

      const matchedUsers = await db
        .select({
          userId: userHobbies.userId,
          hobbyId: userHobbies.hobbyId,
        })
        .from(userHobbies)
        .where(
          and(
            inArray(userHobbies.hobbyId, myHobbyIds),
            sql`${userHobbies.userId} != ${ctx.user.id}`
          )
        );

      const userScores = new Map<number, number>();
      matchedUsers.forEach((match: { userId: number; hobbyId: number }) => {
        const currentScore = userScores.get(match.userId) || 0;
        userScores.set(match.userId, currentScore + 1);
      });

      // Get my location
      const [myProfile] = await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, ctx.user.id))
        .limit(1);

      // Get matched users' profiles
      const matchedUserIds = Array.from(userScores.keys());
      const matchedProfiles = await db
        .select()
        .from(profiles)
        .where(inArray(profiles.userId, matchedUserIds));

      // Calculate distances and add regional bonus
      const sortedMatches = matchedProfiles
        .map(profile => {
          const score = userScores.get(profile.userId) || 0;
          let distance = null;
          let isNearby = false;

          if (myProfile?.latitude && myProfile?.longitude && 
              profile.latitude && profile.longitude) {
            distance = calculateDistance(
              Number(myProfile.latitude),
              Number(myProfile.longitude),
              Number(profile.latitude),
              Number(profile.longitude)
            );
            // Consider nearby if within 10km
            isNearby = distance <= 10;
          }

          return {
            userId: profile.userId,
            score,
            distance,
            isNearby,
            profile,
          };
        })
        .sort((a, b) => {
          // Prioritize nearby matches
          if (a.isNearby && !b.isNearby) return -1;
          if (!a.isNearby && b.isNearby) return 1;
          return b.score - a.score;
        })
        .slice(0, 20);

      return sortedMatches;
    }),

    sendMatchRequest: protectedProcedure
      .input(z.object({ targetUserId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [existing] = await db
          .select()
          .from(matches)
          .where(
            or(
              and(
                eq(matches.user1Id, ctx.user.id),
                eq(matches.user2Id, input.targetUserId)
              ),
              and(
                eq(matches.user1Id, input.targetUserId),
                eq(matches.user2Id, ctx.user.id)
              )
            )
          )
          .limit(1);

        if (existing) {
          return { success: false, message: "Match already exists" };
        }

        const myHobbies = await db
          .select({ hobbyId: userHobbies.hobbyId })
          .from(userHobbies)
          .where(eq(userHobbies.userId, ctx.user.id));

        const targetHobbies = await db
          .select({ hobbyId: userHobbies.hobbyId })
          .from(userHobbies)
          .where(eq(userHobbies.userId, input.targetUserId));

        const myHobbyIds = new Set(myHobbies.map((h: { hobbyId: number }) => h.hobbyId));
        const commonHobbies = targetHobbies.filter((h: { hobbyId: number }) => myHobbyIds.has(h.hobbyId));

        // Get profiles to calculate distance
        const [myProfile] = await db
          .select()
          .from(profiles)
          .where(eq(profiles.userId, ctx.user.id))
          .limit(1);

        const [targetProfile] = await db
          .select()
          .from(profiles)
          .where(eq(profiles.userId, input.targetUserId))
          .limit(1);

        let distance = null;
        let isNearby = false;

        if (myProfile?.latitude && myProfile?.longitude && 
            targetProfile?.latitude && targetProfile?.longitude) {
          distance = calculateDistance(
            Number(myProfile.latitude),
            Number(myProfile.longitude),
            Number(targetProfile.latitude),
            Number(targetProfile.longitude)
          );
          isNearby = distance <= 10;
        }

        const [result] = await db.insert(matches).values({
          user1Id: ctx.user.id,
          user2Id: input.targetUserId,
          matchScore: commonHobbies.length,
          isNearby,
          distance: distance ? distance.toString() : null,
          status: "pending",
        });

        // Award points for nearby match
        if (isNearby) {
          await awardPoints(
            db,
            ctx.user.id,
            50,
            "match_nearby",
            "近隣地域でのマッチングボーナス",
            result.insertId
          );
        }

        return { success: true, isNearby, distance };
      }),

    acceptMatch: protectedProcedure
      .input(z.object({ matchId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [match] = await db
          .select()
          .from(matches)
          .where(eq(matches.id, input.matchId))
          .limit(1);

        if (!match || match.user2Id !== ctx.user.id) {
          return { success: false, message: "Invalid match" };
        }

        await db
          .update(matches)
          .set({ status: "accepted", updatedAt: new Date() })
          .where(eq(matches.id, input.matchId));

        // Award points to both users
        await awardPoints(
          db,
          match.user1Id,
          30,
          "match_accepted",
          "マッチング成立",
          input.matchId
        );

        await awardPoints(
          db,
          match.user2Id,
          30,
          "match_accepted",
          "マッチング成立",
          input.matchId
        );

        return { success: true };
      }),

    getMyMatches: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return await db
        .select()
        .from(matches)
        .where(
          or(
            eq(matches.user1Id, ctx.user.id),
            eq(matches.user2Id, ctx.user.id)
          )
        );
    }),
  }),

  // Points system
  points: router({
    getMyPoints: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const [points] = await db
        .select()
        .from(userPoints)
        .where(eq(userPoints.userId, ctx.user.id))
        .limit(1);

      return points || { totalPoints: 0, availablePoints: 0 };
    }),

    getHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        return await db
          .select()
          .from(pointHistory)
          .where(eq(pointHistory.userId, ctx.user.id))
          .orderBy(desc(pointHistory.createdAt))
          .limit(input.limit);
      }),
  }),

  // Store management
  store: router({
    list: publicProcedure
      .input(z.object({
        prefecture: z.string().optional(),
        city: z.string().optional(),
        category: z.string().optional(),
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const conditions = [eq(stores.isActive, true)];
        
        if (input.prefecture) {
          conditions.push(eq(stores.prefecture, input.prefecture));
        }
        if (input.city) {
          conditions.push(eq(stores.city, input.city));
        }
        if (input.category) {
          conditions.push(eq(stores.category, input.category));
        }

        return await db
          .select()
          .from(stores)
          .where(and(...conditions))
          .limit(input.limit);
      }),

    getById: publicProcedure
      .input(z.object({ storeId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [store] = await db
          .select()
          .from(stores)
          .where(eq(stores.id, input.storeId))
          .limit(1);

        return store || null;
      }),
  }),

  // Coupon management
  coupon: router({
    list: publicProcedure
      .input(z.object({
        storeId: z.number().optional(),
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const now = new Date();
        const conditions = [
          eq(coupons.isActive, true),
          lte(coupons.validFrom, now),
          gte(coupons.validUntil, now)
        ];

        if (input.storeId) {
          conditions.push(eq(coupons.storeId, input.storeId));
        }

        return await db
          .select()
          .from(coupons)
          .where(and(...conditions))
          .limit(input.limit);
      }),

    redeem: protectedProcedure
      .input(z.object({ couponId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Get coupon details
        const [coupon] = await db
          .select()
          .from(coupons)
          .where(eq(coupons.id, input.couponId))
          .limit(1);

        if (!coupon) {
          return { success: false, message: "Coupon not found" };
        }

        if (!coupon.isActive) {
          return { success: false, message: "Coupon is not active" };
        }

        const now = new Date();
        if (now < coupon.validFrom || now > coupon.validUntil) {
          return { success: false, message: "Coupon is not valid at this time" };
        }

        if (coupon.maxRedemptions && coupon.currentRedemptions >= coupon.maxRedemptions) {
          return { success: false, message: "Coupon redemption limit reached" };
        }

        // Check user points
        const [userPoint] = await db
          .select()
          .from(userPoints)
          .where(eq(userPoints.userId, ctx.user.id))
          .limit(1);

        if (!userPoint || userPoint.availablePoints < coupon.pointCost) {
          return { success: false, message: "Insufficient points" };
        }

        // Deduct points
        await db
          .update(userPoints)
          .set({
            availablePoints: userPoint.availablePoints - coupon.pointCost,
            updatedAt: new Date(),
          })
          .where(eq(userPoints.userId, ctx.user.id));

        // Record point usage
        await db.insert(pointHistory).values({
          userId: ctx.user.id,
          points: -coupon.pointCost,
          type: "coupon_redeem",
          description: `クーポン交換: ${coupon.title}`,
          relatedCouponId: coupon.id,
        });

        // Update coupon redemption count
        await db
          .update(coupons)
          .set({
            currentRedemptions: coupon.currentRedemptions + 1,
            updatedAt: new Date(),
          })
          .where(eq(coupons.id, input.couponId));

        // Create user coupon
        const qrCode = `COUPON-${ctx.user.id}-${input.couponId}-${Date.now()}`;
        const expiresAt = new Date(Math.min(
          coupon.validUntil.getTime(),
          Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days from now
        ));

        const [result] = await db.insert(userCoupons).values({
          userId: ctx.user.id,
          couponId: input.couponId,
          status: "active",
          expiresAt,
          qrCode,
        });

        return {
          success: true,
          userCouponId: result.insertId,
          qrCode,
          expiresAt,
        };
      }),

    getMyCoupons: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      return await db
        .select({
          userCoupon: userCoupons,
          coupon: coupons,
          store: stores,
        })
        .from(userCoupons)
        .innerJoin(coupons, eq(userCoupons.couponId, coupons.id))
        .innerJoin(stores, eq(coupons.storeId, stores.id))
        .where(eq(userCoupons.userId, ctx.user.id))
        .orderBy(desc(userCoupons.createdAt));
    }),

    useCoupon: protectedProcedure
      .input(z.object({ userCouponId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [userCoupon] = await db
          .select()
          .from(userCoupons)
          .where(
            and(
              eq(userCoupons.id, input.userCouponId),
              eq(userCoupons.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!userCoupon) {
          return { success: false, message: "Coupon not found" };
        }

        if (userCoupon.status !== "active") {
          return { success: false, message: "Coupon is not active" };
        }

        if (new Date() > userCoupon.expiresAt) {
          await db
            .update(userCoupons)
            .set({ status: "expired", updatedAt: new Date() })
            .where(eq(userCoupons.id, input.userCouponId));
          return { success: false, message: "Coupon has expired" };
        }

        await db
          .update(userCoupons)
          .set({
            status: "used",
            usedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(userCoupons.id, input.userCouponId));

        return { success: true };
      }),
  }),

  // Events
  event: router({
    list: publicProcedure
      .input(z.object({
        hobbyId: z.number().optional(),
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        let query = db.select().from(events);

        if (input.hobbyId) {
          query = query.where(eq(events.relatedHobbyId, input.hobbyId)) as any;
        }

        return await query.limit(input.limit);
      }),

    getById: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const [event] = await db
          .select()
          .from(events)
          .where(eq(events.id, input.eventId))
          .limit(1);
        return event || null;
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        location: z.string().optional(),
        eventDate: z.date(),
        maxParticipants: z.number().optional(),
        imageUrl: z.string().optional(),
        relatedHobbyId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const [result] = await db.insert(events).values({
          creatorId: ctx.user.id,
          ...input,
        });
        return { success: true, eventId: result.insertId };
      }),

    join: protectedProcedure
      .input(z.object({
        eventId: z.number(),
        status: z.enum(["interested", "confirmed"]).default("interested"),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const [existing] = await db
          .select()
          .from(eventParticipants)
          .where(
            and(
              eq(eventParticipants.eventId, input.eventId),
              eq(eventParticipants.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (existing) {
          await db
            .update(eventParticipants)
            .set({ status: input.status, updatedAt: new Date() })
            .where(eq(eventParticipants.id, existing.id));
        } else {
          await db.insert(eventParticipants).values({
            eventId: input.eventId,
            userId: ctx.user.id,
            status: input.status,
          });

          // Award points for joining event
          if (input.status === "confirmed") {
            await awardPoints(
              db,
              ctx.user.id,
              20,
              "event_join",
              "イベント参加",
              undefined,
              input.eventId
            );
          }
        }

        return { success: true };
      }),

    getParticipants: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        return await db
          .select()
          .from(eventParticipants)
          .where(eq(eventParticipants.eventId, input.eventId));
      }),

    getMyEvents: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return await db
        .select({
          event: events,
          participation: eventParticipants,
        })
        .from(eventParticipants)
        .innerJoin(events, eq(eventParticipants.eventId, events.id))
        .where(eq(eventParticipants.userId, ctx.user.id));
    }),
  }),
});

export type AppRouter = typeof appRouter;
