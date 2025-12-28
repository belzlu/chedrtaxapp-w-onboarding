import React, { useState, useEffect, useRef } from 'react';

interface Props {
  onGetStarted: () => void;
}

// --- MICRO COMPONENTS ---

const AnimatedCounter = ({ end, duration = 2000, prefix = "", suffix = "" }: { end: number, duration?: number, prefix?: string, suffix?: string }) => {
    const [count, setCount] = useState(0);
    const countRef = useRef<HTMLSpanElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        if (countRef.current) observer.observe(countRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;
        let startTime: number;
        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(ease * end));

            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [isVisible, end, duration]);

    return <span ref={countRef}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

const CountdownTimer = () => {
    // Set deadline to April 15th of current year (or next if passed)
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

    useEffect(() => {
        const calculateTime = () => {
            const now = new Date();
            const currentYear = now.getFullYear();
            let deadline = new Date(`${currentYear}-04-15T23:59:59`);
            if (now > deadline) deadline = new Date(`${currentYear + 1}-04-15T23:59:59`);
            
            const diff = deadline.getTime() - now.getTime();
            return {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / 1000 / 60) % 60),
            };
        };

        const timer = setInterval(() => setTimeLeft(calculateTime()), 60000);
        setTimeLeft(calculateTime());
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="flex items-center gap-4 text-sm font-mono text-coral-600 dark:text-coral-400 bg-coral-50 dark:bg-coral-900/10 px-4 py-2 rounded-full border border-coral-100 dark:border-coral-900/30 shadow-sm">
            <span className="flex items-center gap-1.5"><span className="material-symbols-rounded text-[16px] animate-pulse">timer</span> Tax Deadline:</span>
            <div className="flex gap-2 font-bold">
                <span>{timeLeft.days}d</span>
                <span>{timeLeft.hours}h</span>
                <span>{timeLeft.minutes}m</span>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

const LandingPage: React.FC<Props> = ({ onGetStarted }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto scroll-smooth text-slate-900 dark:text-white transition-colors duration-500 bg-slate-50 dark:bg-slate-950">
      
      {/* BACKGROUND EFFECTS */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          {/* Noise Texture */}
          <div className="absolute inset-0 bg-noise opacity-[0.03] mix-blend-overlay"></div>
          
          {/* Mesh Gradient */}
          <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-white via-[#fff1eb] to-slate-50 dark:from-slate-950 dark:via-[#1a100e] dark:to-slate-950 opacity-100"></div>
          
          {/* Floating Blobs */}
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-coral-400/10 dark:bg-coral-500/5 rounded-full blur-[120px] animate-float"></div>
          <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-blue-400/10 dark:bg-blue-600/5 rounded-full blur-[100px] animate-float-delayed"></div>
      </div>

      <div className="relative z-10 min-h-full flex flex-col">
        
        {/* NAVIGATION BAR */}
        <nav className="fixed top-0 left-0 right-0 z-50 px-4 md:px-6 py-6 transition-all duration-300">
          <div className="max-w-7xl mx-auto glass-panel rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-black/20 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 rounded-xl flex items-center justify-center text-white dark:text-slate-900 font-black text-xl shadow-lg">C</div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Chedr TaxPilot</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => document.getElementById('features')?.scrollIntoView({behavior: 'smooth'})} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-coral-600 dark:hover:text-coral-400 transition-colors">Features</button>
              <button onClick={() => document.getElementById('finance')?.scrollIntoView({behavior: 'smooth'})} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-coral-600 dark:hover:text-coral-400 transition-colors">Finance OS</button>
              <button onClick={() => document.getElementById('pricing')?.scrollIntoView({behavior: 'smooth'})} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-coral-600 dark:hover:text-coral-400 transition-colors">Pricing</button>
            </div>

            <div className="flex items-center gap-4">
              <button onClick={onGetStarted} className="hidden sm:block text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-coral-600 transition-colors">Log In</button>
              <button onClick={onGetStarted} className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-full text-sm font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-slate-900/20">Get Started</button>
            </div>
          </div>
        </nav>

        {/* HERO SECTION */}
        <div className="w-full flex flex-col items-center justify-center px-6 pt-40 md:pt-48 pb-20">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              
              {/* LEFT: Copy (7 Cols) */}
              <div className="lg:col-span-7 text-left space-y-8 animate-fade-in relative z-20">
                  <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-sm shadow-sm">
                      <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-coral-500"></span>
                      </span>
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">Now Filing for 2025</span>
                  </div>

                  <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] text-slate-900 dark:text-white">
                      Tax filing on <br/>
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-coral-400 via-coral-500 to-purple-600 animate-shimmer bg-[length:200%_auto]">Autopilot</span>
                  </h1>
                  
                  <p className="text-xl text-slate-600 dark:text-slate-300 leading-relaxed font-medium max-w-xl">
                      Your personal AI agent connects to your banks, scans documents, and files your return in minutes. 
                      <span className="block mt-2 text-slate-500 dark:text-slate-400">IRS Authorized • SOC2 Encrypted • Audit Defense Included</span>
                  </p>

                  <div className="flex flex-col sm:flex-row gap-5 pt-2">
                      <button onClick={onGetStarted} className="px-8 py-4 bg-coral-600 text-white rounded-2xl font-bold text-lg hover:bg-coral-500 shadow-xl shadow-coral-500/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group relative overflow-hidden">
                          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                          <span className="relative flex items-center gap-2">
                              Start Free Analysis 
                              <span className="material-symbols-rounded group-hover:translate-x-1 transition-transform icon-bold">arrow_forward</span>
                          </span>
                      </button>
                      <button onClick={onGetStarted} className="px-8 py-4 bg-white dark:bg-white/5 text-slate-800 dark:text-white rounded-2xl font-bold text-lg border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                          <span className="material-symbols-rounded">play_circle</span> Watch Demo
                      </button>
                  </div>
                  
                  {/* Social Proof + Urgency */}
                  <div className="pt-8 flex flex-col sm:flex-row sm:items-center gap-6 border-t border-slate-200/60 dark:border-white/5">
                      <CountdownTimer />
                      <div className="flex items-center gap-4">
                          <div className="flex -space-x-3">
                              {[1,2,3,4].map(i => (
                                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 overflow-hidden">
                                      <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-full h-full object-cover" />
                                  </div>
                              ))}
                              <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center text-[10px] font-bold">+2k</div>
                          </div>
                          <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              <span className="font-bold text-slate-900 dark:text-white">12,400+</span> returns filed
                          </div>
                      </div>
                  </div>
              </div>

              {/* RIGHT: Floating UI (5 Cols) */}
              <div className="lg:col-span-5 relative mt-12 lg:mt-0 flex justify-center perspective-1000">
                  {/* Decorative Glow */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-gradient-to-tr from-coral-500/20 via-purple-500/20 to-blue-500/20 blur-[80px] rounded-full pointer-events-none"></div>
                  
                  {/* Main Card */}
                  <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-[0_30px_60px_-10px_rgba(0,0,0,0.15)] dark:shadow-black/50 border border-slate-100 dark:border-white/10 p-8 animate-float z-10">
                      
                      {/* Card Header */}
                      <div className="flex justify-between items-start mb-8">
                          <div>
                              <div className="text-xs font-bold text-coral-500 uppercase tracking-widest mb-1">Estimated Refund</div>
                              <div className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
                                  <AnimatedCounter end={3842} prefix="$" />
                              </div>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-coral-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-coral-500/30">
                              <span className="material-symbols-rounded text-2xl">smart_toy</span>
                          </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-4 mb-8">
                          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                              <div className="text-[10px] font-bold text-slate-400 uppercase">Deductions</div>
                              <div className="text-xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                                  <AnimatedCounter end={12840} prefix="$" />
                              </div>
                          </div>
                          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                              <div className="text-[10px] font-bold text-slate-400 uppercase">Audit Risk</div>
                              <div className="text-xl font-bold text-green-500 mt-1 flex items-center gap-1">
                                  Low <span className="material-symbols-rounded text-lg">verified_user</span>
                              </div>
                          </div>
                      </div>

                      {/* Pricing Footer */}
                      <div className="pt-6 border-t border-slate-100 dark:border-white/10">
                          <div className="flex justify-between items-center mb-4">
                              <span className="text-sm font-semibold text-slate-500">Federal + State Filing</span>
                              <span className="text-2xl font-bold text-slate-900 dark:text-white">$29.99</span>
                          </div>
                          <button onClick={onGetStarted} className="w-full py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                              Lock in Price
                              <span className="material-symbols-rounded text-sm">lock</span>
                          </button>
                      </div>
                  </div>

                  {/* Floating Badge (Trust) */}
                  <div className="absolute -bottom-6 -right-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 animate-float-delayed z-20 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600">
                          <span className="material-symbols-rounded">shield</span>
                      </div>
                      <div>
                          <div className="text-xs font-bold text-slate-400 uppercase">Guarantee</div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">Audit Defense</div>
                      </div>
                  </div>
              </div>
          </div>
        </div>

        {/* LOGO STRIP */}
        <div className="w-full border-y border-slate-100 dark:border-white/5 bg-white/50 dark:bg-white/[0.02] py-8 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Trusted by 50,000+ Filers</p>
                <div className="flex justify-center flex-wrap gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                     {['TechCrunch', 'Forbes', 'Wall Street Journal', 'Bloomberg'].map((logo, i) => (
                         <div key={i} className="text-lg font-bold font-serif text-slate-600 dark:text-slate-400 flex items-center gap-2">
                             <span className="material-symbols-rounded">newsmode</span> {logo}
                         </div>
                     ))}
                </div>
            </div>
        </div>

        {/* FEATURES GRID */}
        <div id="features" className="w-full py-24 md:py-32 relative">
          <div className="max-w-7xl mx-auto px-6">
              <div className="text-center max-w-3xl mx-auto mb-20">
                  <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">Tax filing on your terms.</h2>
                  <p className="text-xl text-slate-600 dark:text-slate-400">
                      We replaced the forms with a conversation. <br className="hidden md:block"/>
                      <span className="text-coral-600 dark:text-coral-400 font-semibold">90% less typing. 100% accurate.</span>
                  </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                  {/* Card 1 */}
                  <div className="group bg-white/60 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 border border-white/40 dark:border-white/10 hover:border-coral-200 dark:hover:border-coral-900/50 shadow-sm hover:shadow-2xl hover:shadow-coral-500/10 hover:-translate-y-2 transition-all duration-300">
                      <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          <span className="material-symbols-rounded text-3xl text-blue-600 dark:text-blue-400 icon-bold">sync_alt</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">One-Click Sync</h3>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                          Securely connect to 12,000+ financial institutions via Plaid. We pull your 1099s and transactions automatically so you never miss a deduction.
                      </p>
                  </div>

                  {/* Card 2 */}
                  <div className="group bg-white/60 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 border border-white/40 dark:border-white/10 hover:border-coral-200 dark:hover:border-coral-900/50 shadow-sm hover:shadow-2xl hover:shadow-coral-500/10 hover:-translate-y-2 transition-all duration-300">
                      <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          <span className="material-symbols-rounded text-3xl text-purple-600 dark:text-purple-400 icon-bold">document_scanner</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Smart Doc Import</h3>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                          Upload PDFs or snap photos of W-2s. Our Gemini-powered Vision AI extracts every number with pixel-perfect precision.
                      </p>
                  </div>

                   {/* Card 3 */}
                   <div className="group bg-white/60 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 border border-white/40 dark:border-white/10 hover:border-coral-200 dark:hover:border-coral-900/50 shadow-sm hover:shadow-2xl hover:shadow-coral-500/10 hover:-translate-y-2 transition-all duration-300 relative overflow-hidden">
                      <div className="w-16 h-16 bg-coral-50 dark:bg-coral-900/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10">
                          <span className="material-symbols-rounded text-3xl text-coral-600 dark:text-coral-400 icon-bold">face</span>
                          <span className="absolute top-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full animate-pulse"></span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">AI Tax Agent</h3>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed relative z-10">
                          "Hi, I'm Chedr. I found $1,200 in deductions you missed." Your proactive advisor that works 24/7 to lower your liability.
                      </p>
                  </div>
              </div>
          </div>
        </div>

        {/* FINANCE OS SECTION */}
        <div id="finance" className="w-full bg-slate-900 dark:bg-black py-32 relative overflow-hidden">
            <div className="absolute inset-0 bg-noise opacity-[0.05]"></div>
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[150px]"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-coral-600/10 rounded-full blur-[150px]"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(234,179,8,0.2)]">
                            <span className="material-symbols-rounded text-sm filled-icon">star</span>
                            Bonus: 3 Months Free
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white leading-[1.1]">
                            Financial clarity <br/>
                            <span className="text-slate-400">beyond tax season.</span>
                        </h2>
                        <p className="text-lg text-slate-400 max-w-md leading-relaxed">
                            Don't just file and forget. Use Chedr OS to track net worth, manage cash flow, and optimize investments all year round.
                        </p>
                        
                        <div className="grid grid-cols-2 gap-y-4 gap-x-8 pt-4">
                            {['Smart Budgeting', 'Investment Tracking', 'Cash Flow Analysis', 'Savings Goals'].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3 text-slate-300 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                                        <span className="material-symbols-rounded text-green-400 text-xs">check</span>
                                    </div>
                                    {feature}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-coral-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                        <div className="relative bg-slate-800/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
                             {/* Mock UI for Finance OS */}
                             <div className="flex justify-between items-center mb-8">
                                <div>
                                    <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Monthly Cash Flow</div>
                                    <div className="text-3xl font-bold text-white">$8,250 <span className="text-sm font-normal text-slate-500">Income</span></div>
                                </div>
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                                    <span className="material-symbols-rounded text-white text-2xl">pie_chart</span>
                                </div>
                             </div>

                             <div className="space-y-6">
                                {[
                                    { l: 'Expenses', v: '$3,100', c: 'bg-coral-500', w: '38%' },
                                    { l: 'Investments', v: '$2,500', c: 'bg-purple-500', w: '30%' },
                                    { l: 'Savings', v: '$2,650', c: 'bg-green-500', w: '32%' },
                                ].map((item, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-white font-medium">{item.l}</span>
                                            <span className="text-slate-400">{item.v}</span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                                            <div className={`h-full ${item.c} shadow-[0_0_10px_currentColor]`} style={{width: item.w}}></div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* PRICING / DEEP DIVE */}
        <div id="pricing" className="w-full py-24 bg-white dark:bg-slate-950 relative">
             <div className="max-w-4xl mx-auto px-6 text-center">
                 <div className="inline-block px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider mb-6">
                     Simple Pricing
                 </div>
                 <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
                     Like hiring a pro from the IRS. <br/>
                     <span className="text-coral-500">But for $29.</span>
                 </h2>
                 <p className="text-xl text-slate-500 dark:text-slate-400 mb-12">
                     Includes Federal, State, Audit Defense, and year-round support. No upsells.
                 </p>
                 
                 <button onClick={onGetStarted} className="px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xl hover:scale-105 transition-transform shadow-2xl shadow-coral-500/20 flex items-center gap-3 mx-auto">
                     Start Filing Free
                     <span className="material-symbols-rounded">arrow_forward</span>
                 </button>
                 <p className="mt-4 text-sm text-slate-400">Pay only when you file.</p>
             </div>
        </div>

        {/* FOOTER */}
        <footer className="w-full py-12 border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-slate-950">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
                <div className="flex items-center gap-2 mb-4 md:mb-0">
                    <div className="w-6 h-6 bg-slate-900 dark:bg-white rounded flex items-center justify-center text-white dark:text-slate-900 font-bold text-xs">C</div>
                    <span className="font-semibold text-slate-900 dark:text-white">Chedr TaxPilot</span>
                </div>
                <div className="flex gap-8">
                    <a href="#" className="hover:text-coral-500 transition-colors">Privacy</a>
                    <a href="#" className="hover:text-coral-500 transition-colors">Terms</a>
                    <a href="#" className="hover:text-coral-500 transition-colors">Security</a>
                    <a href="#" className="hover:text-coral-500 transition-colors">Support</a>
                </div>
            </div>
        </footer>

      </div>
    </div>
  );
};

export default LandingPage;