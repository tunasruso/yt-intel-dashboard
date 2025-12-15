import { createClient } from '@supabase/supabase-js';
import { ENV } from '../constants';
import { VideoData } from '../types';

// Initialize Supabase client only if keys are present to avoid runtime crashes on empty envs
const supabase = (ENV.supabaseUrl && ENV.supabaseKey)
  ? createClient(ENV.supabaseUrl, ENV.supabaseKey)
  : null;

export const saveVideoToHistory = async (video: VideoData): Promise<boolean> => {
  if (!supabase) {
    console.warn("Supabase not configured");
    return false;
  }

  try {
    // Upsert based on videoUrl to handle both insert and update atomically
    const { error } = await supabase
      .from('youtube_videos')
      .upsert({
        title: video.title,
        channelName: video.channelName,
        channelUrl: video.channelUrl,
        viewCount: video.viewCount,
        commentCount: video.commentCount,
        likes: video.likes,
        numberOfSubscribers: video.numberOfSubscribers,
        duration: video.duration,
        description: video.description,
        snippet: video.snippet,
        publishDate: video.publishDate,
        videoUrl: video.videoUrl,
        report: video.report,
        cleanedTranscript: video.cleanedTranscript
      }, { onConflict: 'videoUrl' });

    if (error) throw error;

    return true;
  } catch (error) {
    console.error("Error saving to Supabase:", error);
    return false;
  }
};

export const fetchHistory = async (): Promise<VideoData[]> => {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('youtube_videos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching history:", error);
    return [];
  }

  return data as VideoData[];
};
