import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, premiumPurchasesTable, teacherSubscriptionsTable } from "@workspace/db";
import {
  SimulateTermPaymentBody,
  SimulateTermPaymentResponse,
  SimulatePremiumPaymentBody,
  SimulatePremiumPaymentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/payments/simulate-term", async (req, res): Promise<void> => {
  const parsed = SimulateTermPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { student_id } = parsed.data;
  const [student] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, student_id));

  if (!student || student.role !== "student") {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  await db
    .update(usersTable)
    .set({ active_term_paid: true })
    .where(eq(usersTable.id, student_id));

  res.json(
    SimulateTermPaymentResponse.parse({
      status: "success",
      message: `KES 3,000 Term Access payment processed successfully for ${student.name}.`,
    })
  );
});

router.post("/payments/simulate-premium", async (req, res): Promise<void> => {
  const parsed = SimulatePremiumPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { student_id, payment_type, video_id, teacher_id } = parsed.data;

  if (payment_type === "single") {
    if (!video_id) {
      res.status(400).json({ error: "video_id is required for single payment" });
      return;
    }
    await db.insert(premiumPurchasesTable).values({ student_id, video_id });
    res.json(
      SimulatePremiumPaymentResponse.parse({
        status: "success",
        message: "Single video paywall unlocked successfully.",
      })
    );
    return;
  }

  if (payment_type === "subscription") {
    if (!teacher_id) {
      res.status(400).json({ error: "teacher_id is required for subscription payment" });
      return;
    }
    const expiry_date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.insert(teacherSubscriptionsTable).values({ student_id, teacher_id, expiry_date });
    res.json(
      SimulatePremiumPaymentResponse.parse({
        status: "success",
        message: "30-Day Premium Teacher Pass generated successfully.",
      })
    );
    return;
  }

  res.status(400).json({ error: "Unsupported payment type" });
});

export default router;
