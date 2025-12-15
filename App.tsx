import React, { useState, useEffect } from 'react';
import { Search, Save, Menu, Loader2, FileText, MessageSquare, AlignLeft, ExternalLink, AlertCircle, Check } from 'lucide-react';
import { HistorySidebar } from './components/HistorySidebar';
import { VideoStats } from './components/VideoStats';
import { ChatInterface } from './components/ChatInterface';
import { VideoData, TabOption } from './types';
import { fetchVideoAnalysis } from './services/api';
import { fetchHistory, saveVideoToHistory } from './services/supabase';

const App = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<VideoData | null>(null);
  const [activeTab, setActiveTab] = useState<TabOption>('report');
  const [history, setHistory] = useState<VideoData[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const hist = await fetchHistory();
    setHistory(hist);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await fetchVideoAnalysis(url);
      setData(result);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || 'Failed to analyze video. Please check the URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaveStatus('saving');
    const success = await saveVideoToHistory(data);
    if (success) {
      await loadHistory(); // Refresh sidebar
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } else {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-textMain">
      <HistorySidebar
        history={history}
        onSelect={(video) => { setData(video); setActiveTab('report'); setError(null); }}
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-auto md:h-16 border-b border-border bg-surface/50 backdrop-blur-md flex flex-col md:flex-row items-center px-4 py-3 md:py-0 md:px-8 justify-between sticky top-0 z-10 gap-3 md:gap-0">
          <div className="flex items-center gap-4 w-full max-w-2xl">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 hover:bg-surfaceHighlight rounded-lg">
              <Menu size={20} />
            </button>

            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-4 h-4" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste YouTube URL here..."
                className="w-full bg-[#0B0B0F] border border-border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </form>

            <button
              onClick={(e) => handleSearch(e)}
              disabled={loading || !url}
              className="bg-primary hover:bg-primaryHover text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          {data && (
            <div className="hidden md:flex gap-2">
              <button
                onClick={handleSave}
                disabled={saveStatus === 'saving'}
                className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm transition-colors ${saveStatus === 'success' ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                  saveStatus === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/50' :
                    'bg-surfaceHighlight hover:bg-[#3F3F46] border-border'
                  }`}
              >
                {saveStatus === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> :
                  saveStatus === 'success' ? <Check className="w-4 h-4" /> :
                    saveStatus === 'error' ? <AlertCircle className="w-4 h-4" /> :
                      <Save className="w-4 h-4" />}
                {saveStatus === 'success' ? 'Saved' :
                  saveStatus === 'error' ? 'Failed' :
                    'Save'}
              </button>
              <a
                href={data.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-textMuted hover:text-white transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          )}
        </header>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">

          {/* Error Message Display */}
          {error && (
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Analysis Failed</p>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </div>
          )}

          {!data && !loading && !error && (
            <div className="h-full flex flex-col items-center justify-center text-textMuted space-y-4">
              <div className="w-20 h-20 bg-surfaceHighlight rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 opacity-50" />
              </div>
              <h2 className="text-xl font-semibold text-textMain">Ready to Analyze</h2>
              <p className="max-w-md text-center">Paste a YouTube URL above to extract insights, view detailed reports, and chat with the video content.</p>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <h3 className="text-lg font-medium text-textMain">Analyzing Video...</h3>
              <p className="text-textMuted animate-pulse max-w-sm text-center">
                This uses advanced AI to generate a detailed report. <br />
                It may take up to 60 seconds. Please wait.
              </p>
            </div>
          )}

          {data && (
            <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <VideoStats data={data} />

              {/* Tabs Navigation */}
              <div className="flex gap-2 mb-6 border-b border-border overflow-x-auto">
                <button
                  onClick={() => setActiveTab('report')}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'report'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-textMuted hover:text-textMain'
                    }`}
                >
                  <FileText size={16} /> Detailed Report
                </button>
                <button
                  onClick={() => setActiveTab('transcript')}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'transcript'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-textMuted hover:text-textMain'
                    }`}
                >
                  <AlignLeft size={16} /> Transcript
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'chat'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-textMuted hover:text-textMain'
                    }`}
                >
                  <MessageSquare size={16} /> AI Chat
                </button>
              </div>

              {/* Tab Content */}
              <div className="min-h-[400px] mb-10">
                {activeTab === 'report' && (
                  <div className="bg-surface border border-border rounded-2xl p-6 md:p-8">
                    <div className="prose prose-invert max-w-none prose-headings:text-textMain prose-p:text-textMuted prose-strong:text-white">
                      <div className="whitespace-pre-wrap font-light leading-relaxed">
                        {data.report}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'transcript' && (
                  <div className="bg-surface border border-border rounded-2xl p-6 md:p-8 h-[600px] overflow-y-auto">
                    <p className="whitespace-pre-wrap text-textMuted leading-relaxed font-mono text-sm">
                      {data.cleanedTranscript}
                    </p>
                  </div>
                )}

                {activeTab === 'chat' && (
                  <ChatInterface transcript={data.cleanedTranscript} />
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;