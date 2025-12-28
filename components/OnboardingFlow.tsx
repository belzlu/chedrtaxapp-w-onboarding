import React, { useState, useEffect } from 'react';

interface Props {
  onComplete: () => void;
  onConnectBank: () => void;
  isBankConnected: boolean;
}

type Step = 'INTRO' | 'STATUS' | 'WORK' | 'CONNECT' | 'ANALYZING' | 'SUMMARY';

const OnboardingFlow: React.FC<Props> = ({ onComplete, onConnectBank, isBankConnected }) => {
  const [step, setStep] = useState<Step>('INTRO');
  const [refundPotential, setRefundPotential] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  
  // Track selections for complex logic
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  
  // Auto-advance logic for connection
  useEffect(() => {
    if (step === 'CONNECT' && isBankConnected) {
      setStep('ANALYZING');
    }
  }, [isBankConnected, step]);

  // Analysis Simulation
  useEffect(() => {
    if (step === 'ANALYZING') {
      const interval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            
            // Final logic boost based on "Analysis" findings
            // Simulate finding extra credits based on status
            const finalBoost = selectedStatus === 'Married Filing Jointly' ? 450 : 180;
            setRefundPotential(curr => curr + finalBoost);
            
            setTimeout(() => setStep('SUMMARY'), 500);
            return 100;
          }
          return prev + 1.2; // Speed of analysis simulation
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [step, selectedStatus]);

  // Animated Number Counter
  const AnimatedCounter = ({ value }: { value: number }) => {
    const [displayValue, setDisplayValue] = useState(0);
    
    useEffect(() => {
        let start = displayValue;
        const end = value;
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            
            setDisplayValue(Math.floor(start + (end - start) * ease));

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [value]);

    return <span>${displayValue.toLocaleString()}</span>;
  };

  const handleStatusSelect = (status: string, baseRefund: number) => {
      setSelectedStatus(status);
      setRefundPotential(prev => prev + baseRefund);
      setStep('WORK');
  };

  const calculateWorkImpact = (workType: string) => {
      // Complex Tax Logic: Adjust potential based on Status + Work Type combination
      let impact = 0;
      
      switch (workType) {
          case 'W-2 Employee':
              // Basic optimization, slightly higher for joint filers
              impact = selectedStatus === 'Married Filing Jointly' ? 420 : 250;
              break;
          case 'Freelancer / 1099':
              // Significant QBI deduction potential + Expense write-offs
              // Higher impact for Head of Household or Married due to bracket arbitrage
              impact = selectedStatus === 'Single' ? 2150 : 2850;
              break;
          case 'Business Owner':
              // Depreciation, QBI, Home Office - High potential
              impact = 5400; 
              break;
          case 'Investments':
              // Tax Loss Harvesting potential
              impact = 1200;
              break;
          default:
              impact = 500;
      }
      return impact;
  };

  const handleWorkSelect = (workType: string) => {
      const impact = calculateWorkImpact(workType);
      setRefundPotential(prev => prev + impact);
      setStep('CONNECT');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex animate-fade-in font-sans">
      
      {/* LEFT PANEL: The "Value Meter" */}
      <div className="hidden md:flex w-1/3 bg-slate-900 text-white flex-col relative overflow-hidden border-r border-slate-800">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="p-8 z-10 flex-1 flex flex-col justify-center">
             <div className="mb-2 text-xs font-bold text-slate-400 uppercase tracking-widest">Your Refund Potential</div>
             <div className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-yellow-400 mb-8">
                 <AnimatedCounter value={refundPotential} />
             </div>

             <div className="space-y-6">
                 {/* Progress Steps */}
                 <div className={`flex items-center gap-4 transition-opacity duration-500 ${step === 'INTRO' ? 'opacity-100' : 'opacity-50'}`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === 'INTRO' ? 'border-brand-500 text-brand-500' : 'border-slate-700 text-slate-700'}`}>1</div>
                     <span className="font-medium">Profile Basics</span>
                 </div>
                 <div className={`flex items-center gap-4 transition-opacity duration-500 ${['STATUS', 'WORK'].includes(step) ? 'opacity-100' : 'opacity-50'}`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${['STATUS', 'WORK'].includes(step) ? 'border-brand-500 text-brand-500' : step === 'INTRO' ? 'border-slate-800 text-slate-800' : 'border-green-500 text-green-500'}`}>
                        {step === 'CONNECT' || step === 'ANALYZING' || step === 'SUMMARY' ? <span className="material-symbols-rounded text-sm">check</span> : '2'}
                     </div>
                     <span className="font-medium">Income & Deductions</span>
                 </div>
                 <div className={`flex items-center gap-4 transition-opacity duration-500 ${['CONNECT', 'ANALYZING'].includes(step) ? 'opacity-100' : 'opacity-50'}`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${['CONNECT', 'ANALYZING'].includes(step) ? 'border-brand-500 text-brand-500' : step === 'SUMMARY' ? 'border-green-500 text-green-500' : 'border-slate-800 text-slate-800'}`}>
                        {step === 'SUMMARY' ? <span className="material-symbols-rounded text-sm">check</span> : '3'}
                     </div>
                     <span className="font-medium">Verification</span>
                 </div>
             </div>
        </div>

        {/* Trust Footer */}
        <div className="p-8 border-t border-slate-800 bg-slate-900/50 backdrop-blur-sm z-10">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <span className="material-symbols-rounded text-sm text-green-500">lock</span>
                <span>Bank-level AES-256 Encryption</span>
            </div>
            <div className="flex gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                {/* Mock logos */}
                <div className="h-4 w-12 bg-white/20 rounded"></div>
                <div className="h-4 w-12 bg-white/20 rounded"></div>
                <div className="h-4 w-12 bg-white/20 rounded"></div>
            </div>
        </div>
      </div>

      {/* RIGHT PANEL: Interaction */}
      <div className="flex-1 relative flex flex-col">
          
        {/* Header */}
        <div className="p-6 flex justify-between items-center">
             <div className="flex items-center gap-2 md:hidden">
                 <div className="text-sm font-bold text-slate-500">Potential:</div>
                 <div className="text-lg font-black text-brand-600"><AnimatedCounter value={refundPotential} /></div>
             </div>
             <div className="ml-auto text-xs font-bold text-slate-400 uppercase tracking-widest">Step {step === 'INTRO' ? 1 : step === 'SUMMARY' ? 4 : 2} of 4</div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full px-6 pb-20">
            
            {step === 'INTRO' && (
                <div className="space-y-8 animate-slide-up">
                    <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center shadow-xl shadow-brand-500/20 mb-4">
                        <span className="material-symbols-rounded text-3xl text-white">smart_toy</span>
                    </div>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
                            Hi, I'm Chedr. <br/>
                            Let's find your money.
                        </h1>
                        <p className="text-xl text-slate-500 dark:text-slate-400">
                            I'm an autonomous agent that scans your finances to find deductions you didn't know existed.
                        </p>
                    </div>
                    <div className="pt-4">
                        <button onClick={() => setStep('STATUS')} className="group flex items-center gap-3 px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-bold text-lg hover:scale-105 transition-all shadow-xl">
                            Start Discovery
                            <span className="material-symbols-rounded group-hover:translate-x-1 transition-transform">arrow_forward</span>
                        </button>
                    </div>
                </div>
            )}

            {step === 'STATUS' && (
                <div className="space-y-8 animate-slide-up">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">What's your filing status?</h2>
                    <div className="grid gap-4">
                        {[
                            { label: 'Single', deduction: 14600, refundBase: 1840 },
                            { label: 'Married Filing Jointly', deduction: 29200, refundBase: 3200 },
                            { label: 'Head of Household', deduction: 21900, refundBase: 2650 },
                        ].map((opt) => (
                            <button 
                                key={opt.label}
                                onClick={() => handleStatusSelect(opt.label, opt.refundBase)}
                                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-left hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-all group shadow-sm hover:shadow-md"
                            >
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-lg text-slate-800 dark:text-slate-200">{opt.label}</span>
                                    <span className="text-xs font-bold text-slate-400 group-hover:text-brand-600 transition-colors">Select</span>
                                </div>
                                <div className="text-sm text-slate-500 mt-1">
                                    Protects <span className="font-bold text-slate-900 dark:text-white">${opt.deduction.toLocaleString()}</span> of income
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {step === 'WORK' && (
                 <div className="space-y-8 animate-slide-up">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">How do you earn money?</h2>
                        <p className="text-slate-500">Select your primary source to uncover industry-specific write-offs.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            { label: 'W-2 Employee', icon: 'badge' },
                            { label: 'Freelancer / 1099', icon: 'laptop_mac' },
                            { label: 'Business Owner', icon: 'storefront' },
                            { label: 'Investments', icon: 'trending_up' },
                        ].map((opt) => (
                            <button 
                                key={opt.label}
                                onClick={() => handleWorkSelect(opt.label)}
                                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-left hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-all group h-full flex flex-col justify-between shadow-sm hover:shadow-md"
                            >
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 group-hover:bg-white text-slate-500 group-hover:text-brand-500 transition-colors">
                                    <span className="material-symbols-rounded">{opt.icon}</span>
                                </div>
                                <div>
                                    <span className="font-bold text-lg text-slate-800 dark:text-slate-200 block">{opt.label}</span>
                                    <span className="text-xs text-green-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                        +${calculateWorkImpact(opt.label).toLocaleString()} Potential
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {step === 'CONNECT' && (
                 <div className="space-y-8 animate-slide-up">
                    <div className="text-center md:text-left space-y-4">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wide">
                            Projection: ${refundPotential.toLocaleString()}
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Let's validate this estimate.</h2>
                        <p className="text-slate-500 text-lg">
                            Securely connect your primary bank to verify income and hunt for deductions instantly.
                        </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-6">
                        <div className="flex justify-center -space-x-4">
                            <div className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-900 bg-blue-600 flex items-center justify-center text-white font-bold text-xs">Chase</div>
                            <div className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-900 bg-red-600 flex items-center justify-center text-white font-bold text-xs">BoA</div>
                            <div className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-900 bg-yellow-500 flex items-center justify-center text-black font-bold text-xs">WF</div>
                            <div className="w-12 h-12 rounded-full border-4 border-white dark:border-slate-900 bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold">+12k</div>
                        </div>
                        
                        <button 
                            onClick={onConnectBank}
                            className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-lg hover:scale-[1.02] transition-transform shadow-xl flex items-center justify-center gap-3"
                        >
                            <span className="material-symbols-rounded">lock</span>
                            Connect Securely
                        </button>
                        
                        <p className="text-xs text-slate-400">
                            By connecting, you agree to our Terms. Data is read-only.
                        </p>
                    </div>
                </div>
            )}

            {step === 'ANALYZING' && (
                <div className="text-center space-y-8 animate-fade-in">
                    <div className="relative w-40 h-40 mx-auto">
                        <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
                            <circle className="text-slate-100 dark:text-slate-800 stroke-current" strokeWidth="6" cx="50" cy="50" r="45" fill="transparent"></circle>
                            <circle 
                                className="text-brand-500 transition-all duration-200 ease-linear stroke-current" 
                                strokeWidth="6" 
                                strokeLinecap="round" 
                                cx="50" 
                                cy="50" 
                                r="45" 
                                fill="transparent" 
                                strokeDasharray={`${analysisProgress * 2.82} 282`}
                            ></circle>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-black text-slate-900 dark:text-white">{Math.round(analysisProgress)}%</span>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Analyzing Transactions...</h3>
                        <p className="text-slate-500">Scanning 12 months of history for write-offs.</p>
                    </div>
                </div>
            )}

            {step === 'SUMMARY' && (
                <div className="space-y-8 animate-slide-up text-center md:text-left">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-3xl mx-auto md:mx-0 mb-6">
                        <span className="material-symbols-rounded text-4xl">check</span>
                    </div>
                    
                    <div>
                        <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Analysis Complete</h2>
                        <p className="text-xl text-slate-500">We've locked in your baseline.</p>
                    </div>

                    <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-8 rounded-3xl shadow-xl">
                        <div className="flex justify-between items-end mb-4">
                            <div className="text-left">
                                <div className="text-xs font-bold opacity-70 uppercase tracking-widest mb-1">Total Potential Value</div>
                                <div className="text-5xl font-black tracking-tighter"><AnimatedCounter value={refundPotential} /></div>
                            </div>
                            <div className="text-right hidden md:block">
                                <div className="text-xs font-bold opacity-70 uppercase tracking-widest mb-1">Status</div>
                                <div className="text-xl font-bold text-green-400 dark:text-green-600">Ready to Optimize</div>
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={onComplete}
                        className="w-full py-4 bg-brand-600 text-white rounded-xl font-bold text-lg hover:bg-brand-700 shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                        Enter Dashboard
                        <span className="material-symbols-rounded">arrow_forward</span>
                    </button>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;