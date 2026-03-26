import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sql } from "drizzle-orm";

export const analysesTable = sqliteTable("analyses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  headline: text("headline"),
  articleText: text("article_text").notNull(),
  label: text("label").notNull(),
  confidence: real("confidence").notNull(),
  topWords: text("top_words").notNull(),
  analyzedAt: text("analyzed_at").default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`).notNull(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, analyzedAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
