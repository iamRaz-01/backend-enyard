import { leadership } from "@/db/schema";

export type Leadership = typeof leadership.$inferSelect;
export type NewLeadership = typeof leadership.$inferInsert;

export interface LeadershipResponse {
  success: boolean;
  message: string;
  data?: Leadership | Leadership[];
}
