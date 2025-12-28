import React, { useRef, useState } from 'react';
import { TaxDocument } from '../types';

interface Props {
  documents: TaxDocument[];
  onUpload: (file: File) => void;
}

const DocumentsView: React.FC<Props> = ({ documents, onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await simulateUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await simulateUpload(e.target.files[0]);
    }
  };

  const simulateUpload = async (file: File) => {
    setUploadProgress(0);
    // Simulate progress
    for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(r => setTimeout(r, 50));
    }
    setUploadProgress(null);
    onUpload(file);
  };

  return (
    <div 
        className="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto p-8 animate-fade-in relative custom-scrollbar"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
    >
        {/* Overlay for drag */}
        {isDragging && (
            <div className="absolute inset-0 z-50 bg-brand-500/10 backdrop-blur-sm border-4 border-dashed border-brand-500 flex flex-col items-center justify-center m-4 rounded-3xl pointer-events-none animate-pulse">
                <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-full shadow-xl flex items-center justify-center mb-6">
                    <span className="material-symbols-rounded text-5xl text-brand-500">cloud_upload</span>
                </div>
                <h3 className="text-2xl font-bold text-brand-600 dark:text-brand-400">Drop files to upload</h3>
                <p className="text-brand-600/70 dark:text-brand-400/70 font-medium">Supports PDF, JPG, PNG</p>
            </div>
        )}

        {/* Progress Indicator */}
        {uploadProgress !== null && (
             <div className="absolute top-0 left-0 right-0 z-50">
                <div className="h-1 bg-slate-200 dark:bg-slate-800">
                    <div 
                        className="h-full bg-brand-500 transition-all duration-100 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]" 
                        style={{width: `${uploadProgress}%`}}
                    />
                </div>
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-2 rounded-full text-xs font-bold shadow-xl flex items-center gap-2">
                    <span className="material-symbols-rounded text-sm animate-spin">sync</span>
                    Uploading {uploadProgress}%
                </div>
             </div>
        )}

      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Document Vault</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Secure storage for your tax records.</p>
          </div>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-bold hover:bg-brand-700 shadow-sm flex items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <span className="material-symbols-rounded text-[18px]">upload_file</span>
            Upload Document
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center"><span className="material-symbols-rounded">description</span></div>
                <div><div className="text-2xl font-bold text-slate-900 dark:text-white leading-none">{documents.length}</div><div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Files</div></div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 flex items-center justify-center"><span className="material-symbols-rounded">verified</span></div>
                <div><div className="text-2xl font-bold text-slate-900 dark:text-white leading-none">{documents.filter(d => d.status === 'Verified').length}</div><div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified</div></div>
            </div>
             <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 flex items-center justify-center"><span className="material-symbols-rounded">pending</span></div>
                <div><div className="text-2xl font-bold text-slate-900 dark:text-white leading-none">{documents.filter(d => d.status === 'Processing').length}</div><div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Processing</div></div>
            </div>
             <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 flex items-center justify-center"><span className="material-symbols-rounded">lock</span></div>
                <div><div className="text-2xl font-bold text-slate-900 dark:text-white leading-none">AES</div><div className="text-xs text-slate-500 dark:text-slate-400 font-medium">256-bit Encrypted</div></div>
            </div>
        </div>

        {/* List */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Stored Documents</h3>
                <div className="flex gap-2">
                    <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">Sort by Date</span>
                </div>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase">
                    <tr>
                        <th className="px-6 py-3 font-semibold">Document Name</th>
                        <th className="px-6 py-3 font-semibold">Type</th>
                        <th className="px-6 py-3 font-semibold">Date Added</th>
                        <th className="px-6 py-3 font-semibold text-center">Status</th>
                        <th className="px-6 py-3 font-semibold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {documents.length === 0 ? (
                         <tr><td className="px-6 py-12 text-slate-400 text-center" colSpan={5}>
                            <div className="flex flex-col items-center gap-3">
                                <span className="material-symbols-rounded text-4xl text-slate-300">folder_open</span>
                                <span>No documents uploaded yet.</span>
                                <span className="text-xs text-slate-400">Drag and drop files here to start.</span>
                            </div>
                         </td></tr>
                    ) : (
                        documents.map((doc) => (
                            <tr key={doc.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                        <span className="material-symbols-rounded text-lg">description</span>
                                    </div>
                                    {doc.name}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                        doc.type === 'W-2' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900' : 
                                        doc.type === '1099' ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-100 dark:border-purple-900' :
                                        'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                                    }`}>
                                        {doc.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">{doc.date}</td>
                                <td className="px-6 py-4 text-center">
                                    {doc.status === 'Verified' ? (
                                        <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-xs font-bold bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full"><span className="material-symbols-rounded text-[14px]">check</span> Verified</span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 text-xs font-bold bg-orange-50 dark:bg-orange-900/30 px-2 py-1 rounded-full"><span className="material-symbols-rounded text-[14px] animate-spin">sync</span> {doc.status}</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors p-1"><span className="material-symbols-rounded text-lg">visibility</span></button>
                                    <button className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"><span className="material-symbols-rounded text-lg">delete</span></button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default DocumentsView;