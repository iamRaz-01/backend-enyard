import {
  uuid,
  numeric,
  pgTable,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";

export const leadership = pgTable("leadership", {
  id: uuid("id").primaryKey().defaultRandom(),
  order: numeric("order").notNull(),
  role: varchar("role").notNull(),
  fullName: varchar("full_name").notNull(),
  description: varchar("description").notNull(),
  image: varchar("image").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
