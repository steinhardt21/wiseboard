import { generateText } from 'ai'
import { anthropic } from '@ai-sdk/anthropic'
import type { PreparedXPost } from './route'

export async function createDigest(xPosts: PreparedXPost[]): Promise<string> {
  const systemPrompt = getDigestSystemPrompt(xPosts)

  const { text } = await generateText({
    model: anthropic("claude-3-haiku-20240307"),
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: `Create a comprehensive digest of these ${xPosts.length} X posts of maximum 200 words (hard limit). Focus on key insights, themes, and actionable takeaways.`
      }
    ]
  })

  return text
}

function getDigestSystemPrompt(xPosts: PreparedXPost[]): string {
  const postsContent = xPosts
    .map((post, index) => `${index + 1}. ${post.text}`)
    .join('\n\n')

  return `You are an expert content analyst and writer. Your task is to create an engaging, insightful digest from the provided X posts.

X Posts to analyze:
${postsContent}

Your digest should:
1. **Identify Key Themes**: Extract the main topics and patterns across all posts
2. **Highlight Insights**: Pull out the most valuable insights, advice, or observations
3. **Create Engaging Titles**: Generate compelling section headers
4. **Provide Actionable Takeaways**: Include practical advice readers can implement
5. **Maintain Readability**: Use clear, engaging prose with good structure

Format your response as a well-structured digest with:
- An engaging title/headline
- Key themes and insights organized in sections
- Bullet points for easy scanning
- A conclusion with main takeaways

Write in an engaging, professional tone that would appeal to someone interested in the topics covered in these posts.`
}
