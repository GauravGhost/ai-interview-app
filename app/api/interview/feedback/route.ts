import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, getModelName } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { question, answer, topic, difficulty } = await request.json();

    if (!question || !answer) {
      return NextResponse.json(
        { error: 'Question and answer are required' },
        { status: 400 }
      );
    }

    const openai = await getOpenAIClient();
    const model = await getModelName('chat');

    const prompt = `You are an expert interviewer providing feedback on an interview response.

Topic: ${topic || 'General Interview'}
Difficulty Level: ${difficulty || 'Medium'}

Interview Question:
${question}

Candidate's Answer:
${answer}

Provide detailed, constructive feedback on this answer. Include:
1. What the candidate did well
2. Areas that need improvement
3. Specific suggestions for how to improve
4. An overall assessment

Be encouraging but honest. Format your feedback in a clear, easy-to-read manner.`;

    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are an experienced interviewer providing constructive, detailed feedback to help candidates improve their interview skills.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const feedback = completion.choices[0]?.message?.content?.trim() || 'Unable to generate feedback';

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Error generating feedback:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback' },
      { status: 500 }
    );
  }
}
