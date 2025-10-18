import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const saveFlow = mutation({
    args: {
        nodes: v.any(),
        edges: v.any(),
        viewport: v.optional(v.any()),
    },
    handler: async (ctx, args) => {
        // Get the most recent flow (we'll keep only one)
        const existingFlow = await ctx.db
            .query('flow')
            .order('desc')
            .first();
        
        if (existingFlow) {
            // Update existing flow
            await ctx.db.patch(existingFlow._id, {
                nodes: args.nodes,
                edges: args.edges,
                viewport: args.viewport,
                updated_at: Date.now(),
            });
            return existingFlow._id;
        } else {
            // Create new flow
            return await ctx.db.insert('flow', {
                nodes: args.nodes,
                edges: args.edges,
                viewport: args.viewport,
                updated_at: Date.now(),
            });
        }
    },
});

export const getFlow = query({
    args: {},
    handler: async (ctx) => {
        // Get the most recent flow
        const flow = await ctx.db
            .query('flow')
            .order('desc')
            .first();
        
        return flow;
    },
});

