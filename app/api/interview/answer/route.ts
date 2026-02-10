import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, getModelName } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { question, role, difficulty } = await request.json();

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const openai = await getOpenAIClient();
    const model = await getModelName('chat');

    const difficultyContext: Record<string, string> = {
      easy: 'Provide a clear, straightforward answer focusing on basic concepts.',
      medium: 'Provide a comprehensive answer with some technical depth and examples.',
      hard: 'Provide a detailed, expert-level answer with advanced concepts and real-world scenarios.',
    };

    const contextText = difficultyContext[difficulty?.toLowerCase()] || difficultyContext.medium;

    const prompt = `You are an expert ${role} professional providing a model answer to an interview question.

Question: ${question}

${contextText}

Provide a well-structured, professional answer that demonstrates expertise in ${role}. Include:
- Key concepts and definitions
- Practical examples where relevant
- Best practices
- Common pitfalls to avoid (if applicable)

Keep the answer comprehensive but concise, suitable for an interview setting.`;

    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: `You are an expert ${role} professional who provides clear, accurate, and comprehensive answers to technical interview questions.`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const answer = completion.choices[0]?.message?.content?.trim() || 'Unable to generate answer';

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Error generating answer:', error);
    return NextResponse.json(
      { error: 'Failed to generate answer' },
      { status: 500 }
    );
  }
}