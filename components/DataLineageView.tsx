import React, { useState } from 'react';
import { FieldSource, Financials } from '../types';

interface Props {
  financials: Financials;
  sources: FieldSource[];
  onRevert: (fieldId: string) => void;
  onClose: () => void;
}

const DataLineageView: React.FC<Props> = ({ financials, sources, onRevert, onClose }) => {
  const [selectedLine, setSelectedLine] = useState<string | null>(null);

  // Mock Form 1040 Structure
  const formLines = [
    { id: 'wages', line: '1a', label: 'Total amount from Form(s) W-2, box 1', value: financials.income },
    { id: 'business_income', line: '8', label: 'Other income from Schedule 1 (Gig/1099)', value: 0 }, // Mock split
    { id: 'deductions', line: '12', label: 'Standard Deduction or Itemized Deductions', value: financials.deductions },
    { id: 'qualified_business_income', line: '13', label: 'Qualified business income deduction', value: 0 },
    { id: 'taxable_income', line: '15', label: 'Taxable income', value: Math.max(0, financials.income - financials.deductions), isCalculated: true },
    { id: 'tax', line: '16', label: 'Tax (see instructions)', value: Math.max(0, financials.income - financials.deductions) * 0.22, isCalculated: true },
    { id: 'withheld', line: '25d', label: 'Federal income tax withheld', value: financials.withheld },
  ];

  const getSourceForLine = (id: string) => sources.find(s => s.fieldId === id);

  return (
    <div className="flex-1 bg-slate-100 dark:bg-slate-900 p-8 overflow-y-auto animate-fade-in relative">
      <div className="max-w-6xl mx-auto flex gap-8 h-full">
        
        {/* Form View (Left) */}
        <div className="flex-1 bg-white dark:bg-slate-800 shadow-xl rounded-none md:rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 flex flex-col min-h-[600px]">
          <div className="bg-slate-50 dark:bg-slate-700 p-4 border-b border-slate-200 dark:border-slate-600 flex justify-between items-center">
            <h2 className="font-serif font-bold text-xl text-slate-800 dark:text-white flex items-center gap-2">
              <span className="material-symbols-rounded text-3xl">description</span> 
              Form 1040 <span className="text-xs font-sans font-normal text-slate-500 bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded ml-2">DRAFT</span>
            </h2>
            <div className="text-xs text-slate-500">OMB No. 1545-0074</div>
          </div>
          
          <div className="p-8 space-y-1 font-mono text-sm overflow-y-auto custom-scrollbar">
             {formLines.map((line) => {
               const source = getSourceForLine(line.id);
               const isSelected = selectedLine === line.id;
               
               return (
                 <div 
                    key={line.id}
                    onClick={() => !line.isCalculated && setSelectedLine(line.id)}
                    className={`flex items-center p-2 rounded cursor-pointer transition-colors border ${isSelected ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-700' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                 >
                    <div className="w-12 font-bold text-slate-400">{line.line}</div>
                    <div className="flex-1 text-slate-700 dark:text-slate-300">{line.label}</div>
                    <div className={`w-32 text-right font-bold ${source ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>
                        {line.value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </div>
                    {!line.isCalculated && (
                        <div className="w-8 flex justify-center">
                            {source && <span className="material-symbols-rounded text-xs text-blue-500">link</span>}
                        </div>
                    )}
                 </div>
               );
             })}
          </div>
        </div>

        {/* Inspector Panel (Right) */}
        <div className="w-80 shrink-0 flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-900 dark:text-white">Data Inspector</h3>
                <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                    <span className="material-symbols-rounded">close</span>
                </button>
            </div>

            {selectedLine ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 animate-slide-up">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Selected Field</div>
                    <div className="font-medium text-slate-900 dark:text-white mb-6 text-lg">
                        {formLines.find(l => l.id === selectedLine)?.label}
                    </div>

                    {getSourceForLine(selectedLine) ? (
                        <>
                            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-600 space-y-6">
                                {/* Destination */}
                                <div>
                                    <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-400"></div>
                                    <div className="text-xs text-slate-500 mb-1">Form 1040 Line Item</div>
                                    <div className="font-mono font-bold text-xl text-slate-900 dark:text-white">
                                        {formLines.find(l => l.id === selectedLine)?.value.toLocaleString('en-US', {style:'currency', currency:'USD'})}
                                    </div>
                                </div>

                                {/* Link */}
                                <div className="text-blue-500 flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                                    <span className="material-symbols-rounded text-sm">arrow_upward</span>
                                    Mapped From
                                </div>

                                {/* Source */}
                                <div className="relative">
                                    <div className="absolute -left-[29px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                                    <div className="text-xs text-slate-500 mb-1">Source: {getSourceForLine(selectedLine)?.sourceType}</div>
                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="material-symbols-rounded text-sm text-blue-600">
                                                {getSourceForLine(selectedLine)?.sourceType === 'Document' ? 'description' : 'account_balance'}
                                            </span>
                                            <span className="font-bold text-blue-900 dark:text-blue-200 text-sm">
                                                {getSourceForLine(selectedLine)?.label}
                                            </span>
                                        </div>
                                        <div className="text-xs text-blue-700 dark:text-blue-300 opacity-70">
                                            Imported {new Date().toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                                <button 
                                    onClick={() => onRevert(selectedLine)}
                                    className="w-full py-3 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-sm font-bold hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-rounded text-lg">undo</span>
                                    Revert Data
                                </button>
                                <p className="text-center text-[10px] text-slate-400 mt-2">
                                    Removes this value from the return calculation.
                                </p>
                            </div>
                        </>
                    ) : (
                         <div className="text-center py-10 text-slate-400">
                            <span className="material-symbols-rounded text-3xl mb-2">link_off</span>
                            <p className="text-sm">No source data mapped.</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-20 text-slate-400">
                    <span className="material-symbols-rounded text-4xl mb-4 opacity-50">touch_app</span>
                    <p>Select a line item to trace its lineage.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DataLineageView;