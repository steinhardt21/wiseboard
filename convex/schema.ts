import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";


export default defineSchema({
  x: defineTable({
    text: v.string(),
    x_id: v.string(),
    created_at: v.number(),
  }),
  flow: defineTable({
    nodes: v.any(),
    edges: v.any(),
    viewport: v.optional(v.any()),
    updated_at: v.number(),
    share_id: v.optional(v.string()),
  }).index("by_share_id", ["share_id"]),
});