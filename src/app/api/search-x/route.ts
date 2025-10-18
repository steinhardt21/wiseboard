import { NextRequest, NextResponse } from 'next/server'
import { searchX } from '@/ai/search-x'

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json()
    
    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    // const results = await searchX(question)
    const results = [{ x_id: '123' }, { x_id: '456' }]
    
    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search X API error:', error)
    return NextResponse.json(
      { error: 'Failed to search X posts' },
      { status: 500 }
    )
  }
}
