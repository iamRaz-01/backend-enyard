import { businessApplication } from "@/db/schema";

export type BusinessApplication = typeof businessApplication.$inferSelect;
export type NewBusinessApplication = typeof businessApplication.$inferInsert;

export interface CreateBusinessApplicationRequest {
  name: string;
  description: string;
}

export interface BusinessApplicationResponse {
  success: boolean;
  message: string;
  data?: BusinessApplication | BusinessApplication[];
}
