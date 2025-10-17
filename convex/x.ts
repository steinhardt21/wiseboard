import { v } from "convex/values";
import { mutation, query } from "./_generated/server";


export const createX = mutation({
    args: {
        text: v.string(),
        x_id: v.string(),
    },
    returns: v.id('x'), 
    handler: async (ctx, args) => {
        // Check for existing record with the same x_id
        const existingRecord = await ctx.db
            .query('x')
            .filter((q) => q.eq(q.field('x_id'), args.x_id))
            .first();
        
        // If duplicate found, return the existing record's ID
        if (existingRecord) {
            console.log(`Duplicate found for x_id: ${args.x_id}, returning existing ID: ${existingRecord._id}`);
            return existingRecord._id;
        }
        
        // If no duplicate, insert new record
        return await ctx.db.insert('x', {
            text: args.text,
            x_id: args.x_id,
            created_at: Date.now(),
        });
    },
});

export const getRecentX = query({
    args: {},
    handler: async (ctx, args) => {
        return await ctx.db
            .query('x')
            .order('desc')
            .collect();
    },
}); 