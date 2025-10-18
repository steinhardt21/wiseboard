import { NextRequest, NextResponse } from 'next/server'
import { fetchQuery } from "convex/nextjs";

import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { searchX } from '@/app/api/search-x/search-x'
import type { PreparedX } from '@/app/api/search-x/search-x'

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json()
    
    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    const availableXs = await fetchQuery(api.x.getRecentX)
    const preparedXs = prepareXs(availableXs)

    const results = await searchX(question, preparedXs)

    
    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search X API error:', error)
    return NextResponse.json(
      { error: 'Failed to search X posts' },
      { status: 500 }
    )
  }
}


function prepareXs(xs: Doc<"x">[]): PreparedX[] {
  return xs.map((x) => {
    return {
      x_id: x.x_id,
      text: x.text,
    }
  })
}