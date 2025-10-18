import { NextRequest, NextResponse } from 'next/server'
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { createDigest } from './digest-generator'

export async function POST(request: NextRequest) {
  try {
    const { x_post_ids } = await request.json()
    
    if (!x_post_ids || !Array.isArray(x_post_ids) || x_post_ids.length === 0) {
      return NextResponse.json(
        { error: 'X post IDs are required and must be a non-empty array' },
        { status: 400 }
      )
    }

    // Fetch all X posts from Convex
    const allXPosts = await fetchQuery(api.x.getRecentX)
    
    // Filter to get only the requested X posts
    const requestedXPosts = allXPosts.filter((post: Doc<"x">) => 
      x_post_ids.includes(post.x_id)
    )

    if (requestedXPosts.length === 0) {
      return NextResponse.json(
        { error: 'No matching X posts found' },
        { status: 404 }
      )
    }

    // Prepare X posts for digest generation
    const preparedXPosts = prepareXPostsForDigest(requestedXPosts)
    
    // Generate digest using AI
    const digest = await createDigest(preparedXPosts)
    
    return NextResponse.json({ digest })
    
  } catch (error) {
    console.error('Create digest API error:', error)
    return NextResponse.json(
      { error: 'Failed to create digest' },
      { status: 500 }
    )
  }
}

function prepareXPostsForDigest(xPosts: Doc<"x">[]): PreparedXPost[] {
  return xPosts.map((post) => ({
    x_id: post.x_id,
    text: post.text,
    created_at: post.created_at
  }))
}

export type PreparedXPost = {
  x_id: string;
  text: string;
  created_at: number;
}
