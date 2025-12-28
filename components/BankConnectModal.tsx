import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
}

const BankConnectModal: React.FC<Props> = ({ isOpen, onClose, onConnect }) => {
  const [step, setStep] = useState<'SELECT' | 'LOADING' | 'SUCCESS'>('SELECT');

  if (!isOpen) return null;

  const handleBankSelect = () => {
    setStep('LOADING');
    setTimeout(() => {
        setStep('SUCCESS');
        setTimeout(() => {
            onConnect();
            onClose();
            // Reset for next time
            setTimeout(() => setStep('SELECT'), 500);
        }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center animate-fade-in">
        <div className="bg-white w-[400px] rounded-2xl shadow-2xl overflow-hidden relative">
            
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <img src="https://upload.wikimedia.org/wikipedia/commons/c/cb/Plaid_logo.svg" className="h-6 opacity-80" alt="Plaid" />
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-rounded">close</span></button>
            </div>

            {/* Content */}
            <div className="p-8 min-h-[320px] flex flex-col">
                
                {step === 'SELECT' && (
                    <>
                        <h2 className="text-xl font-bold text-slate-900 mb-2 text-center">Select your bank</h2>
                        <p className="text-sm text-slate-500 mb-6 text-center">Securely connect your account to import transactions.</p>
                        
                        <div className="space-y-3">
                            <button onClick={handleBankSelect} className="w-full p-4 border border-slate-200 rounded-xl flex items-center gap-4 hover:bg-slate-50 transition-colors group">
                                <div className="w-10 h-10 bg-[#005eb8] rounded-full flex items-center justify-center text-white font-bold text-xs">Chase</div>
                                <span className="font-bold text-slate-700 group-hover:text-slate-900">Chase</span>
                                <span className="material-symbols-rounded ml-auto text-slate-300">chevron_right</span>
                            </button>
                            <button onClick={handleBankSelect} className="w-full p-4 border border-slate-200 rounded-xl flex items-center gap-4 hover:bg-slate-50 transition-colors group">
                                <div className="w-10 h-10 bg-[#da1a32] rounded-full flex items-center justify-center text-white font-bold text-xs">BoA</div>
                                <span className="font-bold text-slate-700 group-hover:text-slate-900">Bank of America</span>
                                <span className="material-symbols-rounded ml-auto text-slate-300">chevron_right</span>
                            </button>
                            <button onClick={handleBankSelect} className="w-full p-4 border border-slate-200 rounded-xl flex items-center gap-4 hover:bg-slate-50 transition-colors group">
                                <div className="w-10 h-10 bg-[#ffcd41] rounded-full flex items-center justify-center text-black font-bold text-xs">WF</div>
                                <span className="font-bold text-slate-700 group-hover:text-slate-900">Wells Fargo</span>
                                <span className="material-symbols-rounded ml-auto text-slate-300">chevron_right</span>
                            </button>
                        </div>
                    </>
                )}

                {step === 'LOADING' && (
                    <div className="flex-1 flex flex-col items-center justify-center">
                        <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-6"></div>
                        <h3 className="font-bold text-slate-900">Authenticating...</h3>
                        <p className="text-xs text-slate-500 mt-2">Establishing secure connection</p>
                    </div>
                )}

                {step === 'SUCCESS' && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                            <span className="material-symbols-rounded text-3xl">check</span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-xl">Success!</h3>
                        <p className="text-sm text-slate-500 mt-2">Your account has been linked successfully.</p>
                    </div>
                )}
            </div>
            
            {/* Footer */}
            <div className="p-3 bg-slate-50 text-center border-t border-gray-100">
                <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <span className="material-symbols-rounded text-[12px]">lock</span> 256-bit Encryption • Read Only Access
                </p>
            </div>
        </div>
    </div>
  );
};

export default BankConnectModal;