import { NextRequest, NextResponse } from 'next/server';
import dbManager from '@/lib/database';

// POST - Set a configuration as active
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.id) {
      return NextResponse.json(
        { error: 'Configuration ID is required' },
        { status: 400 }
      );
    }

    await dbManager.setActiveConfig(body.id);
    
    return NextResponse.json({ message: 'Configuration activated successfully' });
  } catch (error) {
    console.error('Error activating configuration:', error);
    return NextResponse.json(
      { error: 'Failed to activate configuration' },
      { status: 500 }
    );
  }
}