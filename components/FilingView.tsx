
import React, { useState } from 'react';
import { Financials, UserProfile, TaxDocument, Transaction, AppMode } from '../types';

interface Props {
  financials: Financials;
  userProfile: UserProfile;
  documents: TaxDocument[];
  transactions: Transaction[];
  onAskAI: (query: string) => void;
  onSwitchMode: (mode: AppMode) => void;
}

type FilingStep = 'PROFILE' | 'INCOME' | 'DEDUCTIONS' | 'REVIEW';

const FilingView: React.FC<Props> = ({ financials, userProfile, documents, transactions, onAskAI, onSwitchMode }) => {
  const [currentStep, setCurrentStep] = useState<FilingStep>('INCOME');
  const [expandedSection, setExpandedSection] = useState<string | null>('w2');

  const steps: { id: FilingStep; label: string; icon: string }[] = [
    { id: 'PROFILE', label: 'Personal Info', icon: 'person' },
    { id: 'INCOME', label: 'Income', icon: 'attach_money' },
    { id: 'DEDUCTIONS', label: 'Deductions', icon: 'remove_circle' },
    { id: 'REVIEW', label: 'Final Review', icon: 'verified' },
  ];

  const handleStepClick = (step: FilingStep) => {
      setCurrentStep(step);
      onAskAI(`Switching to ${step.toLowerCase()} view. Is there anything I should look out for?`);
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto custom-scrollbar animate-fade-in flex flex-col h-full">
      
      {/* Top Workflow Stepper */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-4 shrink-0">
        <div className="max-w-4xl mx-auto">
             <div className="flex items-center justify-between relative">
                {/* Connecting Line */}
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 dark:bg-slate-800 -z-10"></div>
                
                {steps.map((step, index) => {
                    const isActive = step.id === currentStep;
                    const isCompleted = steps.findIndex(s => s.id === currentStep) > index;
                    
                    return (
                        <button 
                            key={step.id}
                            onClick={() => setCurrentStep(step.id)}
                            className={`flex flex-col items-center gap-2 group transition-all`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                                isActive 
                                    ? 'bg-brand-600 border-brand-100 dark:border-brand-900 text-white shadow-lg shadow-brand-500/30 scale-110' 
                                    : isCompleted 
                                        ? 'bg-green-500 border-green-100 dark:border-green-900 text-white' 
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                            }`}>
                                <span className="material-symbols-rounded text-sm">
                                    {isCompleted ? 'check' : step.icon}
                                </span>
                            </div>
                            <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`}>
                                {step.label}
                            </span>
                        </button>
                    );
                })}
             </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Header for Current Step */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                        {currentStep === 'PROFILE' && "Let's check your details."}
                        {currentStep === 'INCOME' && "Report your income."}
                        {currentStep === 'DEDUCTIONS' && "Maximize your write-offs."}
                        {currentStep === 'REVIEW' && "Ready to file?"}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {currentStep === 'INCOME' && "We've auto-imported data from Plaid and your uploaded W-2s."}
                        {currentStep === 'REVIEW' && "Chedr AI has run 400+ error checks on your return."}
                    </p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => onAskAI(`Analyze my ${currentStep.toLowerCase()} for missing items.`)}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 rounded-lg text-sm font-bold border border-brand-100 dark:border-brand-800 hover:bg-brand-100 transition-colors"
                    >
                        <span className="material-symbols-rounded text-lg">smart_toy</span>
                        AI Analysis
                    </button>
                </div>
            </div>

            {/* --- INCOME VIEW --- */}
            {currentStep === 'INCOME' && (
                <div className="space-y-6 animate-slide-up">
                    
                    {/* Wages Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div 
                            className="p-6 flex items-center justify-between cursor-pointer bg-slate-50/50 dark:bg-slate-800/50"
                            onClick={() => setExpandedSection(expandedSection === 'w2' ? null : 'w2')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                                    <span className="material-symbols-rounded">badge</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white">Wages & Salaries (W-2)</h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                        <span className="flex items-center gap-1 text-green-600 dark:text-green-400 font-medium">
                                            <span className="material-symbols-rounded text-[14px]">check_circle</span> 
                                            Auto-Filled
                                        </span>
                                        <span>•</span>
                                        <span>${financials.income.toLocaleString()} total</span>
                                    </div>
                                </div>
                            </div>
                            <span className={`material-symbols-rounded text-slate-400 transition-transform ${expandedSection === 'w2' ? 'rotate-180' : ''}`}>expand_more</span>
                        </div>
                        
                        {expandedSection === 'w2' && (
                            <div className="p-6 border-t border-slate-200 dark:border-slate-800 animate-fade-in">
                                {documents.filter(d => d.type === 'W-2').length > 0 ? (
                                    <div className="space-y-4">
                                        {documents.filter(d => d.type === 'W-2').map(doc => (
                                            <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded text-slate-500">
                                                        <span className="material-symbols-rounded">description</span>
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-sm text-slate-900 dark:text-white">{doc.name}</div>
                                                        <div className="text-xs text-slate-500">Imported via Vision AI</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">${financials.income.toLocaleString()}</span>
                                                    <button onClick={() => onSwitchMode(AppMode.LINEAGE)} className="text-blue-500 hover:text-blue-600 text-xs font-bold flex items-center gap-1">
                                                        Review <span className="material-symbols-rounded text-sm">arrow_forward</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-slate-500 text-sm mb-4">No W-2s connected yet.</p>
                                        <button onClick={() => onSwitchMode(AppMode.DOCUMENTS)} className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-sm font-bold">
                                            Upload W-2
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Self-Employment Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div 
                            className="p-6 flex items-center justify-between cursor-pointer bg-slate-50/50 dark:bg-slate-800/50"
                            onClick={() => setExpandedSection(expandedSection === '1099' ? null : '1099')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
                                    <span className="material-symbols-rounded">storefront</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white">Self-Employment (1099-NEC)</h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                        <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-medium">
                                            <span className="material-symbols-rounded text-[14px]">auto_awesome</span> 
                                            AI Detected
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <span className={`material-symbols-rounded text-slate-400 transition-transform ${expandedSection === '1099' ? 'rotate-180' : ''}`}>expand_more</span>
                        </div>
                        
                        {expandedSection === '1099' && (
                            <div className="p-6 border-t border-slate-200 dark:border-slate-800 animate-fade-in">
                                {transactions.filter(t => t.desc.includes('Uber') || t.cat === 'Income').length > 0 ? (
                                    <div className="space-y-3">
                                        <div className="p-3 bg-brand-50 dark:bg-brand-900/10 rounded-lg border border-brand-100 dark:border-brand-900/30 flex items-start gap-3">
                                            <span className="material-symbols-rounded text-brand-600 mt-0.5">lightbulb</span>
                                            <div className="text-sm text-brand-800 dark:text-brand-200">
                                                <span className="font-bold">AI Insight:</span> We detected deposits from <b>Uber</b>. We've automatically created a Schedule C draft for you.
                                            </div>
                                        </div>
                                        {transactions.filter(t => t.desc.includes('Uber')).map(tx => (
                                            <div key={tx.id} className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
                                                <div>
                                                    <div className="font-bold text-sm text-slate-900 dark:text-white">{tx.desc}</div>
                                                    <div className="text-xs text-slate-400">{tx.date}</div>
                                                </div>
                                                <div className="font-mono font-bold text-slate-900 dark:text-white">${tx.amount.toLocaleString()}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-4 text-slate-400 text-sm">No self-employment income detected.</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* --- REVIEW VIEW --- */}
            {currentStep === 'REVIEW' && (
                <div className="space-y-8 animate-slide-up">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Summary Card */}
                        <div className="bg-slate-900 text-white rounded-3xl p-8 relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-40 h-40 bg-brand-500/20 blur-[50px] rounded-full -mr-10 -mt-10"></div>
                             <div className="relative z-10">
                                 <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Estimated Refund</h3>
                                 <div className="text-5xl font-black tracking-tight mb-6">
                                     ${financials.refund.toLocaleString()}
                                 </div>
                                 <div className="space-y-2 text-sm">
                                     <div className="flex justify-between">
                                         <span className="text-slate-400">Total Income</span>
                                         <span className="font-bold">${financials.income.toLocaleString()}</span>
                                     </div>
                                     <div className="flex justify-between">
                                         <span className="text-slate-400">Total Deductions</span>
                                         <span className="font-bold">${financials.deductions.toLocaleString()}</span>
                                     </div>
                                     <div className="flex justify-between">
                                         <span className="text-slate-400">Taxes Withheld</span>
                                         <span className="font-bold">${financials.withheld.toLocaleString()}</span>
                                     </div>
                                 </div>
                             </div>
                        </div>

                        {/* Error Check */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800">
                             <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                 <span className="material-symbols-rounded text-green-500">verified_user</span>
                                 Audit Risk Analysis
                             </h3>
                             
                             <div className="space-y-4">
                                 <div className="flex items-start gap-3">
                                     <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center shrink-0 mt-0.5">
                                         <span className="material-symbols-rounded text-xs">check</span>
                                     </div>
                                     <div>
                                         <div className="text-sm font-bold text-slate-900 dark:text-white">Income consistency check</div>
                                         <div className="text-xs text-slate-500">W-2 matches bank deposits.</div>
                                     </div>
                                 </div>
                                 <div className="flex items-start gap-3">
                                     <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center shrink-0 mt-0.5">
                                         <span className="material-symbols-rounded text-xs">check</span>
                                     </div>
                                     <div>
                                         <div className="text-sm font-bold text-slate-900 dark:text-white">Standard Deduction Optimized</div>
                                         <div className="text-xs text-slate-500">Standard deduction is $2,100 higher than itemized.</div>
                                     </div>
                                 </div>
                                 <div className="flex items-start gap-3">
                                     <div className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
                                         <span className="material-symbols-rounded text-xs">priority_high</span>
                                     </div>
                                     <div>
                                         <div className="text-sm font-bold text-slate-900 dark:text-white">Review: Charitable Contributions</div>
                                         <div className="text-xs text-slate-500">You have unmarked transactions that might be donations.</div>
                                         <button 
                                            onClick={() => onAskAI("Help me find charitable donations in my transactions.")}
                                            className="text-xs font-bold text-brand-600 mt-1 hover:underline"
                                         >
                                             Review with AI
                                         </button>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    </div>

                    <div className="pt-8 flex justify-end">
                        <button className="px-8 py-4 bg-gradient-to-r from-brand-600 to-orange-600 text-white font-bold rounded-xl shadow-xl hover:scale-105 transition-transform flex items-center gap-2">
                            File Return Now
                            <span className="material-symbols-rounded">send</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Placeholder for other steps */}
            {(currentStep === 'PROFILE' || currentStep === 'DEDUCTIONS') && (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-fade-in">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-rounded text-4xl text-slate-400">{steps.find(s => s.id === currentStep)?.icon}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{steps.find(s => s.id === currentStep)?.label} Section</h3>
                    <p className="text-slate-500 max-w-md mx-auto mb-6">This module is under construction. Please use the AI Chat to manage this data.</p>
                    <button onClick={() => onAskAI(`I need to update my ${currentStep.toLowerCase()}.`)} className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-bold text-sm">
                        Edit via Chat
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default FilingView;
