import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const premiumPurchasesTable = pgTable("premium_purchases", {
  id: serial("id").primaryKey(),
  student_id: integer("student_id").notNull(),
  video_id: integer("video_id").notNull(),
  purchase_timestamp: timestamp("purchase_timestamp").notNull().defaultNow(),
});

export const teacherSubscriptionsTable = pgTable("teacher_subscriptions", {
  id: serial("id").primaryKey(),
  student_id: integer("student_id").notNull(),
  teacher_id: integer("teacher_id").notNull(),
  expiry_date: timestamp("expiry_date").notNull(),
});

export const insertPremiumPurchaseSchema = createInsertSchema(premiumPurchasesTable).omit({ id: true, purchase_timestamp: true });
export type InsertPremiumPurchase = z.infer<typeof insertPremiumPurchaseSchema>;
export type PremiumPurchase = typeof premiumPurchasesTable.$inferSelect;

export const insertTeacherSubscriptionSchema = createInsertSchema(teacherSubscriptionsTable).omit({ id: true });
export type InsertTeacherSubscription = z.infer<typeof insertTeacherSubscriptionSchema>;
export type TeacherSubscription = typeof teacherSubscriptionsTable.$inferSelect;
