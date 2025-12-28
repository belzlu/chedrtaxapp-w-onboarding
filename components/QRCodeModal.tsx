import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const QRCodeModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center animate-fade-in p-4">
        <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden relative">
            
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <span className="material-symbols-rounded">close</span>
            </button>

            <div className="p-8 flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
                    <span className="material-symbols-rounded text-2xl">phonelink_ring</span>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Continue on Mobile</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    Scan this code to snap photos of your W-2s or receipts. They will appear here instantly.
                </p>

                {/* Simulated QR Code using SVG */}
                <div className="bg-white p-4 rounded-xl shadow-inner border border-slate-200 mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-48 h-48 text-slate-900">
                        <path fill="currentColor" d="M10 10h20v20h-20zM40 10h20v20h-20zM70 10h20v20h-20zM10 40h20v20h-20zM70 40h20v20h-20zM10 70h20v20h-20zM40 70h20v20h-20zM70 70h20v20h-20zM20 20h-5v-5h5zM50 20h-5v-5h5zM80 20h-5v-5h5zM20 50h-5v-5h5zM80 50h-5v-5h5zM20 80h-5v-5h5zM50 80h-5v-5h5zM80 80h-5v-5h5z"/>
                        <path fill="currentColor" d="M35 35h5v5h-5zM45 35h5v5h-5zM55 35h5v5h-5zM65 35h5v5h-5zM35 45h5v5h-5zM45 45h5v5h-5zM55 45h5v5h-5zM65 45h5v5h-5zM35 55h5v5h-5zM45 55h5v5h-5zM55 55h5v5h-5zM65 55h5v5h-5z"/>
                    </svg>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="material-symbols-rounded text-sm text-green-500">secure</span>
                    End-to-end encrypted channel
                </div>
            </div>
        </div>
    </div>
  );
};

export default QRCodeModal;