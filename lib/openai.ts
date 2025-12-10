import OpenAI from 'openai';

// Client cache with provider-specific instances
const clientCache: Record<string, OpenAI> = {};

// Supported AI providers
export type AIProvider = 'openai' | 'ollama' | 'custom';

// Get the configured AI provider from environment
export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER?.toLowerCase();
  
  // Validate provider
  if (provider && ['openai', 'ollama', 'custom'].includes(provider)) {
    return provider as AIProvider;
  }
  
  return 'openai'; // default
}

// Get the model name based on provider
export function getModelName(modelType: 'chat' | 'transcription'): string {
  const provider = getAIProvider();
  
  if (modelType === 'transcription') {
    // Transcription only works with OpenAI Whisper for now
    return 'whisper-1';
  }
  
  // Chat models
  switch (provider) {
    case 'ollama':
      return process.env.OLLAMA_MODEL || 'llama2';
    case 'custom':
      return process.env.CUSTOM_MODEL || 'gpt-3.5-turbo';
    case 'openai':
    default:
      return process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
  }
}

// Get OpenAI client (or OpenAI-compatible client)
export function getOpenAIClient() {
  const provider = getAIProvider();
  
  // Return cached client if available for this provider
  if (clientCache[provider]) {
    return clientCache[provider];
  }
  
  // For Ollama, use OpenAI-compatible endpoint
  if (provider === 'ollama') {
    const baseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1';
    
    clientCache[provider] = new OpenAI({
      apiKey: 'ollama', // Ollama doesn't require a real API key
      baseURL: baseURL,
    });
    
    return clientCache[provider];
  }
  
  // For custom OpenAI-compatible endpoints
  if (provider === 'custom') {
    if (!process.env.CUSTOM_API_KEY || !process.env.CUSTOM_BASE_URL) {
      throw new Error('CUSTOM_API_KEY and CUSTOM_BASE_URL are required for custom provider');
    }
    
    clientCache[provider] = new OpenAI({
      apiKey: process.env.CUSTOM_API_KEY,
      baseURL: process.env.CUSTOM_BASE_URL,
    });
    
    return clientCache[provider];
  }
  
  // Default OpenAI
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }
  
  clientCache[provider] = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  
  return clientCache[provider];
}

// Check if transcription is available for current provider
export function isTranscriptionAvailable(): boolean {
  const provider = getAIProvider();
  // Currently only OpenAI supports Whisper transcription
  return provider === 'openai';
}
