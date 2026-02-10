import { NextRequest, NextResponse } from 'next/server';
import { getOpenAIClient, isTranscriptionAvailable, getAIProvider, getModelName } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      );
    }

    // Check if transcription is available for the current provider
    if (!(await isTranscriptionAvailable())) {
      const provider = await getAIProvider();
      return NextResponse.json(
        { 
          error: `Audio transcription is not available for provider: ${provider}. Please use OpenAI provider for transcription support.`,
          fallback: 'Please type your response instead of recording audio.' 
        },
        { status: 400 }
      );
    }

    const openai = await getOpenAIClient();

    // Convert File to format accepted by OpenAI
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: await getModelName('transcription'),
      language: 'en',
    });

    return NextResponse.json({ transcription: transcription.text });
  } catch (error) {
    console.error('Error transcribing audio:', error);
    return NextResponse.json(
      { error: 'Failed to transcribe audio' },
      { status: 500 }
    );
  }
}
