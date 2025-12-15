import React, { useState, useEffect, useRef } from 'react';
import { History, PlayCircle, Clock } from 'lucide-react';
import { VideoData } from '../types';

interface HistorySidebarProps {
  history: VideoData[];
  onSelect: (video: VideoData) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelect, isOpen, toggleSidebar }) => {
  const [width, setWidth] = useState(320);
  const isResizing = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      // Constrain width between 240px and 600px
      const newWidth = Math.max(240, Math.min(e.clientX, 600));
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = 'default';
      // Remove selection if any occurred during drag
      window.getSelection()?.removeAllRanges();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      <aside 
        style={{ width: `${width}px` }}
        className={`fixed md:sticky top-0 left-0 h-screen bg-surface border-r border-border transition-transform transform z-30 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        {/* Resizer Handle */}
        <div 
          className="absolute right-0 top-0 w-1.5 h-full cursor-col-resize hover:bg-primary z-50 transition-colors opacity-0 hover:opacity-100 group-hover:opacity-100"
          onMouseDown={(e) => {
             e.preventDefault();
             isResizing.current = true;
             document.body.style.cursor = 'col-resize';
          }}
        />

        <div className="p-6 border-b border-border flex items-center gap-3 overflow-hidden">
          <div className="p-2 bg-primary/20 rounded-lg flex-shrink-0">
             <History className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-bold text-lg tracking-tight truncate">YT Intel</h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="text-xs font-semibold text-textMuted uppercase tracking-wider mb-2 truncate">
            Recent Analysis
          </div>
          
          {history.length === 0 ? (
            <div className="text-center text-textMuted py-10 text-sm">
              No history yet. <br/> Analyze your first video!
            </div>
          ) : (
            history.map((item, idx) => (
              <div 
                key={item.id || idx}
                onClick={() => {
                    onSelect(item);
                    if(window.innerWidth < 768) toggleSidebar();
                }}
                className="group cursor-pointer p-3 rounded-xl hover:bg-surfaceHighlight border border-transparent hover:border-border transition-all duration-200"
              >
                <div className="flex gap-3">
                  <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-black">
                    <img 
                      src={item.snippet} 
                      alt="thumb" 
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <PlayCircle className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <h4 
                      className="text-sm font-medium text-textMain truncate leading-tight mb-1"
                      title={item.title} // Native tooltip on hover
                    >
                      {item.title}
                    </h4>
                    <p className="text-xs text-textMuted flex items-center gap-1">
                      <Clock className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{new Date(item.publishDate).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-border">
            <div className="bg-gradient-to-br from-primary/20 to-purple-900/10 p-4 rounded-xl border border-primary/20">
                <h5 className="text-sm font-semibold text-primary mb-1 truncate">Pro Tip</h5>
                <p className="text-xs text-textMuted">Chat with the video to extract specific quotes or summaries.</p>
            </div>
        </div>
      </aside>
    </>
  );
};