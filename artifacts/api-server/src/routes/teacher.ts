import { Router, type IRouter } from "express";
import { eq, and, gte, count } from "drizzle-orm";
import { db, videosTable, premiumPurchasesTable, teacherSubscriptionsTable } from "@workspace/db";
import { GetTeacherMetricsParams, GetTeacherMetricsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/teacher/:teacherId/metrics", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.teacherId) ? req.params.teacherId[0] : req.params.teacherId;
  const params = GetTeacherMetricsParams.safeParse({ teacherId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { teacherId } = params.data;
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [weeklyCount] = await db
    .select({ count: count() })
    .from(videosTable)
    .where(
      and(
        eq(videosTable.teacher_id, teacherId),
        eq(videosTable.tier_type, "base"),
        gte(videosTable.upload_timestamp, oneWeekAgo)
      )
    );

  const videos = await db.select().from(videosTable).where(eq(videosTable.teacher_id, teacherId));
  const videoIds = videos.map((v) => v.id);

  let single_unlock_earnings = 0;
  if (videoIds.length > 0) {
    const [purchaseCount] = await db
      .select({ count: count() })
      .from(premiumPurchasesTable)
      .where(
        eq(premiumPurchasesTable.video_id, videoIds[0]) // simplified for single teacher
      );
    // Count all purchases for this teacher's videos
    let totalPurchases = 0;
    for (const vid of videoIds) {
      const [pc] = await db
        .select({ count: count() })
        .from(premiumPurchasesTable)
        .where(eq(premiumPurchasesTable.video_id, vid));
      totalPurchases += pc?.count ?? 0;
    }
    single_unlock_earnings = totalPurchases * 100;
  }

  const [subscriptionCount] = await db
    .select({ count: count() })
    .from(teacherSubscriptionsTable)
    .where(eq(teacherSubscriptionsTable.teacher_id, teacherId));

  const subscription_earnings = (subscriptionCount?.count ?? 0) * 1000;
  const total_earnings = single_unlock_earnings + subscription_earnings;

  const uploadedVideos = videos.map((v) => ({
    id: v.id,
    title: v.title,
    tier_type: v.tier_type as "base" | "premium",
    price_kes: v.price_kes,
    views: 42, // baseline mock metric
  }));

  res.json(
    GetTeacherMetricsResponse.parse({
      weekly_count: weeklyCount?.count ?? 0,
      total_earnings,
      videos: uploadedVideos,
    })
  );
});

export default router;
