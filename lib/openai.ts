import OpenAI from 'openai';
import dbManager, { AIConfig } from './database';

// Client cache with provider-specific instances
const clientCache: Record<string, OpenAI> = {};

// Supported AI providers
export type AIProvider = 'openai' | 'ollama' | 'custom';

// Get the active configuration from database
async function getActiveConfig(): Promise<AIConfig | null> {
  try {
    return await dbManager.getActiveConfig();
  } catch (error) {
    console.error('Error fetching active config:', error);
    return null;
  }
}

// Get the configured AI provider from database or fallback to environment
export async function getAIProvider(): Promise<AIProvider> {
  const activeConfig = await getActiveConfig();
  
  if (activeConfig) {
    return activeConfig.provider;
  }
  
  // Fallback to environment variables
  const provider = process.env.AI_PROVIDER?.toLowerCase();
  
  // Validate provider
  if (provider && ['openai', 'ollama', 'custom'].includes(provider)) {
    return provider as AIProvider;
  }
  
  return 'openai'; // default
}

// Get the model name based on provider
export async function getModelName(modelType: 'chat' | 'transcription'): Promise<string> {
  const activeConfig = await getActiveConfig();
  const provider = await getAIProvider();
  
  if (modelType === 'transcription') {
    // Transcription only works with OpenAI Whisper for now
    return 'whisper-1';
  }
  
  // Chat models - prefer database config over environment
  if (activeConfig) {
    switch (provider) {
      case 'ollama':
        return activeConfig.ollama_model || 'llama2';
      case 'custom':
        return activeConfig.custom_model || 'gpt-3.5-turbo';
      case 'openai':
      default:
        return activeConfig.openai_model || 'gpt-3.5-turbo';
    }
  }
  
  // Fallback to environment variables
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
export async function getOpenAIClient(): Promise<OpenAI> {
  const activeConfig = await getActiveConfig();
  const provider = await getAIProvider();
  
  // Create a cache key that includes config ID to handle config changes
  const cacheKey = activeConfig ? `${provider}-${activeConfig.id}` : provider;
  
  // Return cached client if available for this provider/config
  if (clientCache[cacheKey]) {
    return clientCache[cacheKey];
  }
  
  // For Ollama, use OpenAI-compatible endpoint
  if (provider === 'ollama') {
    const baseURL = activeConfig?.ollama_base_url || process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1';
    
    clientCache[cacheKey] = new OpenAI({
      apiKey: 'ollama', // Ollama doesn't require a real API key
      baseURL: baseURL,
    });
    
    return clientCache[cacheKey];
  }
  
  // For custom OpenAI-compatible endpoints
  if (provider === 'custom') {
    const apiKey = activeConfig?.custom_api_key || process.env.CUSTOM_API_KEY;
    const baseURL = activeConfig?.custom_base_url || process.env.CUSTOM_BASE_URL;
    
    if (!apiKey || !baseURL) {
      throw new Error('Custom API key and base URL are required for custom provider');
    }
    
    clientCache[cacheKey] = new OpenAI({
      apiKey: apiKey,
      baseURL: baseURL,
    });
    
    return clientCache[cacheKey];
  }
  
  // Default OpenAI
  const apiKey = activeConfig?.openai_api_key || process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not configured. Please set up your configuration in /config');
  }
  
  clientCache[cacheKey] = new OpenAI({
    apiKey: apiKey,
  });
  
  return clientCache[cacheKey];
}

// Check if transcription is available for current provider
export async function isTranscriptionAvailable(): Promise<boolean> {
  const provider = await getAIProvider();
  // Currently only OpenAI supports Whisper transcription
  return provider === 'openai';
}

// Clear the client cache (useful when configurations change)
export function clearClientCache(): void {
  Object.keys(clientCache).forEach(key => {
    delete clientCache[key];
  });
}
