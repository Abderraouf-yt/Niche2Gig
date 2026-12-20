
import React, { useState, useEffect } from 'react';
import type { ScoredNiche } from '../types';
import { exportToCSV, exportToJSON, exportAllBlueprints } from '../utils/exportUtils';

interface ExportButtonsProps {
  data: ScoredNiche[];
}

interface ToastState {
    message: string;
    type: 'success' | 'error';
    visible: boolean;
}

const Toast: React.FC<{ message: string; type: 'success' | 'error'; onDismiss: () => void }> = ({ message, type, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onDismiss]);
    
    const bgColor = type === 'success' ? 'bg-emerald-500' : 'bg-red-500';

    return (
        <div className={`fixed bottom-5 right-5 z-[100] ${bgColor} text-white py-2 px-4 rounded-lg shadow-lg transition-opacity duration-300 animate-in slide-in-from-bottom-5`}>
            {message}
        </div>
    );
};

export const ExportButtons: React.FC<ExportButtonsProps> = ({ data }) => {
    const [toast, setToast] = useState<ToastState>({ message: '', type: 'success', visible: false });

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type, visible: true });
    };

    const handleExportCSV = () => {
        const success = exportToCSV(data, 'fiverr_niche_analysis_blueprint.csv');
        if (success) {
            showToast('Full Deep Analysis exported to CSV!', 'success');
        } else {
            showToast('No data to export.', 'error');
        }
    };

    const handleExportJSON = () => {
        const success = exportToJSON(data, 'fiverr_niche_analysis_blueprint.json');
        if (success) {
            showToast('Full Strategy Blueprint exported to JSON!', 'success');
        } else {
            showToast('No data to export.', 'error');
        }
    };

    const handleExportAllBlueprints = () => {
        if (data.length === 0) {
            showToast('No niches found to export.', 'error');
            return;
        }
        exportAllBlueprints(data);
        showToast(`Initiating bulk download of ${data.length} blueprints...`, 'success');
    };

    const copyToClipboard = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text);
            showToast(`${label} copied to clipboard!`, 'success');
        } catch (err) {
            showToast('Failed to copy to clipboard.', 'error');
        }
    };

    const handleCopyJSON = () => {
        if (data.length === 0) return showToast('No data to copy.', 'error');
        copyToClipboard(JSON.stringify(data, null, 2), 'JSON Data');
    };

    return (
        <>
            <div className="flex flex-col sm:flex-row items-end gap-3">
                <div className="flex flex-col items-end">
                    <span className="text-[9px] text-neutral-500 font-black uppercase tracking-[0.2em] mb-2 mr-1">Strategic Export Hub</span>
                    <div className="flex flex-wrap justify-end gap-2">
                        <button
                            onClick={handleExportAllBlueprints}
                            title="Download all as Markdown"
                            className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-center text-white bg-brand-orange/10 border border-brand-orange/30 rounded-xl hover:bg-brand-orange hover:text-white transition-all shadow-lg hover:shadow-brand-orange/20 flex items-center space-x-2"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11l-7 7-7-7m14-8v11a2 2 0 01-2 2H5a2 2 0 01-2-2V3a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
                            <span>Blueprints</span>
                        </button>
                        <button
                            onClick={handleExportCSV}
                            title="Download as CSV"
                            className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-center text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center space-x-2"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            <span>CSV</span>
                        </button>
                        <button
                            onClick={handleExportJSON}
                            title="Download as JSON"
                            className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-center text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-xl hover:bg-cyan-500 hover:text-white transition-all shadow-lg hover:shadow-cyan-500/20 flex items-center space-x-2"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M16 10l-4 4m0 0l-4-4m4 4V4" /></svg>
                            <span>JSON</span>
                        </button>
                        <button
                            onClick={handleCopyJSON}
                            title="Copy JSON to clipboard"
                            className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-center text-neutral-400 bg-neutral-800 border border-neutral-700 rounded-xl hover:bg-neutral-700 hover:text-white transition-all flex items-center space-x-2"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                            <span>Copy</span>
                        </button>
                    </div>
                </div>
            </div>
            {toast.visible && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onDismiss={() => setToast(prev => ({...prev, visible: false}))} 
                />
            )}
        </>
    );
};
