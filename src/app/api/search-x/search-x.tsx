import { generateObject } from 'ai'
import { anthropic } from '@ai-sdk/anthropic'
import { z } from 'zod'

export type PreparedX = {
    x_id: string;
    text: string;
}

export async function searchX(question: string, preparedXs: PreparedX[]) {
    const systemPrompt = getSystemPrompt(preparedXs)
    
    const { object } = await generateObject({
        model: anthropic("claude-4-sonnet-20250514"),
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Find the most relevant X posts for this question: ${question}`
          }
        ],
        schema: z.object({
            results: z.array(z.object({
                x_id: z.string().describe('The ID of one of the X posts that is most relevant to the question'),
            })).describe('An array of up to 9 X post IDs that are most relevant to the question'),
        }),
      })


    return object.results
}

function getSystemPrompt(preparedXs: PreparedX[]) {
    const xPostsList = preparedXs.map((x) => `ID: ${x.x_id}\nText: ${x.text}`).join('\n\n')

    console.log('xPostsList ', xPostsList)
    
    return `
    You are a helpful assistant that can search for the most relevant X post from the following list: ${xPostsList}
    `
}
