import { createOpenAI } from '@ai-sdk/openai';

/**
 * OpenRouter provider - routes to 100+ models via a single API key.
 * Model format: 'provider/model-name' (e.g., 'anthropic/claude-sonnet-4', 'openai/gpt-4o')
 */
export const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

// Default model for agent execution - Haiku for cost efficiency
export const AGENT_MODEL = openrouter('anthropic/claude-haiku-4-5-latest');
