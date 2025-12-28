import React, { useState, useEffect } from 'react';
import { Financials, StrategySimulation } from '../types';

interface Props {
  financials: Financials;
  isOpen: boolean;
  onClose: () => void;
  onApply: (sim: StrategySimulation) => void;
}

const StrategyModal: React.FC<Props> = ({ financials, isOpen, onClose, onApply }) => {
  const [sim, setSim] = useState<StrategySimulation>({
    iraContribution: 0,
    hsaContribution: 0,
    charitableDonation: 0,
    businessExpenses: 0,
    homeOffice: 0
  });

  const [currentRefund, setCurrentRefund] = useState(0);
  const [optimizedRefund, setOptimizedRefund] = useState(0);

  // Constants
  const TAX_RATE = 0.22; // Simplified effective rate
  const MAX_IRA = 7000;
  const MAX_HSA = 4150;

  useEffect(() => {
    // Calculate refunds
    const taxableIncome = Math.max(0, financials.income - financials.deductions);
    const taxLiability = taxableIncome * TAX_RATE;
    const baseRefund = financials.withheld - taxLiability;
    setCurrentRefund(baseRefund);

    const extraDeductions = sim.iraContribution + sim.hsaContribution + sim.charitableDonation;
    const optimizedTaxable = Math.max(0, financials.income - (financials.deductions + extraDeductions));
    const optimizedTax = optimizedTaxable * TAX_RATE;
    const newRefund = financials.withheld - optimizedTax;
    setOptimizedRefund(newRefund);

  }, [financials, sim]);

  if (!isOpen) return null;

  const formatCurrency = (val: number) => {
    return val.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  };

  const savings = optimizedRefund - currentRefund;

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-t-2xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="h-16 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-100 dark:bg-brand-900/30 text-brand-600 rounded-lg">
                <span className="material-symbols-rounded">tune</span>
            </div>
            <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Tax Strategy Simulator</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Optimize your 2024 returns</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors">
            <span className="material-symbols-rounded">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900">
          
          {/* Comparison Card */}
          <div className="flex flex-col md:flex-row items-center gap-6 mb-10 p-6 bg-gradient-to-br from-slate-50 to-brand-50/50 dark:from-slate-800 dark:to-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="flex-1 text-center relative z-10">
              <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold mb-1">Current Refund</div>
              <div className="text-3xl font-bold text-slate-700 dark:text-slate-300">{formatCurrency(currentRefund)}</div>
            </div>

            <div className="text-brand-500 dark:text-brand-400 flex flex-col items-center relative z-10">
              <span className="material-symbols-rounded text-2xl mb-1">arrow_forward</span>
              <div className="text-xs font-bold uppercase tracking-wider bg-white dark:bg-slate-900 px-2 py-1 rounded shadow-sm border border-brand-100 dark:border-slate-700">
                +{formatCurrency(savings)}
              </div>
            </div>

            <div className="flex-1 text-center relative z-10 bg-white dark:bg-slate-950 p-4 rounded-xl border border-green-100 dark:border-green-900/30 shadow-sm">
              <div className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wider font-bold mb-1">Optimized Refund</div>
              <div className="text-4xl font-black text-green-500 dark:text-green-400">{formatCurrency(optimizedRefund)}</div>
            </div>
          </div>

          <h4 className="font-bold text-lg mb-6 text-slate-900 dark:text-white flex items-center gap-2">
            <span className="material-symbols-rounded text-brand-500">savings</span> 
            Adjust Contributions
          </h4>
          
          <div className="space-y-8">
            {/* IRA Slider */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                            <span className="material-symbols-rounded text-indigo-500">account_balance_wallet</span>
                        </div>
                        <div>
                            <label className="font-bold text-slate-700 dark:text-slate-200 block">Traditional IRA</label>
                            <span className="text-xs text-slate-500 dark:text-slate-400">Pre-tax contribution reduces taxable income</span>
                        </div>
                    </div>
                    <span className="font-mono font-bold text-lg text-brand-600 dark:text-brand-400">{formatCurrency(sim.iraContribution)}</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max={MAX_IRA} 
                    step="100" 
                    value={sim.iraContribution}
                    onChange={(e) => setSim({...sim, iraContribution: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-400 font-medium">
                    <span>$0</span>
                    <span>Max: {formatCurrency(MAX_IRA)}</span>
                </div>
            </div>

            {/* HSA Slider */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                            <span className="material-symbols-rounded text-teal-500">medical_services</span>
                        </div>
                        <div>
                            <label className="font-bold text-slate-700 dark:text-slate-200 block">Health Savings Account (HSA)</label>
                            <span className="text-xs text-slate-500 dark:text-slate-400">Triple tax advantage for healthcare</span>
                        </div>
                    </div>
                    <span className="font-mono font-bold text-lg text-brand-600 dark:text-brand-400">{formatCurrency(sim.hsaContribution)}</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max={MAX_HSA} 
                    step="50" 
                    value={sim.hsaContribution}
                    onChange={(e) => setSim({...sim, hsaContribution: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-400 font-medium">
                    <span>$0</span>
                    <span>Max: {formatCurrency(MAX_HSA)}</span>
                </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 flex justify-end gap-3 shrink-0">
          <button 
            onClick={onClose} 
            className="px-6 py-3 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onApply(sim)}
            className="px-8 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
          >
            <span className="material-symbols-rounded">auto_fix_high</span>
            Apply Strategy
          </button>
        </div>
      </div>
    </div>
  );
};

export default StrategyModal;