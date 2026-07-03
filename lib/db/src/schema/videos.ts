import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const videosTable = pgTable("videos", {
  id: serial("id").primaryKey(),
  teacher_id: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  video_url: text("video_url").notNull(),
  tier_type: text("tier_type").notNull().default("base"), // 'base' | 'premium'
  price_kes: real("price_kes").notNull().default(0),
  upload_timestamp: timestamp("upload_timestamp").notNull().defaultNow(),
});

export const insertVideoSchema = createInsertSchema(videosTable).omit({ id: true, upload_timestamp: true });
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videosTable.$inferSelect;
