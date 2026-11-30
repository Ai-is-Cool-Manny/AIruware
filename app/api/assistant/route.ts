import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

function extractJsonObject(raw: string): Record<string, unknown> {
    const cleaned = raw
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim()
    try {
        return JSON.parse(cleaned)
    } catch {
        const match = cleaned.match(/\{[\s\S]*\}/)
        if (match) {
            return JSON.parse(match[0])
        }
        throw new Error('AI 返回格式解析失败，请重试')
    }
}

export async function POST(request: NextRequest) {
    try {
        const { sentence } = await request.json()

        if (!sentence || typeof sentence !== 'string') {
            return NextResponse.json(
                { error: 'Invalid input: sentence is required' },
                { status: 400 }
            )
        }

        const apiKey = process.env.OPENAI_API_KEY
        if (!apiKey) {
            return NextResponse.json(
                {
                    error: 'API key not configured. Please set OPENAI_API_KEY in your environment variables.',
                    improvedSentence: sentence,
                    explanation: '请在环境变量或 .env.local 文件中配置 OPENAI_API_KEY。',
                },
                { status: 503 }
            )
        }

        const baseURL =
            process.env.OPENAI_BASE_URL || 'https://discovery-api.intern-ai.org.cn/v1'
        const model = process.env.OPENAI_MODEL || 'qwen3.8-27b'

        const openai = new OpenAI({
            apiKey,
            baseURL,
        })

        const completion = await openai.chat.completions.create({
            model,
            messages: [
                {
                    role: 'system',
                    content: `You are an expert English language tutor specializing in helping Chinese students improve their English expressions, particularly in the context of Chinese ceramics and Ru ware (汝瓷).

Your task is to:
1. Analyze the student's English sentence
2. Provide a more natural, idiomatic version if needed
3. Explain why your version is better (in Chinese)
4. Highlight any grammar points that need attention (in Chinese)
5. Suggest vocabulary improvements (in Chinese)

Return ONLY a valid JSON object (no markdown fences) with the following structure:
{
  "improvedSentence": "The improved English sentence",
  "explanation": "Detailed explanation in Chinese of why this is better",
  "grammarPoints": ["Grammar point 1", "Grammar point 2"],
  "vocabularyTips": ["Vocabulary tip 1", "Vocabulary tip 2"]
}

If the original sentence is already perfect, use it as the improvedSentence and explain that it's already well-written.`,
                },
                {
                    role: 'user',
                    content: sentence,
                },
            ],
            temperature: 0.7,
            max_tokens: 1500,
        })

        const responseContent = completion.choices[0]?.message?.content
        if (!responseContent) {
            throw new Error('No response from AI model')
        }

        const parsedResponse = extractJsonObject(responseContent)

        return NextResponse.json({
            improvedSentence:
                (parsedResponse.improvedSentence as string) || sentence,
            explanation: (parsedResponse.explanation as string) || '无法生成解释',
            grammarPoints: Array.isArray(parsedResponse.grammarPoints)
                ? parsedResponse.grammarPoints
                : [],
            vocabularyTips: Array.isArray(parsedResponse.vocabularyTips)
                ? parsedResponse.vocabularyTips
                : [],
        })
    } catch (error) {
        console.error('Error in assistant API:', error)

        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        )
    }
}
