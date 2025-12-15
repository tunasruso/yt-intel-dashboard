import { ENV } from '../constants';
import { VideoData, ChatMessage } from '../types';

// Helper to handle fetches with CORS proxy fallback
const fetchWithFallback = async (targetUrl: string, options: RequestInit) => {
  try {
    // Attempt 1: Direct Connection
    const response = await fetch(targetUrl, options);
    
    // If the server returns 4xx/5xx, it's not a CORS issue, so we usually don't want to retry via proxy 
    // UNLESS it's a 403/401 that might be geo-blocked or IP-blocked and a proxy might help.
    // However, if it's an Auth error (401) on the destination, proxy won't help unless credentials are wrong.
    // We'll treat standard failures as final, but catch network errors for proxying.
    if (!response.ok) {
        // If it's a 401 from MCP, we want to throw so we can fallback to Webhook
        if (response.status === 401) throw new Error("Unauthorized (401)");
        
        // For other errors, try to get text
        const errorText = await response.text().catch(() => response.statusText);
        throw new Error(`Server Error ${response.status}: ${errorText}`);
    }
    return response;
  } catch (error: any) {
    // Check if it's a CORS/Network error (TypeError: Failed to fetch)
    const isNetworkError = error.name === 'TypeError' && error.message === 'Failed to fetch';
    // Also retry 401s via proxy just in case it's an IP restriction, though unlikely to fix auth.
    // But mainly we want to proxy CORS errors.
    
    if (isNetworkError) {
      console.warn(`Direct fetch failed for ${targetUrl}. Retrying via proxy...`);
      const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(targetUrl);
      
      const proxyResponse = await fetch(proxyUrl, options);
      if (!proxyResponse.ok) {
        const errorText = await proxyResponse.text().catch(() => proxyResponse.statusText);
        throw new Error(`Proxy Error ${proxyResponse.status}: ${errorText}`);
      }
      return proxyResponse;
    }
    throw error;
  }
};

const fetchViaMCP = async (url: string): Promise<VideoData> => {
  const mcpUrl = ENV.mcpServerUrl || 'https://tunasruso.ru/mcp-server/http';

  const callMcp = async (method: string, params?: any, id: number = 1) => {
    const body = JSON.stringify({
      jsonrpc: "2.0",
      method,
      params,
      id
    });

    const response = await fetchWithFallback(mcpUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body
    });

    return await response.json();
  };

  console.log("Step 1: Discovering MCP tools...");
  const listResponse = await callMcp('tools/list', {}, 1);
  if (listResponse.error) throw new Error(`MCP List Error: ${listResponse.error.message}`);

  const tools = listResponse.result?.tools || [];
  const youtubeTool = tools.find((t: any) => {
      const name = t.name.toLowerCase();
      return name.includes('youtube') || name.includes('scrapper') || name.includes('n8n');
  });

  if (!youtubeTool) throw new Error("Compatible YouTube tool not found in MCP");

  console.log(`Step 2: Executing tool '${youtubeTool.name}'...`);
  const executionResponse = await callMcp('tools/call', {
    name: youtubeTool.name,
    arguments: { url }
  }, 2);

  if (executionResponse.error) throw new Error(`MCP Execution Error: ${executionResponse.error.message}`);

  const content = executionResponse.result?.content;
  if (!content || !Array.isArray(content)) throw new Error("Invalid MCP response format");

  const textData = content.find((c: any) => c.type === 'text')?.text;
  if (!textData) throw new Error("No text content in MCP response");

  try {
    const cleanJson = textData.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleanJson) as VideoData;
  } catch (e) {
      throw new Error("Failed to parse JSON from MCP response");
  }
};

const fetchViaWebhook = async (url: string): Promise<VideoData> => {
    const webhookUrl = ENV.n8nWebhook;
    console.log("Fallback: calling n8n webhook directly...");
    const response = await fetchWithFallback(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
    });
    return await response.json() as VideoData;
};

export const fetchVideoAnalysis = async (url: string): Promise<VideoData> => {
  // Strategy: Try MCP first (as requested), but fallback to Webhook if MCP is unauthorized or broken.
  try {
    return await fetchViaMCP(url);
  } catch (mcpError: any) {
    console.warn("MCP Analysis failed. Attempting Fallback.", mcpError.message);
    
    try {
      return await fetchViaWebhook(url);
    } catch (webhookError: any) {
      // If both fail, throw a detailed error
      console.error("All fetch methods failed.");
      throw new Error(`Analysis Failed. 
      Primary (MCP): ${mcpError.message}
      Fallback (Webhook): ${webhookError.message}`);
    }
  }
};

export const streamChatResponse = async (
  messages: ChatMessage[], 
  context: string,
  onChunk: (content: string) => void
): Promise<void> => {
  
  if (!ENV.openRouterKey) {
    onChunk("Error: OpenRouter API Key is missing.");
    return;
  }

  const systemMessage: ChatMessage = {
    role: 'system',
    content: `You are a helpful AI assistant analyzing a YouTube video. 
    Here is the transcript and context of the video: 
    ${context.substring(0, 100000)} 
    
    Answer the user's questions based on this context. Be concise and insightful.`
  };

  const allMessages = [systemMessage, ...messages];

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ENV.openRouterKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin, // Best practice for OpenRouter
        'X-Title': 'YT Intel Dashboard'
      },
      body: JSON.stringify({
        model: ENV.openRouterModel,
        messages: allMessages,
        stream: true,
      }),
    });

    if (!response.body) throw new Error('No response body');

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim() !== '');

      for (const line of lines) {
        if (line === 'data: [DONE]') return;
        if (line.startsWith('data: ')) {
          try {
            const json = JSON.parse(line.replace('data: ', ''));
            const content = json.choices[0]?.delta?.content || '';
            if (content) onChunk(content);
          } catch (e) {
            // Ignore parse errors for partial chunks
          }
        }
      }
    }
  } catch (error) {
    console.error("Chat Error:", error);
    onChunk("\n[Error processing chat request]");
  }
};