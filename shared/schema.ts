
import { pgTable, text, serial, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull(),
  phone: text("phone"),
  address: text("address"),
  rating: text("rating"),
  niche: text("niche").notNull(),
  city: text("city").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

export const searchSchema = z.object({
  niche: z.string().min(1, "Niche is required"),
  city: z.string().min(1, "City is required"),
  apiKey: z.string().optional(), // Allow user to provide their own key
});

export type SearchRequest = z.infer<typeof searchSchema>;
