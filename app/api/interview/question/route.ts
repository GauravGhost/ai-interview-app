import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, getModelName } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { role, difficulty, questionNumber } = await request.json();

    if (!role || !difficulty) {
      return NextResponse.json(
        { error: 'Role and difficulty are required' },
        { status: 400 }
      );
    }

    const openai = getOpenAIClient();
    const model = getModelName('chat');

    const difficultyContext: Record<string, string> = {
      easy: 'Keep the question straightforward and focus on basic concepts.',
      medium: 'Ask a moderately challenging question that requires some experience.',
      hard: 'Ask an advanced, thought-provoking question that tests deep expertise.',
    };

    const contextText = difficultyContext[difficulty.toLowerCase()] || difficultyContext.medium;

    const prompt = `You are an experienced interviewer conducting a ${difficulty} difficulty interview for a ${role} position.

Generate a single, relevant interview question (Question #${questionNumber}) for this role.

${contextText}

Just provide the question without any preamble or additional text.`;

    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical interviewer who asks clear, relevant questions.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 200,
    });

    const question = completion.choices[0]?.message?.content?.trim() || 'Unable to generate question';

    return NextResponse.json({ question });
  } catch (error) {
    console.error('Error generating question:', error);
    return NextResponse.json(
      { error: 'Failed to generate question' },
      { status: 500 }
    );
  }
}
