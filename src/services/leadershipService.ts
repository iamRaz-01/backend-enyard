import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { leadership } from "@/db/schema";
import { NewLeadership } from "@/types";

class LeadershipService {
  async getAllLeaderships() {
    return await db.select().from(leadership);
  }

  async createLeadership(data: NewLeadership) {
    const [newLeadership] = await db
      .insert(leadership)
      .values({
        ...data,
        order: data.order.toString(),
      })
      .returning();

    if (!newLeadership) {
      throw new Error("Failed to create leadership");
    }

    return newLeadership;
  }

  async updateLeadership(id: string, data: Partial<NewLeadership>) {
    const [updatedLeadership] = await db
      .update(leadership)
      .set(data)
      .where(eq(leadership.id, id))
      .returning();

    if (!updatedLeadership) {
      throw new Error("Failed to update leadership");
    }

    return updatedLeadership;
  }

  async deleteLeadership(id: string) {
    const [deletedLeadership] = await db
      .delete(leadership)
      .where(eq(leadership.id, id))
      .returning();

    if (!deletedLeadership) {
      throw new Error("Failed to delete leadership");
    }

    return deletedLeadership;
  }
}

const leadershipService = new LeadershipService();

export default leadershipService;
