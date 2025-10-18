import { generateObject } from 'ai'
import { anthropic } from '@ai-sdk/anthropic'
import { z } from 'zod'


export async function searchX(question: string) {
    const context = getXs()
    const systemPrompt = getSystemPrompt(context)
    
    const { object: arrayOfXIds } = await generateObject({
        model: anthropic("claude-4-sonnet-20250514"),
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: question
          }
        ],
        schema: z.array(z.object({
            x_id: z.string(),
        })),
      })

    return arrayOfXIds
}

function getXs() {

    return `
    You are a helpful assistant that can search for the most relevant X post for the following question:
    `

}

function getSystemPrompt(context: string) {
    return `
    You are a helpful assistant that can search for the most relevant X post for the following question: ${context}
    `
}
