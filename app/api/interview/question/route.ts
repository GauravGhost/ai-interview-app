import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, getModelName } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { role, difficulty, questionNumber, previousQuestions } = await request.json();

    // Use role as topic if topic is not provided
    const topic = role;

    if (!topic) {
      return NextResponse.json(
        { error: 'Role is required' },
        { status: 400 }
      );
    }

    const openai = await getOpenAIClient();
    const model = await getModelName('chat');

    const difficultyContext: Record<string, string> = {
      easy: 'Keep the question straightforward and focus on basic concepts.',
      medium: 'Ask a moderately challenging question that requires some experience.',
      hard: 'Ask an advanced, thought-provoking question that tests deep expertise.',
    };

    const contextText = difficultyContext[difficulty.toLowerCase()] || difficultyContext.medium;

    const currentQuestionNumber = questionNumber || (previousQuestions?.length || 0) + 1;
    
    const prompt = `You are an experienced interviewer conducting a ${difficulty} difficulty interview about ${topic}.

Generate a single, relevant interview question (Question #${currentQuestionNumber}) about ${topic}.

${contextText}

${previousQuestions && previousQuestions.length > 0 ? 
  `Previous questions asked: ${previousQuestions.join(', ')}. Make sure this question is different and doesn't repeat previous topics.` : 
  ''
}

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
