import { Router, type IRouter } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, usersTable, premiumPurchasesTable, teacherSubscriptionsTable } from "@workspace/db";
import { GetAdminMetricsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/metrics", async (req, res): Promise<void> => {
  const [studentCount] = await db
    .select({ count: count() })
    .from(usersTable)
    .where(eq(usersTable.role, "student"));

  const [teacherCount] = await db
    .select({ count: count() })
    .from(usersTable)
    .where(eq(usersTable.role, "teacher"));

  const [paidStudentCount] = await db
    .select({ count: count() })
    .from(usersTable)
    .where(sql`${usersTable.role} = 'student' AND ${usersTable.active_term_paid} = true`);

  const [purchaseCount] = await db.select({ count: count() }).from(premiumPurchasesTable);
  const [subscriptionCount] = await db.select({ count: count() }).from(teacherSubscriptionsTable);

  const term_payments = (paidStudentCount?.count ?? 0) * 3000;
  const single_video_sales = (purchaseCount?.count ?? 0) * 100;
  const subscription_sales = (subscriptionCount?.count ?? 0) * 1000;
  const total_revenue = term_payments + single_video_sales + subscription_sales;

  res.json(
    GetAdminMetricsResponse.parse({
      total_students: studentCount?.count ?? 0,
      total_teachers: teacherCount?.count ?? 0,
      total_revenue,
    })
  );
});

export default router;
