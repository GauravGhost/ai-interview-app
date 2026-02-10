import { NextRequest, NextResponse } from 'next/server';
import dbManager, { AIConfig } from '@/lib/database';

// GET - Retrieve all configurations or active configuration
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    if (activeOnly) {
      const activeConfig = await dbManager.getActiveConfig();
      return NextResponse.json({ config: activeConfig });
    }

    const configs = await dbManager.getAllConfigs();
    return NextResponse.json({ configs });
  } catch (error) {
    console.error('Error fetching configurations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configurations' },
      { status: 500 }
    );
  }
}

// POST - Create a new configuration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.provider || !['openai', 'ollama', 'custom'].includes(body.provider)) {
      return NextResponse.json(
        { error: 'Invalid or missing provider' },
        { status: 400 }
      );
    }

    // Validate provider-specific required fields
    if (body.provider === 'openai' && !body.openai_api_key) {
      return NextResponse.json(
        { error: 'OpenAI API key is required for OpenAI provider' },
        { status: 400 }
      );
    }

    if (body.provider === 'custom' && (!body.custom_api_key || !body.custom_base_url)) {
      return NextResponse.json(
        { error: 'Custom API key and base URL are required for custom provider' },
        { status: 400 }
      );
    }

    const config: Omit<AIConfig, 'id' | 'created_at' | 'updated_at'> = {
      provider: body.provider,
      openai_api_key: body.openai_api_key,
      openai_model: body.openai_model || 'gpt-3.5-turbo',
      ollama_base_url: body.ollama_base_url || 'http://localhost:11434/v1',
      ollama_model: body.ollama_model || 'llama2',
      custom_api_key: body.custom_api_key,
      custom_base_url: body.custom_base_url,
      custom_model: body.custom_model,
      is_active: body.is_active || false
    };

    const configId = await dbManager.saveConfig(config);
    
    return NextResponse.json(
      { message: 'Configuration saved successfully', id: configId },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving configuration:', error);
    return NextResponse.json(
      { error: 'Failed to save configuration' },
      { status: 500 }
    );
  }
}

// PUT - Update an existing configuration
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.id) {
      return NextResponse.json(
        { error: 'Configuration ID is required' },
        { status: 400 }
      );
    }

    // Validate provider if provided
    if (body.provider && !['openai', 'ollama', 'custom'].includes(body.provider)) {
      return NextResponse.json(
        { error: 'Invalid provider' },
        { status: 400 }
      );
    }

    const updateData: Partial<AIConfig> = {};
    
    // Only include fields that are provided
    if (body.provider) updateData.provider = body.provider;
    if (body.openai_api_key !== undefined) updateData.openai_api_key = body.openai_api_key;
    if (body.openai_model !== undefined) updateData.openai_model = body.openai_model;
    if (body.ollama_base_url !== undefined) updateData.ollama_base_url = body.ollama_base_url;
    if (body.ollama_model !== undefined) updateData.ollama_model = body.ollama_model;
    if (body.custom_api_key !== undefined) updateData.custom_api_key = body.custom_api_key;
    if (body.custom_base_url !== undefined) updateData.custom_base_url = body.custom_base_url;
    if (body.custom_model !== undefined) updateData.custom_model = body.custom_model;
    if (body.is_active !== undefined) updateData.is_active = body.is_active;

    await dbManager.updateConfig(body.id, updateData);
    
    return NextResponse.json({ message: 'Configuration updated successfully' });
  } catch (error) {
    console.error('Error updating configuration:', error);
    return NextResponse.json(
      { error: 'Failed to update configuration' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a configuration
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Configuration ID is required' },
        { status: 400 }
      );
    }

    await dbManager.deleteConfig(parseInt(id));
    
    return NextResponse.json({ message: 'Configuration deleted successfully' });
  } catch (error) {
    console.error('Error deleting configuration:', error);
    return NextResponse.json(
      { error: 'Failed to delete configuration' },
      { status: 500 }
    );
  }
}