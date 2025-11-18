import { pgTable, text, timestamp, uuid, pgEnum } from "drizzle-orm/pg-core";

export const contactMethod = pgEnum("contactMethod", ["email", "sms"]);

export const businessApplication = pgTable("business_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull(),
  companySize: text("company_size").notNull(),
  currentChallenges: text("current_challenges").notNull(),
  goalsObjectives: text("goals_objectives").notNull(),
  timeline: text("timeline").notNull(),
  budgetRange: text("budget_range").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  preferredContactMethod: contactMethod("preferredContactMethod").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
