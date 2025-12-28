
import React, { useMemo } from 'react';
import { Financials, Transaction, AppMode, UserProfile } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

interface Props {
  financials: Financials;
  prevYearFinancials: Financials;
  transactions: Transaction[];
  docCount: number;
  isBankConnected: boolean;
  onConnectBank: () => void;
  onSwitchView: (mode: AppMode) => void;
  userProfile: UserProfile;
}

const Dashboard: React.FC<Props> = ({ 
    financials, 
    transactions, 
    isBankConnected, 
    onConnectBank, 
    onSwitchView 
}) => {
  // --- Logic & Calculations ---
  
  // Tax Calculations
  const taxableIncome = Math.max(0, financials.income - financials.deductions);
  const estimatedLiability = taxableIncome * 0.22; // Flat 22% est
  const taxPaidPct = estimatedLiability > 0 ? Math.min(100, (financials.withheld / estimatedLiability) * 100) : 0;
  const isOwed = estimatedLiability > financials.withheld;
  const gap = Math.abs(estimatedLiability - financials.withheld);
  
  // Confidence Check (Refund Shock Prevention)
  const isLowConfidence = (financials.confidence || 0) < 0.6;

  // Cash Flow / Net Worth Mock Data
  const monthlyData = [
    { month: 'Jan', income: 8500, spend: 4200 },
    { month: 'Feb', income: 9200, spend: 4800 },
    { month: 'Mar', income: 8100, spend: 3900 },
    { month: 'Apr', income: 10500, spend: 5100 },
    { month: 'May', income: 9800, spend: 4600 },
    { month: 'Jun', income: 11200, spend: 6200 }, // Current
  ];

  // Spending Categories Mock
  const categories = [
    { name: 'Housing', amount: 2400, color: '#3b82f6' }, // Blue
    { name: 'Food', amount: 850, color: '#f97316' },    // Orange
    { name: 'Transport', amount: 450, color: '#8b5cf6' }, // Purple
    { name: 'Services', amount: 320, color: '#10b981' },  // Emerald
  ];
  const totalSpend = categories.reduce((acc, c) => acc + c.amount, 0);

  // Tax Ring Data
  const ringData = [
    { name: 'Paid', value: financials.withheld },
    { name: 'Remaining', value: Math.max(0, estimatedLiability - financials.withheld) }
  ];
  const RING_COLORS = ['#10b981', '#f1f5f9']; // Emerald, Slate-100
  if (isOwed) RING_COLORS[1] = '#ef4444'; // Red if owed

  return (
    <div className="flex-1 bg-slate-50 dark:bg-black overflow-y-auto p-6 lg:p-10 custom-scrollbar animate-fade-in font-sans">
        <div className="max-w-[1600px] mx-auto space-y-8">
            
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Financial Health</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">October 24, 2025</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => onSwitchView(AppMode.LINEAGE)} className="px-5 py-3 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                        <span className="material-symbols-rounded text-[18px]">account_tree</span>
                        Data Lineage
                    </button>
                    {!isBankConnected && (
                        <button onClick={onConnectBank} className="bg-slate-900 dark:bg-white text-white dark:text-black px-6 py-3 rounded-full font-bold text-sm shadow-lg hover:scale-105 transition-transform">
                            Connect Accounts
                        </button>
                    )}
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* LEFT COLUMN (2/3) */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* 1. Cash Flow Card (The "Hero") */}
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                         <div className="flex justify-between items-start mb-8 relative z-10">
                            <div>
                                <span className="text-slate-500 dark:text-slate-400 font-semibold text-sm uppercase tracking-wide">Net Cash Flow</span>
                                <div className="text-5xl font-bold text-slate-900 dark:text-white tracking-tighter mt-2">
                                    ${(financials.income - (financials.income * 0.4)).toLocaleString()}
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full text-xs font-bold">+12% vs last month</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <span className="w-3 h-3 rounded-full bg-blue-500"></span> <span className="text-xs text-slate-500 font-medium">Income</span>
                                <span className="w-3 h-3 rounded-full bg-purple-500 ml-2"></span> <span className="text-xs text-slate-500 font-medium">Spending</span>
                            </div>
                         </div>

                         {/* Chart */}
                         <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={monthlyData}>
                                    <defs>
                                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <Tooltip 
                                        contentStyle={{backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', color: '#fff'}}
                                        itemStyle={{color: '#fff'}}
                                    />
                                    <Area type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={3} fill="url(#colorIncome)" />
                                    <Area type="monotone" dataKey="spend" stroke="#a855f7" strokeWidth={3} fill="url(#colorSpend)" />
                                </AreaChart>
                            </ResponsiveContainer>
                         </div>
                    </div>

                    {/* 2. Scenario & Analysis Section (NEW) */}
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                         <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-xl text-slate-900 dark:text-white">Scenario & Analysis</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">AI-recommended strategies to optimize your return.</p>
                            </div>
                            <button onClick={() => onSwitchView(AppMode.SIMULATOR)} className="text-brand-600 font-bold text-sm hover:underline flex items-center gap-1">
                                View All <span className="material-symbols-rounded text-base">arrow_forward</span>
                            </button>
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {/* Card 1 */}
                             <div onClick={() => onSwitchView(AppMode.SIMULATOR)} className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex flex-col justify-between group cursor-pointer hover:border-brand-500/30 transition-all">
                                 <div>
                                     <div className="flex justify-between items-start mb-2">
                                         <span className="inline-block px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wide">Retirement</span>
                                         <span className="material-symbols-rounded text-slate-400 group-hover:text-brand-500 transition-colors">auto_graph</span>
                                     </div>
                                     <h4 className="font-bold text-slate-900 dark:text-white mb-1">Max Traditional IRA</h4>
                                     <p className="text-xs text-slate-500 leading-relaxed">Contribute $6,500 to reduce taxable income.</p>
                                 </div>
                                 <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact</span>
                                     <span className="font-mono font-bold text-green-500 text-lg">+ $1,430</span>
                                 </div>
                             </div>

                             {/* Card 2 */}
                             <div onClick={() => onSwitchView(AppMode.SIMULATOR)} className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex flex-col justify-between group cursor-pointer hover:border-brand-500/30 transition-all">
                                 <div>
                                     <div className="flex justify-between items-start mb-2">
                                         <span className="inline-block px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 text-[10px] font-bold uppercase tracking-wide">Health</span>
                                         <span className="material-symbols-rounded text-slate-400 group-hover:text-brand-500 transition-colors">medical_services</span>
                                     </div>
                                     <h4 className="font-bold text-slate-900 dark:text-white mb-1">HSA Contribution</h4>
                                     <p className="text-xs text-slate-500 leading-relaxed">Top up your Health Savings Account.</p>
                                 </div>
                                 <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact</span>
                                     <span className="font-mono font-bold text-green-500 text-lg">+ $450</span>
                                 </div>
                             </div>
                         </div>
                    </div>

                    {/* 3. Split Row (Spending + Tax Ring) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        {/* Spending Breakdown */}
                        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-6">Spending</h3>
                            <div className="space-y-6">
                                {categories.map((cat) => (
                                    <div key={cat.name}>
                                        <div className="flex justify-between text-sm font-medium mb-2">
                                            <span className="text-slate-700 dark:text-slate-300">{cat.name}</span>
                                            <span className="text-slate-900 dark:text-white font-bold">${cat.amount}</span>
                                        </div>
                                        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full rounded-full" 
                                                style={{ width: `${(cat.amount / totalSpend) * 100}%`, backgroundColor: cat.color }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tax Liability Ring */}
                        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center relative">
                            <h3 className="absolute top-8 left-8 font-bold text-xl text-slate-900 dark:text-white">Tax Shield</h3>
                            
                            <div className={`w-48 h-48 relative mt-4 transition-all duration-700 ${isLowConfidence ? 'opacity-50 blur-sm' : 'opacity-100'}`}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={ringData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            startAngle={90}
                                            endAngle={-270}
                                            paddingAngle={5}
                                            dataKey="value"
                                            cornerRadius={10}
                                            stroke="none"
                                        >
                                            {ringData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={RING_COLORS[index % RING_COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-black text-slate-900 dark:text-white">{Math.round(taxPaidPct)}%</span>
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Covered</span>
                                </div>
                            </div>
                            
                            {isLowConfidence && (
                                <div className="absolute inset-0 flex items-center justify-center z-10">
                                    <span className="bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">Estimating...</span>
                                </div>
                            )}
                            
                            <div className="mt-4 text-center">
                                {isLowConfidence ? (
                                    <p className="text-sm font-medium text-slate-400">Sync more data to unlock</p>
                                ) : isOwed ? (
                                    <p className="text-sm font-medium text-red-500">You owe approx ${gap.toLocaleString()}</p>
                                ) : (
                                    <p className="text-sm font-medium text-green-500">Projected Refund: ${gap.toLocaleString()}</p>
                                )}
                            </div>
                        </div>

                    </div>

                </div>

                {/* RIGHT COLUMN (1/3) - The Feed */}
                <div className="space-y-8">
                    
                    {/* Action Card */}
                    <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2.5rem] p-8 shadow-lg">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center">
                                <span className="material-symbols-rounded text-2xl">auto_awesome</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Chedr AI</h3>
                                <p className="text-white/60 dark:text-black/60 text-sm">3 Suggestions ready</p>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <button onClick={() => onSwitchView(AppMode.DOCUMENTS)} className="w-full py-3 bg-white/10 dark:bg-black/5 rounded-2xl font-bold text-sm hover:bg-white/20 dark:hover:bg-black/10 transition-colors text-left px-5 flex items-center justify-between group">
                                Upload W-2
                                <span className="material-symbols-rounded group-hover:translate-x-1 transition-transform">arrow_forward</span>
                            </button>
                            <button onClick={() => onSwitchView(AppMode.SIMULATOR)} className="w-full py-3 bg-white/10 dark:bg-black/5 rounded-2xl font-bold text-sm hover:bg-white/20 dark:hover:bg-black/10 transition-colors text-left px-5 flex items-center justify-between group">
                                Optimize Taxes
                                <span className="material-symbols-rounded group-hover:translate-x-1 transition-transform">arrow_forward</span>
                            </button>
                        </div>
                    </div>

                    {/* Transactions Feed */}
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800 h-full max-h-[600px] overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-slate-900 dark:text-white">Recent Activity</h3>
                            <button className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-brand-500 transition-colors">
                                <span className="material-symbols-rounded text-lg">search</span>
                            </button>
                        </div>

                        <div className="space-y-6">
                            {transactions.length === 0 ? (
                                <div className="text-center py-10 text-slate-400">
                                    <span className="material-symbols-rounded text-3xl mb-2">receipt_long</span>
                                    <p className="text-sm">No transactions yet.</p>
                                </div>
                            ) : (
                                transactions.slice(0, 8).map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between group cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${
                                                tx.amount > 0 
                                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-500' 
                                                : 'bg-orange-50 dark:bg-orange-900/20 text-orange-500'
                                            }`}>
                                                <span className="material-symbols-rounded">
                                                    {tx.cat === 'Income' ? 'attach_money' : 
                                                     tx.cat === 'Charity' ? 'volunteer_activism' : 
                                                     'shopping_bag'}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-brand-500 transition-colors">{tx.desc}</div>
                                                <div className="text-xs text-slate-500 font-medium">{tx.cat} • {tx.date}</div>
                                            </div>
                                        </div>
                                        <div className={`font-mono font-bold text-sm ${
                                            tx.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-slate-900 dark:text-white'
                                        }`}>
                                            {tx.amount > 0 ? '+' : ''}{Math.abs(tx.amount).toLocaleString(undefined, {style:'currency', currency:'USD', maximumFractionDigits: 0})}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};

export default Dashboard;
