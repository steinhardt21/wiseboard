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

export const generateShareLink = mutation({
    args: {},
    handler: async (ctx) => {
        // Get the most recent flow
        const existingFlow = await ctx.db
            .query('flow')
            .order('desc')
            .first();
        
        if (!existingFlow) {
            throw new Error('No flow to share');
        }

        // Generate a unique share ID if it doesn't exist
        const shareId = existingFlow.share_id || crypto.randomUUID();
        
        // Update the flow with the share ID
        await ctx.db.patch(existingFlow._id, {
            share_id: shareId,
        });
        
        return shareId;
    },
});

export const getFlowByShareId = query({
    args: {
        share_id: v.string(),
    },
    handler: async (ctx, args) => {
        // Get flow by share ID
        const flow = await ctx.db
            .query('flow')
            .withIndex('by_share_id', (q) => q.eq('share_id', args.share_id))
            .first();
        
        return flow;
    },
});

