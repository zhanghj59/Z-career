
import React from 'react';
import { ThemeColor } from '../types';

interface NotesAreaProps {
  value: string;
  theme: ThemeColor;
  onChange: (value: string) => void;
  isExporting?: boolean;
}

export const NotesArea: React.FC<NotesAreaProps> = ({ value, theme, onChange, isExporting }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden min-h-[600px] h-full">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/50">
        <h3 className="font-bold text-slate-800 flex items-center text-lg">
          <span className={`w-3 h-3 bg-${theme}-500 rounded-full mr-3`}></span>
          Intelligence Log
        </h3>
        <span className={`text-xs font-medium text-${theme}-500 bg-${theme}-50 px-3 py-1 rounded-full border border-${theme}-100`}>Auto-saving</span>
      </div>
      {isExporting ? (
         <div className="flex-1 w-full p-5 text-base text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[500px]">
            {value || "No notes..."}
         </div>
      ) : (
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your notes here..."
            className="flex-1 w-full p-5 focus:outline-none resize-none text-base text-slate-700 leading-relaxed placeholder:text-slate-300 min-h-[500px]"
        />
      )}
    </div>
  );
};
