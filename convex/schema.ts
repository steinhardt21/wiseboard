import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";


export default defineSchema({
  x: defineTable({
    text: v.string(),
    x_id: v.string(),
    created_at: v.number(),
  }),
});