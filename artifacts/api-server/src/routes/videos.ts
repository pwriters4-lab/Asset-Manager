import { Router, type IRouter } from "express";
import { eq, and, gt } from "drizzle-orm";
import { db, usersTable, videosTable, premiumPurchasesTable, teacherSubscriptionsTable } from "@workspace/db";
import {
  ListVideosQueryParams,
  ListVideosResponse,
  UploadVideoBody,
  UploadVideoResponse,
} from "@workspace/api-zod";

const SAMPLE_URLS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
];

const router: IRouter = Router();

router.get("/videos", async (req, res): Promise<void> => {
  const parsed = ListVideosQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { student_id } = parsed.data;

  const student = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, student_id))
    .then((rows) => rows[0] ?? null);

  const videos = await db.select().from(videosTable).orderBy(videosTable.upload_timestamp);
  const teachers = await db.select().from(usersTable).where(eq(usersTable.role, "teacher"));
  const teacherMap = new Map(teachers.map((t) => [t.id, t.name]));

  const now = new Date();
  const output = await Promise.all(
    videos.map(async (v) => {
      let has_access = false;

      if (student && student.active_term_paid) {
        if (v.tier_type === "base") {
          has_access = true;
        } else {
          const purchased = await db
            .select()
            .from(premiumPurchasesTable)
            .where(
              and(
                eq(premiumPurchasesTable.student_id, student_id),
                eq(premiumPurchasesTable.video_id, v.id)
              )
            )
            .then((rows) => rows[0] ?? null);

          const subscribed = await db
            .select()
            .from(teacherSubscriptionsTable)
            .where(
              and(
                eq(teacherSubscriptionsTable.student_id, student_id),
                eq(teacherSubscriptionsTable.teacher_id, v.teacher_id),
                gt(teacherSubscriptionsTable.expiry_date, now)
              )
            )
            .then((rows) => rows[0] ?? null);

          if (purchased || subscribed) has_access = true;
        }
      }

      return {
        id: v.id,
        title: v.title,
        description: v.description ?? null,
        video_url: has_access ? v.video_url : "",
        tier_type: v.tier_type as "base" | "premium",
        price_kes: v.price_kes,
        teacher_id: v.teacher_id,
        teacher_name: teacherMap.get(v.teacher_id) ?? "Unknown Instructor",
        has_access,
      };
    })
  );

  res.json(ListVideosResponse.parse(output));
});

router.post("/videos", async (req, res): Promise<void> => {
  const parsed = UploadVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { teacher_id, title, description, tier_type, price_kes } = parsed.data;
  const video_url = SAMPLE_URLS[Math.floor(Math.random() * SAMPLE_URLS.length)];

  await db.insert(videosTable).values({
    teacher_id,
    title,
    description,
    video_url,
    tier_type,
    price_kes: tier_type === "premium" ? (price_kes ?? 100) : 0,
  });

  res.status(201).json(UploadVideoResponse.parse({ status: "success", message: "Video successfully published." }));
});

export default router;
