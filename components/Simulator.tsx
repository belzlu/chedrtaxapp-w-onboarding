
import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';
import { Financials, StrategySimulation } from '../types';

interface Props {
  financials: Financials;
  isOpen: boolean;
  onClose: () => void;
  onApply: (sim: StrategySimulation) => void;
}

const Simulator: React.FC<Props> = ({ financials, isOpen, onClose, onApply }) => {
  const [sim, setSim] = useState<StrategySimulation>({
    iraContribution: 0,
    hsaContribution: 0,
    charitableDonation: 0,
    businessExpenses: 0,
    homeOffice: 0,
  });

  const [graphData, setGraphData] = useState<any[]>([]);
  const [currentTax, setCurrentTax] = useState(0);
  const [newTax, setNewTax] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    // Simplified Tax Logic
    const baseDeduction = financials.deductions;
    // Fix: Explicitly cast values to number[] for reduce
    const extraDeduction = (Object.values(sim) as number[]).reduce((a, b) => a + b, 0);
    const totalDeduction = baseDeduction + extraDeduction;
    
    const grossIncome = financials.income;
    const taxableIncomeCurrent = Math.max(0, grossIncome - baseDeduction);
    const taxableIncomeNew = Math.max(0, grossIncome - totalDeduction);

    const calcTax = (income: number) => income * 0.22; // Flat 22% simplification for demo

    setCurrentTax(calcTax(taxableIncomeCurrent));
    setNewTax(calcTax(taxableIncomeNew));

    // Generate Graph Data (Tax Brackets visualization mock)
    const data = [];
    for (let i = 0; i <= 6; i++) {
        const amt = extraDeduction * (i/3); // spread around current point
        const tIncome = Math.max(0, grossIncome - (baseDeduction + amt));
        data.push({
            name: `Scenario ${i}`,
            deduction: amt,
            tax: calcTax(tIncome),
            kept: grossIncome - calcTax(tIncome)
        });
    }
    setGraphData(data);

  }, [financials, sim, isOpen]);

  if (!isOpen) return null;

  const savings = currentTax - newTax;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl flex overflow-hidden">
            
            {/* Left Control Panel */}
            <div className="w-1/3 bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="material-symbols-rounded text-brand-500">tune</span> Strategy
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Adjust levers to optimize liability.</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    
                    {/* Retirement */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Retirement</h3>
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Traditional IRA</label>
                                <span className="text-sm font-mono font-bold text-brand-600">${sim.iraContribution.toLocaleString()}</span>
                            </div>
                            <input 
                                type="range" min="0" max="7000" step="100" 
                                value={sim.iraContribution}
                                onChange={(e) => setSim({...sim, iraContribution: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                            />
                        </div>
                    </div>

                    {/* Health */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Health</h3>
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">HSA Contribution</label>
                                <span className="text-sm font-mono font-bold text-brand-600">${sim.hsaContribution.toLocaleString()}</span>
                            </div>
                            <input 
                                type="range" min="0" max="4150" step="50" 
                                value={sim.hsaContribution}
                                onChange={(e) => setSim({...sim, hsaContribution: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                            />
                        </div>
                    </div>

                    {/* Business */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business / Itemized</h3>
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Business Expenses</label>
                                <span className="text-sm font-mono font-bold text-brand-600">${sim.businessExpenses.toLocaleString()}</span>
                            </div>
                            <input 
                                type="range" min="0" max="15000" step="100" 
                                value={sim.businessExpenses}
                                onChange={(e) => setSim({...sim, businessExpenses: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                            />
                        </div>
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Home Office</label>
                                <span className="text-sm font-mono font-bold text-brand-600">${sim.homeOffice.toLocaleString()}</span>
                            </div>
                            <input 
                                type="range" min="0" max="5000" step="50" 
                                value={sim.homeOffice}
                                onChange={(e) => setSim({...sim, homeOffice: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                            />
                        </div>
                    </div>

                </div>
            </div>

            {/* Right Visualization Panel */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 relative">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 z-10 transition-colors">
                    <span className="material-symbols-rounded">close</span>
                </button>

                <div className="p-8 pb-0">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Impact Projection</h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">New Tax Liability</div>
                            <div className="text-3xl font-mono font-bold text-slate-900 dark:text-white">${newTax.toLocaleString()}</div>
                            <div className="text-xs text-green-500 font-bold mt-1">-{((1 - newTax/currentTax)*100).toFixed(1)}% reduction</div>
                        </div>
                        <div className="p-4 bg-brand-50 dark:bg-brand-900/10 rounded-xl border border-brand-100 dark:border-brand-900/30">
                            <div className="text-xs text-brand-600 dark:text-brand-400 font-bold uppercase mb-1">Total Savings</div>
                            <div className="text-3xl font-mono font-bold text-brand-600 dark:text-brand-400">+${savings.toLocaleString()}</div>
                            <div className="text-xs text-brand-600/70 dark:text-brand-400/70 mt-1">Added to refund</div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 px-8 min-h-[300px]">
                    <div className="h-full w-full bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 p-4 relative">
                        <p className="absolute top-4 left-4 text-xs font-bold text-slate-400 uppercase z-10">Effective Tax Curve</p>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={graphData}>
                                <defs>
                                    <linearGradient id="colorTax" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis hide />
                                <YAxis hide domain={['auto', 'auto']} />
                                <Tooltip 
                                    contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}}
                                    itemStyle={{color: '#fff'}}
                                />
                                <Area type="monotone" dataKey="tax" stroke="#f97316" fillOpacity={1} fill="url(#colorTax)" strokeWidth={3} />
                                <ReferenceLine x={`Scenario 0`} stroke="#94a3b8" strokeDasharray="3 3" label="Current" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-3 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                    <button onClick={() => onApply(sim)} className="px-8 py-3 bg-brand-600 text-white font-bold rounded-xl shadow-lg hover:bg-brand-700 transition-all flex items-center gap-2">
                        <span className="material-symbols-rounded">auto_fix_high</span> Apply Optimization
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Simulator;
