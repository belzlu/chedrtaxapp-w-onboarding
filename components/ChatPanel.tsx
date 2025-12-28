
import React, { useState, useRef, useEffect } from 'react';
import { Message, Financials } from '../types';
import TaxProjectionCard from './TaxProjectionCard';

interface Props {
  messages: Message[];
  financials: Financials;
  potentialAdjustment: number;
  onSendMessage: (text: string) => void;
  onToggleSimulator: () => void;
  onScanQR: () => void;
  onFileUpload: (file: File) => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isProcessing: boolean;
}

const ChatPanel: React.FC<Props> = ({ 
    messages, 
    financials, 
    potentialAdjustment, 
    onSendMessage, 
    onToggleSimulator, 
    onScanQR,
    onFileUpload,
    isCollapsed, 
    toggleCollapse,
    isProcessing 
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false); // Simulated voice state
  const [uploadProgress, setUploadProgress] = useState(0); 
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  const handleSend = () => {
    if(!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
  };

  const toggleVoice = () => {
      // Simulate voice toggle visuals
      setIsListening(!isListening);
      if (!isListening) {
          setTimeout(() => setIsListening(false), 5000); // Auto-off after 5s for demo
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          
          // Show simulated progress bar then call parent handler
          setUploadProgress(10);
          const interval = setInterval(() => {
              setUploadProgress(prev => {
                  if (prev >= 100) {
                      clearInterval(interval);
                      setUploadProgress(0);
                      onFileUpload(file);
                      if (fileRef.current) fileRef.current.value = ''; // Reset
                      return 0;
                  }
                  return prev + 25;
              });
          }, 150);
      }
  };

  return (
    <aside 
        className={`bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 ease-in-out z-20 shadow-xl ${isCollapsed ? 'w-20' : 'w-96 md:w-[420px]'}`}
    >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
            {!isCollapsed && (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20">C</div>
                    <div>
                        <span className="font-bold text-slate-900 dark:text-white tracking-tight block leading-none">Chedr AI</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Personal Tax Advisor</span>
                    </div>
                </div>
            )}
            <div className={`flex ${isCollapsed ? 'w-full justify-center' : ''}`}>
                <button 
                    onClick={toggleCollapse}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <span className="material-symbols-rounded">{isCollapsed ? 'dock_to_right' : 'dock_to_left'}</span>
                </button>
            </div>
        </div>

        {/* Projection Area */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <TaxProjectionCard 
                financials={financials} 
                potentialAdjustment={potentialAdjustment}
                onClick={onToggleSimulator}
                isCollapsed={isCollapsed}
            />
        </div>

        {/* Chat Feed */}
        {!isCollapsed && (
            <>
                <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/30" ref={scrollRef}>
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-70">
                            <div className="w-16 h-16 bg-brand-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                                <span className="material-symbols-rounded text-3xl text-brand-500">smart_toy</span>
                            </div>
                            <p className="text-sm font-medium text-slate-500">Ready to optimize your taxes?</p>
                            <div className="grid grid-cols-1 gap-2 w-full">
                                {["Scan Receipts", "Connect Bank", "Estimate Refund"].map(action => (
                                    <button 
                                        key={action}
                                        onClick={() => onSendMessage(action)}
                                        className="py-2 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-brand-500 transition-colors"
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div key={msg.id} className={`flex gap-3 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-200 dark:bg-slate-700' : 'bg-gradient-to-br from-brand-500 to-orange-600 shadow-md'}`}>
                                    {msg.role === 'user' ? (
                                        <span className="material-symbols-rounded text-slate-500 text-sm">person</span>
                                    ) : (
                                        <span className="material-symbols-rounded text-white text-sm">smart_toy</span>
                                    )}
                                </div>
                                <div className="flex flex-col gap-2 max-w-[85%]">
                                    <div className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                        msg.role === 'user' 
                                        ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tr-sm border border-slate-200 dark:border-slate-700' 
                                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm border border-slate-200 dark:border-slate-700'
                                    }`}>
                                        <div dangerouslySetInnerHTML={{ __html: msg.content }} />
                                    </div>
                                    {msg.role === 'model' && msg.suggestions && (
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {msg.suggestions.map((s) => (
                                                <button 
                                                    key={s}
                                                    onClick={() => onSendMessage(s)}
                                                    className="px-3 py-1.5 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 text-xs font-semibold rounded-lg border border-brand-100 dark:border-brand-800 hover:bg-brand-100 dark:hover:bg-brand-900/40 transition-colors flex items-center gap-1 animate-slide-up"
                                                >
                                                    {s} <span className="material-symbols-rounded text-[10px]">arrow_forward</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                    
                    {isProcessing && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-orange-600 flex items-center justify-center shrink-0">
                                <span className="material-symbols-rounded text-white text-sm animate-spin">sync</span>
                            </div>
                            <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 shadow-sm flex gap-1 items-center h-10">
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 relative">
                    
                    {/* Visual Overlays */}
                    {isListening && (
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 animate-bounce">
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> Listening...
                        </div>
                    )}
                    {uploadProgress > 0 && (
                        <div className="absolute top-0 left-0 h-1 bg-brand-500 transition-all" style={{width: `${uploadProgress}%`}}></div>
                    )}

                    <div className={`relative flex items-end gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border transition-all ${isListening ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500'}`}>
                        {/* QR Scan Button */}
                        <button 
                            onClick={onScanQR}
                            className="p-2 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            title="Scan Document with Phone"
                        >
                            <span className="material-symbols-rounded text-xl">qr_code_scanner</span>
                        </button>

                        <button 
                            onClick={() => fileRef.current?.click()}
                            className="p-2 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            title="Upload File"
                        >
                            <span className="material-symbols-rounded text-xl">attach_file</span>
                        </button>
                        <input type="file" ref={fileRef} className="hidden" onChange={handleFileChange} />

                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={isListening ? "Listening..." : "Ask Chedr or enter data..."}
                            className="w-full bg-transparent border-none text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-0 resize-none max-h-32 py-2 px-1"
                            rows={1}
                        />
                        
                        <button 
                            onClick={toggleVoice}
                            className={`p-2 rounded-lg transition-colors ${isListening ? 'text-red-500 bg-red-100 hover:bg-red-200' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                        >
                            <span className="material-symbols-rounded text-xl">{isListening ? 'mic_off' : 'mic'}</span>
                        </button>

                        <button 
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="p-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-lg transition-colors shadow-sm"
                        >
                            <span className="material-symbols-rounded text-lg">arrow_upward</span>
                        </button>
                    </div>
                    <div className="mt-2 flex justify-between items-center text-[10px] text-slate-400">
                        <span className="flex items-center gap-1"><span className="material-symbols-rounded text-[10px]">lock</span> Private Context</span>
                        <span>Gemini 3 Pro</span>
                    </div>
                </div>
            </>
        )}
    </aside>
  );
};

export default ChatPanel;
