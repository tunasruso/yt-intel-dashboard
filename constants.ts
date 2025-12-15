import { EnvConfig } from './types';

// Accessing environment variables via type casting to avoid TypeScript errors with import.meta.env
const env = (import.meta as any).env;

export const ENV: EnvConfig = {
  supabaseUrl: env?.VITE_SUPABASE_URL || '',
  supabaseKey: env?.VITE_SUPABASE_ANON_KEY || '',
  openRouterKey: env?.VITE_OPENROUTER_API_KEY || '',
  openRouterModel: env?.VITE_OPENROUTER_MODEL || 'openai/gpt-4.1-mini',
  n8nWebhook: 'https://tunasruso.ru/webhook/f5ca642e-4082-4716-95e9-49ccd1d27828', // Legacy
  mcpServerUrl: 'https://tunasruso.ru/mcp-server/http' // New MCP Endpoint
};

export const MOCK_CHART_DATA = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 300 },
  { name: 'Thu', value: 200 },
  { name: 'Fri', value: 278 },
  { name: 'Sat', value: 189 },
];