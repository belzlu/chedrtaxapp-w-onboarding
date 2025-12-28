import React, { useState, useRef, useEffect } from 'react';
import { Message, Financials, Transaction, TaxDocument } from '../types';
import { sendMessageToGemini, analyzeTaxDocument, connectLiveSession, disconnectLiveSession } from '../services/geminiService';

interface Props {
  financials: Financials;
  onUpdateFinancials: (data: Partial<Financials>) => void;
  onAddTransaction: (tx: Transaction) => void;
  onAddDocument: (doc: TaxDocument) => void;
  messages: Message[];
  addMessage: (role: 'user' | 'model', content: string) => void;
}

const ChatInterface: React.FC<Props> = ({ financials, onUpdateFinancials, onAddTransaction, onAddDocument, messages, addMessage }) => {
  const [inputValue, setInputValue] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Live Mode Visualizer
  const animateLive = () => {
    const canvas = liveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Simple mock visualization for voice activity
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const time = Date.now() / 200;
    const bars = 5;
    const width = canvas.width / bars;
    
    ctx.fillStyle = '#f97316'; // Brand orange
    for(let i=0; i<bars; i++) {
        const h = Math.abs(Math.sin(time + i)) * canvas.height;
        ctx.fillRect(i * width, (canvas.height - h)/2, width - 2, h);
    }
    
    if (isLive) requestAnimationFrame(animateLive);
  };

  const toggleLiveMode = async () => {
    if (isLive) {
      disconnectLiveSession();
      setIsLive(false);
    } else {
      setIsLive(true);
      try {
        await connectLiveSession(
            (text) => {}, // transcription handled if needed
            () => { animateLive(); }, // onAudioPlay triggers visualizer
            () => setIsLive(false)
        );
        animateLive();
      } catch (e) {
        console.error("Live failed", e);
        setIsLive(false);
        addMessage('model', "Sorry, I couldn't connect to the audio server. Please check your microphone permissions.");
      }
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const text = inputValue;
    setInputValue('');
    addMessage('user', text);
    setIsProcessing(true);

    const history = messages.map(m => ({ role: m.role, parts: [{ text: m.content }] }));
    const response = await sendMessageToGemini(history, text);
    addMessage('model', response);
    setIsProcessing(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      addMessage('user', `Uploaded ${file.name}`);
      addMessage('model', `Scanning ${file.name}...`);
      setIsProcessing(true);

      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        try {
          // Analyze document with Gemini
          const data = await analyzeTaxDocument(base64, file.type);
          
          let responseText = `<b>Document Analyzed:</b> ${data.type || 'Unknown Type'}<br/>`;
          
          // Store document in state
          const docType = data.type && ['W-2', '1099', 'Receipt'].includes(data.type) ? data.type : 'Other';
          
          onAddDocument({
              id: Date.now().toString(),
              name: file.name,
              type: docType,
              date: new Date().toISOString().split('T')[0],
              status: 'Verified',
              url: URL.createObjectURL(file)
          });

          if (data.wages) {
             responseText += `Wages found: $${data.wages}<br/>`;
             onUpdateFinancials({ income: (financials.income || 0) + data.wages });
             onAddTransaction({
                id: Date.now().toString(),
                date: new Date().toISOString().split('T')[0],
                desc: `${data.employer || 'W-2'} Wages`,
                source: 'OCR',
                cat: 'Income',
                amount: data.wages
             });
          }
          if (data.withheld) {
             responseText += `Tax Withheld: $${data.withheld}<br/>`;
             onUpdateFinancials({ withheld: (financials.withheld || 0) + data.withheld });
          }
          
          addMessage('model', responseText + " I've updated your financial module and saved a copy to your Document Vault.");
        } catch (err) {
            console.error(err);
          addMessage('model', "I had trouble reading that document. Please try a clearer image.");
        }
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full relative bg-slate-50/50">
        <div className="flex-1 overflow-y-auto pt-8 pb-36 px-4 md:px-20 scroll-smooth" ref={scrollRef}>
            {messages.length === 0 ? (
                <div className="max-w-3xl mx-auto mt-10 text-center animate-fade-in">
                    <div className="w-20 h-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto mb-6">
                        <img src="https://placehold.co/100x100/ea580c/ffffff?text=AI" className="w-12 h-12 rounded-full" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Hello, I'm Chedr AI.</h1>
                    <p className="text-slate-500 mb-8">I'm your autonomous accountant powered by Gemini 3 Pro.</p>
                </div>
            ) : (
                messages.map(msg => (
                    <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-6 animate-slide-up`}>
                        <div className={`${msg.role === 'user' ? 'bg-slate-900 text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-slate-800 rounded-tl-sm'} rounded-2xl p-4 max-w-[85%] shadow-sm text-sm`}
                             dangerouslySetInnerHTML={{ __html: msg.content }} />
                    </div>
                ))
            )}
            {isProcessing && (
                <div className="flex w-full justify-start mb-6 animate-pulse">
                     <div className="bg-white border border-gray-200 text-slate-400 rounded-2xl rounded-tl-sm p-4 text-xs italic">
                        Processing with Gemini...
                     </div>
                </div>
            )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-200 p-4 md:p-6 pb-8 z-40">
            <div className="max-w-4xl mx-auto relative">
                {isLive && (
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 animate-fade-in">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="font-bold text-sm">Gemini Live Active</span>
                        <canvas ref={liveCanvasRef} width="60" height="20" className="opacity-80"></canvas>
                        <button onClick={toggleLiveMode} className="p-1 hover:bg-white/20 rounded-full"><span className="material-symbols-outlined text-sm">close</span></button>
                    </div>
                )}
                
                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-2 flex items-end gap-2 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all">
                    <button className="p-3 text-gray-400 hover:text-brand-600 rounded-full" onClick={() => fileInputRef.current?.click()}>
                        <span className="material-symbols-outlined">add_circle</span>
                    </button>
                    <input className="hidden" ref={fileInputRef} onChange={handleFileUpload} type="file" accept="image/*,.pdf" />
                    
                    <textarea 
                        className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 placeholder-slate-400 py-3 max-h-32 resize-none font-medium outline-none" 
                        placeholder={isLive ? "Listening..." : "Ask Chedr AI anything..."}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
                        disabled={isLive}
                    />
                    
                    {inputValue.trim() ? (
                        <button className="p-3 bg-brand-600 text-white rounded-full hover:bg-brand-700 shadow-lg transition-transform active:scale-95 flex items-center justify-center" onClick={handleSend}>
                            <span className="material-symbols-outlined">arrow_upward</span>
                        </button>
                    ) : (
                        <button 
                            className={`p-3 rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center ${isLive ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-brand-100 hover:text-brand-600'}`} 
                            onClick={toggleLiveMode}
                        >
                            <span className="material-symbols-outlined">{isLive ? 'mic_off' : 'mic'}</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default ChatInterface;