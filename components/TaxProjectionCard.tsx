
import React from 'react';
import { Financials } from '../types';

interface Props {
  financials: Financials;
  potentialAdjustment: number;
  onClick: () => void;
  isCollapsed: boolean;
}

const TaxProjectionCard: React.FC<Props> = ({ financials, potentialAdjustment, onClick, isCollapsed }) => {
  // Simple calculation logic for demo visualization
  const currentRefund = financials.refund;
  const potentialRefund = currentRefund + potentialAdjustment;
  
  // Refund Shock Prevention:
  // If confidence is low (data not fully loaded), don't show the specific number.
  const isEstimating = (financials.confidence || 0) < 0.6;
  
  // Calculate percentage for progress bar (clamped 0-100)
  const maxVal = Math.max(potentialRefund, 5000); // Arbitrary max for bar scale
  const currentPct = Math.min(100, Math.max(0, (currentRefund / maxVal) * 100));
  const potentialPct = Math.min(100, Math.max(0, (potentialRefund / maxVal) * 100));

  if (isCollapsed) {
    return (
        <div 
            onClick={onClick}
            className="mx-auto w-10 h-10 bg-slate-900 dark:bg-slate-800 rounded-xl flex items-center justify-center text-green-400 cursor-pointer hover:bg-slate-800 transition-colors shadow-lg shadow-green-900/20"
            title="View Projection"
        >
            <span className="material-symbols-rounded text-xl">trending_up</span>
        </div>
    );
  }

  return (
    <div 
        onClick={onClick}
        className="relative overflow-hidden bg-slate-900 dark:bg-slate-800 rounded-2xl p-5 cursor-pointer group transition-all hover:shadow-xl hover:shadow-brand-900/10 border border-slate-800 dark:border-slate-700"
    >
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand-600/20 to-purple-600/20 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:opacity-100 opacity-70 transition-opacity"></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-3">
            <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">Est. Refund</span>
                {isEstimating ? (
                   <span className="text-3xl font-bold tracking-tight text-white/50 animate-pulse">
                       Estimating...
                   </span>
                ) : (
                    <span className={`text-3xl font-bold tracking-tight ${currentRefund >= 0 ? 'text-white' : 'text-red-400'}`}>
                        {currentRefund >= 0 ? '+' : ''}${currentRefund.toLocaleString()}
                    </span>
                )}
            </div>
            <div className="p-2 bg-white/5 rounded-lg text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-all">
                <span className="material-symbols-rounded text-lg">tune</span>
            </div>
        </div>

        {/* Visual Bar */}
        <div className="h-12 flex flex-col justify-end space-y-1">
            <div className="flex justify-between text-[10px] font-medium text-slate-400">
                <span>{isEstimating ? 'Syncing...' : 'Current'}</span>
                {potentialAdjustment > 0 && !isEstimating && <span className="text-green-400">+${potentialAdjustment.toLocaleString()} Potential</span>}
            </div>
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden relative">
                {/* Potential Bar (Ghost) */}
                {!isEstimating && (
                    <div 
                        className="absolute top-0 left-0 h-full bg-green-500/30 transition-all duration-1000 ease-out"
                        style={{ width: `${potentialPct}%` }}
                    ></div>
                )}
                {/* Current Bar */}
                <div 
                    className={`absolute top-0 left-0 h-full bg-gradient-to-r from-brand-500 to-orange-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)] ${isEstimating ? 'w-1/3 animate-shimmer' : ''}`}
                    style={{ width: isEstimating ? '30%' : `${currentPct}%` }}
                ></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TaxProjectionCard;
