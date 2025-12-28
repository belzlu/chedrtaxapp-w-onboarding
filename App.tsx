
import React, { useState, useMemo, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import ChatPanel from './components/ChatPanel';
import DocumentsView from './components/DocumentsView';
import ProfileModal from './components/ProfileModal';
import BankConnectModal from './components/BankConnectModal';
import Simulator from './components/Simulator';
import QRCodeModal from './components/QRCodeModal';
import ConsentModal from './components/ConsentModal';
import OnboardingFlow from './components/OnboardingFlow';
import DataLineageView from './components/DataLineageView';
import FilingView from './components/FilingView';
import { AppView, AppMode, Financials, Transaction, Message, TaxDocument, UserProfile, StrategySimulation, FieldSource } from './types';
import { analyzeTaxDocument } from './services/geminiService';

// Storage Key
const STORAGE_KEY = 'chedr_storage_v1';

// Initial state if nothing saved
const INITIAL_MESSAGES: Message[] = [
    { 
        id: '1', 
        role: 'model', 
        content: "👋 <b>Welcome to the Pilot.</b> I've initialized your 2025 tax strategy.<br/><br/>Based on your onboarding, I see some opportunities to lower your liability. Should we start by analyzing your recent transactions for missed deductions?",
        suggestions: ["Analyze Deductions", "What's my refund?", "Upload W-2"]
    }
];

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // App State
  const [financials, setFinancials] = useState<Financials>({ income: 0, deductions: 14600, withheld: 0, refund: 0, confidence: 0.1 });
  
  // Mock Previous Year Data for YoY Comparison
  const [prevYearFinancials] = useState<Financials>({ income: 115000, deductions: 13850, withheld: 22000, refund: 1200 });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [documents, setDocuments] = useState<TaxDocument[]>([]);
  const [fieldSources, setFieldSources] = useState<FieldSource[]>([]);

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [isBankConnected, setIsBankConnected] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPilotActive, setIsPilotActive] = useState(true);
  
  // Consent State
  const [hasConsented, setHasConsented] = useState(false);
  const [consentOptions, setConsentOptions] = useState({ tax: false, finance: false });
  const [hasOnboarded, setHasOnboarded] = useState(false);

  // Strategy State
  const [strategyAdjustment, setStrategyAdjustment] = useState(0); 

  // Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Guest User',
    email: 'guest@example.com',
    filingStatus: 'Single'
  });
  
  // Modals
  const [showProfile, setShowProfile] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);

  // Load from LocalStorage on mount
  useEffect(() => {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
          try {
              const parsed = JSON.parse(savedData);
              if (parsed.financials) setFinancials(parsed.financials);
              if (parsed.transactions) setTransactions(parsed.transactions);
              if (parsed.documents) setDocuments(parsed.documents);
              if (parsed.messages) setMessages(parsed.messages);
              if (parsed.isBankConnected) setIsBankConnected(parsed.isBankConnected);
              if (parsed.userProfile) setUserProfile(parsed.userProfile);
              if (parsed.hasConsented) setHasConsented(parsed.hasConsented);
              if (parsed.hasOnboarded) setHasOnboarded(parsed.hasOnboarded);
              if (parsed.fieldSources) setFieldSources(parsed.fieldSources);
          } catch (e) {
              console.error("Failed to load saved state", e);
          }
      }
      
      if (document.documentElement.classList.contains('dark')) setIsDarkMode(true);
  }, []);

  // Save to LocalStorage on change
  useEffect(() => {
      if (view === AppView.APP || view === AppView.ONBOARDING) {
          const dataToSave = {
              financials,
              transactions,
              documents,
              messages,
              isBankConnected,
              userProfile,
              hasConsented,
              hasOnboarded,
              fieldSources
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      }
  }, [financials, transactions, documents, messages, isBankConnected, userProfile, view, hasConsented, hasOnboarded, fieldSources]);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('chedr-theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('chedr-theme', 'dark');
      setIsDarkMode(true);
    }
  };

  // Logic
  const currentRefund = useMemo(() => {
    const totalDeductions = financials.deductions;
    const taxable = Math.max(0, financials.income - totalDeductions);
    const estTax = taxable * 0.22; // Simple 22% effective
    return financials.withheld - estTax;
  }, [financials]);

  const potentialRefund = useMemo(() => {
      // Calculate optimized refund potential
      const optimDeductions = financials.deductions + strategyAdjustment;
      const optimTaxable = Math.max(0, financials.income - optimDeductions);
      const optimTax = optimTaxable * 0.22;
      return financials.withheld - optimTax;
  }, [financials, strategyAdjustment]);

  const potentialAdjustment = potentialRefund - currentRefund;

  const handleAuth = () => {
    setTimeout(() => {
        // Check if user has completed onboarding before
        if (hasOnboarded) {
            setView(AppView.APP);
            if (!hasConsented) setShowConsentModal(true);
        } else {
            setView(AppView.ONBOARDING);
        }
    }, 800);
  };

  const handleConsentSubmit = (tax: boolean, finance: boolean) => {
      setConsentOptions({ tax, finance });
      setHasConsented(true);
      setShowConsentModal(false);
      addMessage('model', `<b>Permissions Updated.</b> I've enabled ${tax ? 'Tax Preparation' : ''} ${tax && finance ? 'and' : ''} ${finance ? 'Wealth Management' : ''} protocols.`);
  };
  
  const handleOnboardingComplete = () => {
    setHasOnboarded(true);
    setView(AppView.APP);
    if (!hasConsented) setShowConsentModal(true);
  };

  const addMessage = (role: 'user' | 'model', content: string, suggestions?: string[]) => {
    setMessages(prev => [...prev, { id: Date.now().toString(), role, content, suggestions }]);
  };

  const handleSendMessage = (text: string) => {
      addMessage('user', text);
      setIsProcessing(true);

      // Simple heuristic bot logic for demo
      setTimeout(() => {
          let response = "I'm processing that request.";
          let nextSuggestions: string[] = [];

          if (text.includes("Connect")) {
              setShowBankModal(true);
              response = "Opening secure bank connection portal...";
          } else if (text.includes("W-2") || text.includes("Upload") || text.includes("Analyze another")) {
              setMode(AppMode.DOCUMENTS);
              response = "I've navigated you to the Document Vault. Please drag and drop your document there.";
          } else if (text.includes("Financials") || text.includes("View updated")) {
              setMode(AppMode.DASHBOARD);
              response = "I've switched your view to the Financial Dashboard showing your latest data.";
              nextSuggestions = ["Analyze Deductions", "Check Tax Liability"];
          } else if (text.includes("Scan")) {
              setShowQRModal(true);
              response = "Launching Mobile Handoff...";
          } else if (text.includes("Deductions")) {
              setMode(AppMode.DASHBOARD);
              response = `You currently have <b>$${financials.deductions.toLocaleString()}</b> in standard deductions. I recommend running the Strategy Simulator to find more.`;
              nextSuggestions = ["Run Simulator", "Analyze Expenses"];
          } else if (text.includes("Simulator")) {
              setShowSimulator(true);
              response = "Launching Tax Strategy Simulator...";
          } else if (text.includes("Uber") || text.includes("gig")) {
              response = "I've flagged your Uber income as Self-Employment. This allows us to deduct mileage and vehicle expenses on Schedule C. Would you like to track mileage?";
              nextSuggestions = ["Track Mileage", "View Schedule C"];
          } else if (text.includes("reset") || text.includes("clear")) {
              localStorage.removeItem(STORAGE_KEY);
              window.location.reload();
              return;
          } else if (text.includes("file") || text.includes("return")) {
              setMode(AppMode.FILING);
              response = "I've opened the Filing Interface. Let's review your return section by section.";
          } else {
              response = "I've noted that. Is there anything else you'd like to adjust regarding your filing status?";
              nextSuggestions = ["Check Refund", "Filing Status"];
          }

          addMessage('model', response, nextSuggestions);
          setIsProcessing(false);
      }, 1000);
  };

  // --- INTELLIGENT INFERENCE ENGINE ---
  const handleBankConnect = () => {
      setIsBankConnected(true);
      
      // 1. Generate Intelligent Mock Transactions
      const newTx: Transaction[] = [
          { id: 'tx1', date: '2025-01-15', desc: 'Acme Corp Payroll', source: 'Plaid', cat: 'Income', amount: 3200 },
          { id: 'tx2', date: '2025-01-02', desc: 'Uber Earnings', source: 'Plaid', cat: 'Income', amount: 840 }, // Gig Income
          { id: 'tx3', date: '2024-12-31', desc: 'Chase Mortgage', source: 'Plaid', cat: 'Expenses', amount: -2100 } // Mortgage
      ];
      setTransactions(prev => [...newTx, ...prev]);

      // 2. Update Financials with confidence boost
      const incomeAdd = 3200 + 840;
      setFinancials(prev => ({
          ...prev,
          income: prev.income + incomeAdd,
          deductions: prev.deductions,
          confidence: 0.85 // High confidence after bank sync
      }));

      // 3. Track Lineage
      setFieldSources(prev => [
          ...prev, 
          { fieldId: 'wages', value: 3200, sourceType: 'Bank', sourceId: 'tx1', label: 'Acme Corp Payroll', timestamp: new Date().toISOString() },
          { fieldId: 'business_income', value: 840, sourceType: 'Bank', sourceId: 'tx2', label: 'Uber Earnings', timestamp: new Date().toISOString() }
      ]);
      
      // 4. Proactive Intelligence Chat
      if (view === AppView.APP) {
          addMessage('model', 
            `<b>Intelligent Analysis Complete.</b><br/><br/>` +
            `• I detected <b>Uber Earnings</b>. I've automatically classified this as Self-Employment income (Schedule C).<br/>` +
            `• I noticed a <b>Mortgage Payment</b>. I'm checking if itemizing interest beats your standard deduction.<br/><br/>` +
            `Everything look correct?`, 
            ["Confirm", "Review Uber Income", "Upload W-2"]
          );
      } else if (view === AppView.ONBOARDING) {
           addMessage('model', "<b>Initial Analysis Complete.</b> I've connected your accounts and identified $4,040 in income and potential mortgage deductions.");
      }
  };

  const handleDocumentUpload = async (file: File) => {
    addMessage('user', `Uploaded ${file.name}`);
    addMessage('model', `Scanning ${file.name} using Gemini Vision...`);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        try {
            const data = await analyzeTaxDocument(base64, file.type);
            
            const newDoc: TaxDocument = {
                id: Date.now().toString(),
                name: file.name,
                type: (data.type as any) || 'Other',
                date: new Date().toISOString().split('T')[0],
                status: 'Verified',
                url: URL.createObjectURL(file)
            };
            setDocuments(prev => [newDoc, ...prev]);

            let responseText = `<b>Document Analyzed:</b> ${data.type || 'Unknown Type'}<br/>`;
            
            if (data.wages) {
                const amount = typeof data.wages === 'number' ? data.wages : parseFloat(data.wages);
                setFinancials(prev => ({ ...prev, income: prev.income + amount, confidence: 0.9 }));
                responseText += `• Wages Found: $${amount.toLocaleString()}<br/>`;
                
                // Track Lineage
                setFieldSources(prev => [
                    ...prev, 
                    { fieldId: 'wages', value: amount, sourceType: 'Document', sourceId: newDoc.id, label: `W-2 from ${data.employer || 'Employer'}`, timestamp: new Date().toISOString() }
                ]);

                setTransactions(prev => [{
                    id: Date.now().toString(),
                    date: new Date().toISOString().split('T')[0],
                    desc: `${data.employer || 'W-2'} Wages`,
                    source: 'OCR',
                    cat: 'Income',
                    amount: amount
                }, ...prev]);
            }
            
            if (data.withheld) {
                const withheld = typeof data.withheld === 'number' ? data.withheld : parseFloat(data.withheld);
                setFinancials(prev => ({ ...prev, withheld: prev.withheld + withheld }));
                responseText += `• Tax Withheld: $${withheld.toLocaleString()}<br/>`;
                
                // Track Lineage
                setFieldSources(prev => [
                    ...prev, 
                    { fieldId: 'withheld', value: withheld, sourceType: 'Document', sourceId: newDoc.id, label: `W-2 Withholding`, timestamp: new Date().toISOString() }
                ]);
            }

            addMessage('model', responseText + " I've updated your dashboard and mapped these values to your Form 1040.", ["View Data Lineage", "Analyze another document"]);
        } catch (error) {
            console.error("Analysis Error", error);
            addMessage('model', "I had trouble reading that specific document. Please ensure it's a clear image.");
        }
        setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRevertLineage = (fieldId: string) => {
     // Mock Revert Logic
     setFieldSources(prev => prev.filter(p => p.fieldId !== fieldId));
     addMessage('model', "<b>Data Reverted.</b> I've removed the manual entry for that line item and recalculated your return.");
  };

  const handleStrategyApply = (sim: StrategySimulation) => {
      const totalExtra = Object.values(sim).reduce((a, b) => a + b, 0);
      setStrategyAdjustment(totalExtra);
      setShowSimulator(false);
      
      setFinancials(prev => ({
          ...prev,
          deductions: prev.deductions + totalExtra
      }));
      
      addMessage('model', `<b>Optimization Applied.</b> I've factored in your additional contributions of $${totalExtra.toLocaleString()}. Your estimated refund has increased.`);
  };

  if (view === AppView.LANDING) {
    return <LandingPage onGetStarted={() => setView(AppView.AUTH)} />;
  }

  if (view === AppView.AUTH) {
    return (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-md flex items-center justify-center animate-fade-in p-4">
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl p-8 transform transition-all">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-brand-500/30 mx-auto mb-4">C</div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">Enter your secure autonomous pilot.</p>
                </div>
                <button onClick={handleAuth} className="w-full py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-colors shadow-lg">Enter Dashboard</button>
            </div>
        </div>
    );
  }

  if (view === AppView.ONBOARDING) {
      return (
          <>
            <BankConnectModal 
                isOpen={showBankModal} 
                onClose={() => setShowBankModal(false)} 
                onConnect={handleBankConnect}
            />
            <OnboardingFlow 
                onComplete={handleOnboardingComplete} 
                onConnectBank={() => setShowBankModal(true)}
                isBankConnected={isBankConnected}
            />
          </>
      )
  }

  // APP LAYOUT
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        {/* Modals */}
        <ConsentModal isOpen={showConsentModal} onConsent={handleConsentSubmit} />
        <ProfileModal 
            isOpen={showProfile} 
            profile={userProfile} 
            onClose={() => setShowProfile(false)} 
            onSave={setUserProfile} 
        />
        <BankConnectModal 
            isOpen={showBankModal} 
            onClose={() => setShowBankModal(false)} 
            onConnect={handleBankConnect}
        />
        <Simulator 
            isOpen={showSimulator}
            financials={financials}
            onClose={() => setShowSimulator(false)}
            onApply={handleStrategyApply}
        />
        <QRCodeModal
            isOpen={showQRModal}
            onClose={() => setShowQRModal(false)}
        />

        {/* LEFT PANEL (Chat & Context) */}
        <ChatPanel 
            messages={messages}
            financials={{...financials, refund: currentRefund}} // Inject calc refund
            potentialAdjustment={potentialAdjustment}
            onSendMessage={handleSendMessage}
            onToggleSimulator={() => setShowSimulator(true)}
            onScanQR={() => setShowQRModal(true)}
            onFileUpload={handleDocumentUpload}
            isCollapsed={isSidebarCollapsed}
            toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            isProcessing={isProcessing}
        />

        {/* MAIN CONTENT */}
        <div className="flex-1 flex flex-col h-full min-w-0 transition-all duration-300">
            {/* Top Bar */}
            <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-10 shrink-0">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Workspace / </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{mode}</span>
                </div>
                
                <div className="flex items-center gap-3">
                     {/* Tax Pilot Toggle */}
                     <div className="hidden md:flex items-center gap-3 mr-4 border-r border-slate-200 dark:border-slate-800 pr-4">
                         <button 
                            onClick={() => setIsPilotActive(!isPilotActive)}
                            className={`group relative flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-full border transition-all duration-300 ${isPilotActive ? 'bg-brand-50/50 dark:bg-brand-900/10 border-brand-200 dark:border-brand-800 ring-4 ring-brand-500/5' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
                         >
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-all duration-500 ${isPilotActive ? 'bg-gradient-to-br from-brand-500 to-orange-600 text-white shadow-brand-500/20' : 'bg-white dark:bg-slate-700 text-slate-400'}`}>
                                <span className={`material-symbols-rounded text-[16px] ${isPilotActive ? '' : ''}`}>
                                    {isPilotActive ? 'auto_mode' : 'power_settings_new'}
                                </span>
                            </div>
                            <div className="flex flex-col items-start">
                                <span className={`text-[9px] font-bold uppercase tracking-wider leading-none mb-0.5 ${isPilotActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}>
                                    Tax Pilot
                                </span>
                                <span className={`text-[10px] font-bold leading-none transition-colors flex items-center gap-1 ${isPilotActive ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                                    {isPilotActive ? (
                                        <>ON <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span></>
                                    ) : 'PAUSED'}
                                </span>
                            </div>
                         </button>
                    </div>

                     <button 
                        onClick={() => setMode(AppMode.DASHBOARD)}
                        className={`p-2 rounded-lg transition-all ${mode === AppMode.DASHBOARD ? 'bg-slate-100 dark:bg-slate-800 text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Dashboard"
                     >
                        <span className="material-symbols-rounded">grid_view</span>
                     </button>
                     <button 
                        onClick={() => setMode(AppMode.FILING)}
                        className={`p-2 rounded-lg transition-all ${mode === AppMode.FILING ? 'bg-slate-100 dark:bg-slate-800 text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Filing Module"
                     >
                        <span className="material-symbols-rounded">description</span>
                     </button>
                     <button 
                        onClick={() => setMode(AppMode.DOCUMENTS)}
                        className={`p-2 rounded-lg transition-all ${mode === AppMode.DOCUMENTS ? 'bg-slate-100 dark:bg-slate-800 text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Documents"
                     >
                        <span className="material-symbols-rounded">folder</span>
                     </button>
                     
                     <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

                     <button 
                        onClick={toggleTheme} 
                        className="p-2 text-slate-400 hover:text-brand-500 transition-colors"
                     >
                        <span className="material-symbols-rounded text-[20px]">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
                     </button>
                     <button onClick={() => setShowProfile(true)} className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden ml-2 ring-2 ring-transparent hover:ring-brand-500 transition-all">
                        <img alt="Profile" className="w-full h-full object-cover" src="https://i.pravatar.cc/150?u=a042581f4e29026024d" />
                     </button>
                </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative">
                {mode === AppMode.DASHBOARD && (
                    <Dashboard 
                        financials={{...financials, refund: currentRefund}} 
                        prevYearFinancials={prevYearFinancials}
                        transactions={transactions} 
                        docCount={documents.length}
                        isBankConnected={isBankConnected}
                        onConnectBank={() => setShowBankModal(true)}
                        onSwitchView={setMode}
                        userProfile={userProfile}
                    />
                )}
                {mode === AppMode.DOCUMENTS && (
                    <DocumentsView 
                        documents={documents}
                        onUpload={handleDocumentUpload}
                    />
                )}
                {mode === AppMode.FILING && (
                    <FilingView 
                        financials={{...financials, refund: currentRefund}} 
                        userProfile={userProfile}
                        documents={documents}
                        transactions={transactions}
                        onAskAI={(query) => handleSendMessage(query)}
                        onSwitchMode={setMode}
                    />
                )}
                {mode === AppMode.LINEAGE && (
                    <DataLineageView 
                        financials={{...financials, refund: currentRefund}} 
                        sources={fieldSources}
                        onRevert={handleRevertLineage}
                        onClose={() => setMode(AppMode.DASHBOARD)}
                    />
                )}
            </div>
        </div>
    </div>
  );
};

export default App;
