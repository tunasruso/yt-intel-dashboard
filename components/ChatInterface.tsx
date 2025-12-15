import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';
import { streamChatResponse } from '../services/api';

interface ChatInterfaceProps {
  transcript: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ transcript }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! I have analyzed the video content. Ask me anything about it.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Create a placeholder for the AI response
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    let fullResponse = '';
    
    await streamChatResponse([...messages, userMsg], transcript, (chunk) => {
      fullResponse += chunk;
      setMessages(prev => {
        const newMsgs = [...prev];
        // Update the last message (the placeholder)
        newMsgs[newMsgs.length - 1] = { role: 'assistant', content: fullResponse };
        return newMsgs;
      });
    });

    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-surface border border-border rounded-2xl overflow-hidden relative">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-surfaceHighlight text-primary'}`}>
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    
                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user' 
                        ? 'bg-primary text-white rounded-tr-sm' 
                        : 'bg-surfaceHighlight text-textMain rounded-tl-sm border border-border'
                    }`}>
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                </div>
            ))}
            {isLoading && messages[messages.length - 1]?.content === '' && (
                <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-surfaceHighlight flex items-center justify-center flex-shrink-0">
                         <Sparkles className="animate-spin text-primary" size={16} />
                    </div>
                    <div className="flex items-center gap-1 h-10">
                        <span className="w-2 h-2 bg-textMuted rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-textMuted rounded-full animate-bounce delay-75"></span>
                        <span className="w-2 h-2 bg-textMuted rounded-full animate-bounce delay-150"></span>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-border bg-surface/50 backdrop-blur-md">
            <div className="relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about specific topics, summaries, or insights..."
                    className="w-full bg-[#0B0B0F] text-textMain border border-border rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-textMuted"
                    disabled={isLoading}
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 top-2 p-2 bg-primary text-white rounded-lg hover:bg-primaryHover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    </div>
  );
};
