export interface VideoData {
  title: string;
  channelName: string;
  channelUrl: string;
  viewCount: string | number;
  commentCount: string | number;
  likes: string | number;
  numberOfSubscribers: string | number;
  duration: string;
  description: string;
  snippet: string; // Thumbnail URL
  publishDate: string;
  videoUrl: string;
  report: string;
  cleanedTranscript: string;
  rawSubtitles?: any[];
  id?: string; // Supabase ID
  created_at?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export type TabOption = 'report' | 'transcript' | 'chat';

export interface EnvConfig {
  supabaseUrl: string;
  supabaseKey: string;
  openRouterKey: string;
  openRouterModel: string;
  n8nWebhook: string;
  mcpServerUrl?: string;
}