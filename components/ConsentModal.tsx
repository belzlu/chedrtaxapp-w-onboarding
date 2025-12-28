import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onConsent: (tax: boolean, finance: boolean) => void;
}

const ConsentModal: React.FC<Props> = ({ isOpen, onConsent }) => {
  const [taxConsent, setTaxConsent] = useState(false);
  const [financeConsent, setFinanceConsent] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center animate-fade-in p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
        
        <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">C</div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Data Integration Consent</h2>
            </div>
            
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
                To provide autonomous financial services, Chedr requires permission to access and analyze your financial data. Please review and authorize the services below.
            </p>

            <div className="space-y-4 mb-8">
                {/* Tax Consent */}
                <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${taxConsent ? 'bg-brand-50 border-brand-200 dark:bg-brand-900/20 dark:border-brand-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>
                    <input 
                        type="checkbox" 
                        checked={taxConsent} 
                        onChange={(e) => setTaxConsent(e.target.checked)}
                        className="mt-1 w-5 h-5 accent-brand-600 rounded focus:ring-brand-500" 
                    />
                    <div>
                        <div className="font-bold text-slate-900 dark:text-white mb-1">Tax Preparation (Required)</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Allows Chedr to access bank transactions and documents specifically for tax categorization and filing purposes.</p>
                    </div>
                </label>

                {/* Finance Consent */}
                <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${financeConsent ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>
                    <input 
                        type="checkbox" 
                        checked={financeConsent} 
                        onChange={(e) => setFinanceConsent(e.target.checked)}
                        className="mt-1 w-5 h-5 accent-blue-600 rounded focus:ring-blue-500" 
                    />
                    <div>
                        <div className="font-bold text-slate-900 dark:text-white mb-1">Personal Finance & Wealth (Optional)</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Enable "Chedr Finance" to track net worth, optimize cash flow, and identify savings opportunities year-round.</p>
                    </div>
                </label>
            </div>

            <button 
                onClick={() => onConsent(taxConsent, financeConsent)}
                disabled={!taxConsent}
                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity shadow-xl"
            >
                Confirm & Continue
            </button>
            
            <p className="text-center mt-4 text-[10px] text-slate-400">
                By continuing, you agree to our Terms of Service and Privacy Policy. Data is encrypted via AES-256.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ConsentModal;